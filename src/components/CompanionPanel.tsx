import { useEffect, useRef, useState, FormEvent } from 'react';
import { X, Send, AlertCircle, BookOpen, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CompanionResponse, ExperienceProfile } from '../types/bible';
import { SafeMarkdown } from './SafeMarkdown';

interface CompanionPanelProps {
  open: boolean;
  onClose: () => void;
  passageRef: string;
  experienceProfile: ExperienceProfile;
  aiEnabled: boolean;
}

const SUGGESTED_PROMPTS: Record<ExperienceProfile, string[]> = {
  children: [
    'Why does Genesis 1 talk about light first?',
    'What does a shepherd do in Psalm 23?',
  ],
  teenagers: [
    'How does John 1:1 echo Genesis 1:1?',
    'Why does Psalm 23 shift from “he” to “you”?',
  ],
  adults: [
    'Summarize scholarly views on Hebrew bərēʾšîṯ in Genesis 1:1.',
    'Explain the literary background of Logos in John 1:1.',
  ],
};

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

export function CompanionPanel({
  open,
  onClose,
  passageRef,
  experienceProfile,
  aiEnabled,
}: CompanionPanelProps) {
  const [question, setQuestion] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompanionResponse | null>(null);

  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Escape-key dismissal, Tab focus trapping, and focus restoration.
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = getFocusableElements(panelRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !panelRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !panelRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  async function askCompanion(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setLastSubmitted(trimmed);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          passageRef,
          experienceProfile,
        }),
      });
      let data: Partial<CompanionResponse & { error?: string; code?: string }> = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }
      if (!response.ok) {
        if (response.status === 429) {
          setError(
            data.error ?? 'You have sent too many requests quickly. Please pause briefly and try again.'
          );
        } else if (response.status === 503) {
          setError(
            data.error ?? 'AI Study Companion is not yet configured on the server.'
          );
        } else {
          setError(data.error ?? 'Unable to reach AI Study Companion right now.');
        }
        return;
      }
      if (data.answer && data.model && data.disclaimer) {
        setResult(data as CompanionResponse);
      } else {
        setError('Received an unexpected response format from the server.');
      }
    } catch {
      setError('Network error while reaching the server-side study companion endpoint.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void askCompanion(question);
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px]"
          />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-label="AI Study Companion"
            aria-modal="true"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-surface border-l border-line shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 sm:px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-medium text-ink">
                  Study Companion
                </h2>
                <p className="text-xs text-ink-muted">
                  AI-generated commentary · Separate from Scripture
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close companion panel"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
              <div className="text-xs text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1 pb-3 border-b border-line">
                <BookOpen className="h-3.5 w-3.5 text-lapis" />
                <span>Context: {passageRef}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">Profile: {experienceProfile}</span>
              </div>

              {!aiEnabled ? (
                <div className="rounded-xl border border-line bg-surface-muted p-4 text-sm text-ink-muted leading-relaxed">
                  The AI Study Companion is hidden by your local parental control preference. A guardian can re-enable it in{' '}
                  <strong className="text-ink font-medium">My Bible</strong>. Note that server-side accounts will enforce permissions independently once authentication is added.
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-ink-muted">Suggested study prompts</p>
                    <div className="space-y-2">
                      {SUGGESTED_PROMPTS[experienceProfile].map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => {
                            setQuestion(prompt);
                            void askCompanion(prompt);
                          }}
                          className="w-full min-h-[44px] text-left rounded-lg border border-line px-3.5 py-2.5 text-xs text-ink hover:bg-surface-muted cursor-pointer transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {loading && (
                    <div className="rounded-xl border border-line bg-surface-muted p-4 text-sm text-ink-muted space-y-2">
                      <div className="font-medium text-ink text-xs">Consulting study companion...</div>
                      <div className="h-2.5 w-4/5 rounded bg-line animate-pulse" />
                      <div className="h-2.5 w-3/5 rounded bg-line animate-pulse" />
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl border border-amber-gold/35 bg-amber-gold/10 p-4 text-xs leading-relaxed text-ink space-y-3">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="h-4 w-4 text-amber-gold shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                      {lastSubmitted && (
                        <button
                          type="button"
                          onClick={() => void askCompanion(lastSubmitted)}
                          className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 font-medium text-ink hover:underline cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Retry last question
                        </button>
                      )}
                    </div>
                  )}

                  {result && (
                    <article className="rounded-xl border border-line bg-surface-muted p-5 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-ink-muted border-b border-line pb-2">
                        <span className="font-medium text-scholar">AI-Generated Study Note</span>
                        <span className="font-mono">{result.model}</span>
                      </div>
                      <SafeMarkdown text={result.answer} />
                      <p className="pt-2 border-t border-line text-[11px] text-ink-muted leading-relaxed">
                        {result.disclaimer}
                      </p>
                    </article>
                  )}
                </>
              )}
            </div>

            {aiEnabled && (
              <form
                onSubmit={handleSubmit}
                className="border-t border-line p-4 flex items-end gap-2 bg-surface"
              >
                <div className="flex-1 space-y-1">
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    maxLength={1200}
                    rows={2}
                    placeholder="Ask about historical context, literary structure, or themes..."
                    className="w-full resize-none rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-lapis"
                  />
                  <div className="text-right text-[10px] font-mono tabular-nums text-ink-muted">
                    {question.length}/1200
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="mb-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-lapis-fill text-on-accent disabled:opacity-40 cursor-pointer transition-opacity"
                  aria-label="Send question"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
