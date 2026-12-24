import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

const PORT = Number(process.env.PORT) || 3000;
const MAX_QUESTION_LENGTH = 1200;
const MAX_REF_LENGTH = 120;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;

type AllowedProfile = 'children' | 'teenagers' | 'adults';

// Map (not plain object) prevents prototype-chain lookups like "toString" or "__proto__".
const PROFILE_GUIDANCE = new Map<AllowedProfile, string>([
  [
    'children',
    'Use warm, simple, age-appropriate language suitable for ages 7-11. Avoid graphic themes and keep paragraphs short and encouraging.',
  ],
  [
    'teenagers',
    'Use clear, thoughtful, relatable language suitable for ages 12-17. Encourage curiosity, historical context, and personal reflection.',
  ],
  [
    'adults',
    'Provide balanced, historically informed, and respectful scholarly context. Mention manuscript, literary, or original-language nuances only when well attested.',
  ],
]);

// Lightweight in-memory per-IP sliding-window limiter.
// For multi-instance production deployments, replace with a shared store (e.g. Redis).
const requestLog = new Map<string, number[]>();

function isRateLimited(ipKey: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const recent = (requestLog.get(ipKey) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    requestLog.set(ipKey, recent);
    return { limited: true, retryAfterSec };
  }
  recent.push(now);
  requestLog.set(ipKey, recent);
  return { limited: false, retryAfterSec: 0 };
}

// Periodically prune stale IP buckets so memory stays bounded.
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of requestLog.entries()) {
    const active = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) requestLog.delete(ip);
    else requestLog.set(ip, active);
  }
}, RATE_LIMIT_WINDOW_MS).unref?.();

function parseAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const raw = process.env.ALLOWED_ORIGINS ?? '';
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim().replace(/\/+$/, '');
    if (trimmed) origins.add(trimmed);
  }
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    origins.add(process.env.APP_URL.trim().replace(/\/+$/, ''));
  }
  return origins;
}

function isOriginAllowed(req: express.Request): boolean {
  const originHeader = req.get('origin');
  // Non-browser clients (curl/health probes) omit Origin; same-origin GETs also omit it.
  if (!originHeader) return true;

  const normalizedOrigin = originHeader.replace(/\/+$/, '');
  let originHost = '';
  try {
    originHost = new URL(normalizedOrigin).host;
  } catch {
    return false;
  }

  // Same-origin match (supports reverse proxy forwarded host).
  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const hostHeader = req.get('host');
  if (originHost === forwardedHost || originHost === hostHeader) {
    return true;
  }

  // Configured allow-list (ALLOWED_ORIGINS & APP_URL).
  const allowList = parseAllowedOrigins();
  if (allowList.has(normalizedOrigin)) {
    return true;
  }

  // Local development loopback allowance only when not in production.
  if (process.env.NODE_ENV !== 'production') {
    if (
      originHost === `localhost:${PORT}` ||
      originHost === `127.0.0.1:${PORT}`
    ) {
      return true;
    }
  }

  return false;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isCompanionServerEnabled(): boolean {
  return process.env.COMPANION_ENABLED !== 'false';
}

function isValidProfile(value: unknown): value is AllowedProfile {
  return typeof value === 'string' && PROFILE_GUIDANCE.has(value as AllowedProfile);
}

// Health check endpoint (exposes zero secrets).
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    companionConfigured: Boolean(getGeminiClient()),
    companionEnabled: isCompanionServerEnabled(),
  });
});

// Server-side AI Bible Companion boundary.
// NOTE: Client-sent parental flags are never trusted as authorization.
// When authentication is introduced, attach verified session/userId checks here.
app.post('/api/companion', async (req, res) => {
  if (!isOriginAllowed(req)) {
    res.status(403).json({
      error: 'Cross-origin request denied by server origin policy.',
      code: 'ORIGIN_NOT_ALLOWED',
    });
    return;
  }

  if (!isCompanionServerEnabled()) {
    res.status(403).json({
      error: 'The AI Study Companion is currently disabled by server configuration.',
      code: 'COMPANION_DISABLED',
    });
    return;
  }

  const ipKey = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = isRateLimited(ipKey);
  if (rate.limited) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    res.status(429).json({
      error: `Too many study requests. Please wait ${rate.retryAfterSec} seconds and try again.`,
      code: 'RATE_LIMITED',
    });
    return;
  }

  const { question, passageRef, experienceProfile } = req.body ?? {};

  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({
      error: 'Please provide a study question.',
      code: 'INVALID_QUESTION',
    });
    return;
  }

  const trimmedQuestion = question.trim();
  if (trimmedQuestion.length > MAX_QUESTION_LENGTH) {
    res.status(400).json({
      error: `Please keep your question under ${MAX_QUESTION_LENGTH} characters.`,
      code: 'QUESTION_TOO_LONG',
    });
    return;
  }

  if (experienceProfile !== undefined && !isValidProfile(experienceProfile)) {
    res.status(400).json({
      error: 'Invalid experience profile. Expected children, teenagers, or adults.',
      code: 'INVALID_PROFILE',
    });
    return;
  }

  if (passageRef !== undefined && typeof passageRef !== 'string') {
    res.status(400).json({
      error: 'Invalid passage reference format.',
      code: 'INVALID_PASSAGE_REF',
    });
    return;
  }

  const safeProfile: AllowedProfile = isValidProfile(experienceProfile)
    ? experienceProfile
    : 'adults';
  const selectedGuidance =
    PROFILE_GUIDANCE.get(safeProfile) ?? PROFILE_GUIDANCE.get('adults')!;

  const safeRef =
    typeof passageRef === 'string' && passageRef.trim()
      ? passageRef.trim().slice(0, MAX_REF_LENGTH)
      : 'General Scripture study';

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'AI Study Companion is not yet connected. Configure GEMINI_API_KEY in Settings > Secrets to enable live server-side explanations.',
      code: 'NOT_CONFIGURED',
    });
    return;
  }

  const systemInstruction = [
    'You are the Selah AI Study Companion inside a Bible study application.',
    'STRICT RULES:',
    '1. Never invent Bible verses, fake citations, fabricated original-language words, or fake Strong\'s numbers.',
    '2. Clearly note when a view reflects scholarly interpretation or differs across Christian and Jewish traditions.',
    '3. Keep responses concise (2-4 short paragraphs) using clean prose. Only minimal bold/italic emphasis is allowed; never output raw HTML.',
    '4. Always distinguish your commentary from Scripture text itself.',
    `Audience guidance: ${selectedGuidance}`,
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Passage context: ${safeRef}\n\nUser question: ${trimmedQuestion}`,
      system_instruction: systemInstruction,
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({
        error: 'The companion returned an empty response. Please try again.',
        code: 'EMPTY_RESPONSE',
      });
      return;
    }

    res.json({
      answer,
      model: 'gemini-helium',
      disclaimer:
        'AI-generated study commentary — verify insights against Scripture and reputable scholarly lexicons.',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach AI Study Companion.';
    console.error('[api/companion] error:', message);
    res.status(502).json({
      error:
        'Unable to generate a study explanation right now. Please verify your API configuration in Settings > Secrets and try again.',
      code: 'UPSTREAM_ERROR',
    });
  }
});

// JSON payload parse error & oversized body handling.
app.use(
  (
    err: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (req.path.startsWith('/api/')) {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 400;
      if (status === 413) {
        res.status(413).json({
          error: 'Request payload is too large (limit: 32 KB).',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }
      res.status(400).json({
        error: 'Malformed JSON request body.',
        code: 'INVALID_JSON',
      });
      return;
    }
    next(err);
  }
);

// Explicit JSON 404 for unknown /api/* endpoints (never return SPA HTML for API misses).
app.use('/api', (req, res) => {
  res.status(404).json({
    error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, __dirname.endsWith('dist') ? '.' : 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Selah server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
