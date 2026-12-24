import {
  HighlightColor,
  PrayerEntry,
  ReadingProgressEntry,
  UserPreferences,
  VerseBookmark,
  VerseHighlight,
  VerseNote,
} from '../types/bible';

export interface UserStudyState {
  schemaVersion: number;
  userId: string | null;
  preferences: UserPreferences;
  highlights: VerseHighlight[];
  bookmarks: VerseBookmark[];
  notes: VerseNote[];
  prayers: PrayerEntry[];
  completedPlanDayIds: string[];
  readingProgress: ReadingProgressEntry[];
  lastRead: { bookId: string; chapter: number };
}

export interface PendingSyncOperation {
  id: string;
  entity: 'preferences' | 'highlight' | 'bookmark' | 'note' | 'prayer' | 'plan' | 'progress';
  action: 'upsert' | 'delete';
  entityId: string;
  payload?: unknown;
  queuedAt: string;
}

export const CURRENT_SCHEMA_VERSION = 2;

export const DEFAULT_USER_STATE: UserStudyState = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  userId: null,
  preferences: {
    experienceProfile: 'adults',
    themeMode: 'light',
    readerSurface: 'auto',
    readerFontSize: 'md',
    defaultTranslationId: 'kjv',
    parentalControls: {
      safeStoryFilter: true,
      aiCompanionEnabled: true,
      requireGuardianForNotesExport: false,
    },
  },
  highlights: [
    {
      id: 'demo-hl-1',
      verseId: 'jhn-1-5',
      reference: 'John 1:5',
      color: 'amber',
      label: 'Light & hope',
      createdAt: '2026-12-23T07:00:00.000Z',
    },
  ],
  bookmarks: [
    {
      id: 'demo-bm-1',
      verseId: 'psa-23-1',
      bookId: 'psa',
      chapter: 23,
      verse: 1,
      reference: 'Psalm 23:1',
      excerpt: 'The LORD is my shepherd; I shall not want.',
      createdAt: '2026-12-23T07:00:00.000Z',
    },
  ],
  notes: [
    {
      id: 'demo-note-1',
      verseId: 'gen-1-1',
      reference: 'Genesis 1:1',
      content: 'Compare the Hebrew opening בְּרֵאשִׁית with the Greek Septuagint and John 1:1.',
      updatedAt: '2026-12-23T07:00:00.000Z',
    },
  ],
  prayers: [
    {
      id: 'demo-prayer-1',
      title: 'Wisdom for thoughtful reading',
      reflection: 'Thankful for quiet moments to read slowly and listen well.',
      answered: false,
      createdAt: '2026-12-23T07:00:00.000Z',
    },
  ],
  completedPlanDayIds: ['fl-1'],
  readingProgress: [
    {
      bookId: 'gen',
      chapter: 1,
      lastVisitedAt: '2026-12-23T07:00:00.000Z',
      visitCount: 1,
    },
  ],
  lastRead: { bookId: 'gen', chapter: 1 },
};

/**
 * Async, per-entity repository contract designed to swap cleanly between
 * LocalAsyncRepository (offline/demo) and SupabaseBibleRepository (PostgreSQL + RLS).
 */
export interface BibleStateRepository {
  readonly adapterName: string;
  readonly isRemoteBacked: boolean;

  loadUserState(userId?: string | null): Promise<UserStudyState>;
  updatePreferences(
    patch: Partial<UserPreferences>,
    userId?: string | null
  ): Promise<UserPreferences>;

  upsertHighlight(
    input: { verseId: string; reference: string; color: HighlightColor; label: string },
    userId?: string | null
  ): Promise<VerseHighlight>;
  deleteHighlight(highlightId: string, userId?: string | null): Promise<void>;

  upsertBookmark(
    input: Omit<VerseBookmark, 'id' | 'createdAt'>,
    userId?: string | null
  ): Promise<VerseBookmark>;
  deleteBookmark(bookmarkId: string, userId?: string | null): Promise<void>;

  upsertNote(
    input: { verseId: string; reference: string; content: string },
    userId?: string | null
  ): Promise<VerseNote>;
  deleteNote(noteId: string, userId?: string | null): Promise<void>;

  toggleReadingPlanDay(dayId: string, userId?: string | null): Promise<string[]>;

  upsertPrayer(
    entry: Partial<Pick<PrayerEntry, 'id' | 'answered' | 'createdAt'>> &
      Pick<PrayerEntry, 'title' | 'reflection'>,
    userId?: string | null
  ): Promise<PrayerEntry>;
  deletePrayer(prayerId: string, userId?: string | null): Promise<void>;

  recordReadingProgress(
    bookId: string,
    chapter: number,
    userId?: string | null
  ): Promise<ReadingProgressEntry[]>;

  getPendingSyncQueue(): Promise<PendingSyncOperation[]>;
  resetUserState(userId?: string | null): Promise<UserStudyState>;
}

const LEGACY_V1_KEY = 'selah_bible_foundation_v1';
const STORAGE_V2_KEY = 'selah_bible_state_v2';
const SYNC_QUEUE_KEY = 'selah_bible_sync_queue_v2';

function cloneDefaults(): UserStudyState {
  return {
    ...DEFAULT_USER_STATE,
    preferences: {
      ...DEFAULT_USER_STATE.preferences,
      parentalControls: { ...DEFAULT_USER_STATE.preferences.parentalControls },
    },
    highlights: [...DEFAULT_USER_STATE.highlights],
    bookmarks: [...DEFAULT_USER_STATE.bookmarks],
    notes: [...DEFAULT_USER_STATE.notes],
    prayers: [...DEFAULT_USER_STATE.prayers],
    completedPlanDayIds: [...DEFAULT_USER_STATE.completedPlanDayIds],
    readingProgress: [...DEFAULT_USER_STATE.readingProgress],
    lastRead: { ...DEFAULT_USER_STATE.lastRead },
  };
}

function normalizeState(raw: Partial<UserStudyState>, userId: string | null): UserStudyState {
  const defaults = cloneDefaults();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    userId,
    preferences: {
      ...defaults.preferences,
      ...(raw.preferences ?? {}),
      parentalControls: {
        ...defaults.preferences.parentalControls,
        ...(raw.preferences?.parentalControls ?? {}),
      },
    },
    highlights: Array.isArray(raw.highlights) ? raw.highlights : defaults.highlights,
    bookmarks: Array.isArray(raw.bookmarks) ? raw.bookmarks : defaults.bookmarks,
    notes: Array.isArray(raw.notes) ? raw.notes : defaults.notes,
    prayers: Array.isArray(raw.prayers) ? raw.prayers : defaults.prayers,
    completedPlanDayIds: Array.isArray(raw.completedPlanDayIds)
      ? raw.completedPlanDayIds
      : defaults.completedPlanDayIds,
    readingProgress: Array.isArray(raw.readingProgress)
      ? raw.readingProgress
      : defaults.readingProgress,
    lastRead: raw.lastRead ?? defaults.lastRead,
  };
}

/**
 * Local-first async adapter storing records in localStorage with automatic
 * non-destructive migration from v1 and an offline pending-sync queue.
 */
export class LocalAsyncRepository implements BibleStateRepository {
  readonly adapterName = 'LocalAsyncRepository (localStorage v2)';
  readonly isRemoteBacked = false;

  private readRaw(): UserStudyState {
    if (typeof window === 'undefined') return cloneDefaults();
    try {
      const v2 = window.localStorage.getItem(STORAGE_V2_KEY);
      if (v2) {
        return normalizeState(JSON.parse(v2) as Partial<UserStudyState>, null);
      }
      // Seamless migration from v1 monolithic key (preserving user data).
      const v1 = window.localStorage.getItem(LEGACY_V1_KEY);
      if (v1) {
        const migrated = normalizeState(JSON.parse(v1) as Partial<UserStudyState>, null);
        this.writeRaw(migrated);
        return migrated;
      }
      return cloneDefaults();
    } catch {
      return cloneDefaults();
    }
  }

  private writeRaw(state: UserStudyState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(state));
    } catch {
      // Gracefully tolerate storage quota errors in restricted browsers.
    }
  }

  private enqueue(op: Omit<PendingSyncOperation, 'id' | 'queuedAt'>): void {
    if (typeof window === 'undefined') return;
    try {
      const existingRaw = window.localStorage.getItem(SYNC_QUEUE_KEY);
      const queue: PendingSyncOperation[] = existingRaw
        ? (JSON.parse(existingRaw) as PendingSyncOperation[])
        : [];
      const next: PendingSyncOperation[] = [
        ...queue.filter(
          (item) => !(item.entity === op.entity && item.entityId === op.entityId)
        ),
        {
          ...op,
          id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          queuedAt: new Date().toISOString(),
        },
      ];
      window.localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(next.slice(-100)));
    } catch {
      // Ignore quota errors on queue metadata.
    }
  }

  async loadUserState(userId: string | null = null): Promise<UserStudyState> {
    const state = this.readRaw();
    return { ...state, userId };
  }

  async updatePreferences(patch: Partial<UserPreferences>): Promise<UserPreferences> {
    const state = this.readRaw();
    const nextPrefs: UserPreferences = {
      ...state.preferences,
      ...patch,
      parentalControls: {
        ...state.preferences.parentalControls,
        ...(patch.parentalControls ?? {}),
      },
    };
    this.writeRaw({ ...state, preferences: nextPrefs });
    this.enqueue({ entity: 'preferences', action: 'upsert', entityId: 'prefs', payload: nextPrefs });
    return nextPrefs;
  }

  async upsertHighlight(input: {
    verseId: string;
    reference: string;
    color: HighlightColor;
    label: string;
  }): Promise<VerseHighlight> {
    const state = this.readRaw();
    const existing = state.highlights.find((h) => h.verseId === input.verseId);
    const saved: VerseHighlight = {
      id: existing?.id ?? `hl-${input.verseId}-${Date.now()}`,
      verseId: input.verseId,
      reference: input.reference,
      color: input.color,
      label: input.label,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    this.writeRaw({
      ...state,
      highlights: [saved, ...state.highlights.filter((h) => h.verseId !== input.verseId)],
    });
    this.enqueue({ entity: 'highlight', action: 'upsert', entityId: saved.id, payload: saved });
    return saved;
  }

  async deleteHighlight(highlightId: string): Promise<void> {
    const state = this.readRaw();
    this.writeRaw({
      ...state,
      highlights: state.highlights.filter((h) => h.id !== highlightId),
    });
    this.enqueue({ entity: 'highlight', action: 'delete', entityId: highlightId });
  }

  async upsertBookmark(
    input: Omit<VerseBookmark, 'id' | 'createdAt'>
  ): Promise<VerseBookmark> {
    const state = this.readRaw();
    const existing = state.bookmarks.find((b) => b.verseId === input.verseId);
    const saved: VerseBookmark = {
      ...input,
      id: existing?.id ?? `bm-${input.verseId}-${Date.now()}`,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    this.writeRaw({
      ...state,
      bookmarks: [saved, ...state.bookmarks.filter((b) => b.verseId !== input.verseId)],
    });
    this.enqueue({ entity: 'bookmark', action: 'upsert', entityId: saved.id, payload: saved });
    return saved;
  }

  async deleteBookmark(bookmarkId: string): Promise<void> {
    const state = this.readRaw();
    this.writeRaw({
      ...state,
      bookmarks: state.bookmarks.filter((b) => b.id !== bookmarkId),
    });
    this.enqueue({ entity: 'bookmark', action: 'delete', entityId: bookmarkId });
  }

  async upsertNote(input: {
    verseId: string;
    reference: string;
    content: string;
  }): Promise<VerseNote> {
    const state = this.readRaw();
    const existing = state.notes.find((n) => n.verseId === input.verseId);
    const saved: VerseNote = {
      id: existing?.id ?? `note-${input.verseId}-${Date.now()}`,
      verseId: input.verseId,
      reference: input.reference,
      content: input.content.trim(),
      updatedAt: new Date().toISOString(),
    };
    this.writeRaw({
      ...state,
      notes: [saved, ...state.notes.filter((n) => n.verseId !== input.verseId)],
    });
    this.enqueue({ entity: 'note', action: 'upsert', entityId: saved.id, payload: saved });
    return saved;
  }

  async deleteNote(noteId: string): Promise<void> {
    const state = this.readRaw();
    this.writeRaw({
      ...state,
      notes: state.notes.filter((n) => n.id !== noteId),
    });
    this.enqueue({ entity: 'note', action: 'delete', entityId: noteId });
  }

  async toggleReadingPlanDay(dayId: string): Promise<string[]> {
    const state = this.readRaw();
    const exists = state.completedPlanDayIds.includes(dayId);
    const nextIds = exists
      ? state.completedPlanDayIds.filter((id) => id !== dayId)
      : [...state.completedPlanDayIds, dayId];
    this.writeRaw({ ...state, completedPlanDayIds: nextIds });
    this.enqueue({
      entity: 'plan',
      action: exists ? 'delete' : 'upsert',
      entityId: dayId,
      payload: { dayId, completed: !exists },
    });
    return nextIds;
  }

  async upsertPrayer(
    entry: Partial<Pick<PrayerEntry, 'id' | 'answered' | 'createdAt'>> &
      Pick<PrayerEntry, 'title' | 'reflection'>
  ): Promise<PrayerEntry> {
    const state = this.readRaw();
    const existing = entry.id ? state.prayers.find((p) => p.id === entry.id) : undefined;
    const saved: PrayerEntry = {
      id: existing?.id ?? entry.id ?? `prayer-${Date.now()}`,
      title: entry.title,
      reflection: entry.reflection,
      answered: entry.answered ?? existing?.answered ?? false,
      createdAt: existing?.createdAt ?? entry.createdAt ?? new Date().toISOString(),
    };
    this.writeRaw({
      ...state,
      prayers: [saved, ...state.prayers.filter((p) => p.id !== saved.id)],
    });
    this.enqueue({ entity: 'prayer', action: 'upsert', entityId: saved.id, payload: saved });
    return saved;
  }

  async deletePrayer(prayerId: string): Promise<void> {
    const state = this.readRaw();
    this.writeRaw({
      ...state,
      prayers: state.prayers.filter((p) => p.id !== prayerId),
    });
    this.enqueue({ entity: 'prayer', action: 'delete', entityId: prayerId });
  }

  async recordReadingProgress(
    bookId: string,
    chapter: number
  ): Promise<ReadingProgressEntry[]> {
    const state = this.readRaw();
    const now = new Date().toISOString();
    const existing = state.readingProgress.find(
      (entry) => entry.bookId === bookId && entry.chapter === chapter
    );
    const updated: ReadingProgressEntry = existing
      ? { ...existing, lastVisitedAt: now, visitCount: existing.visitCount + 1 }
      : { bookId, chapter, lastVisitedAt: now, visitCount: 1 };
    const nextProgress = [
      updated,
      ...state.readingProgress.filter(
        (entry) => !(entry.bookId === bookId && entry.chapter === chapter)
      ),
    ].slice(0, 60);
    this.writeRaw({
      ...state,
      lastRead: { bookId, chapter },
      readingProgress: nextProgress,
    });
    this.enqueue({
      entity: 'progress',
      action: 'upsert',
      entityId: `${bookId}:${chapter}`,
      payload: updated,
    });
    return nextProgress;
  }

  async getPendingSyncQueue(): Promise<PendingSyncOperation[]> {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(SYNC_QUEUE_KEY);
      return raw ? (JSON.parse(raw) as PendingSyncOperation[]) : [];
    } catch {
      return [];
    }
  }

  async resetUserState(): Promise<UserStudyState> {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LEGACY_V1_KEY);
      window.localStorage.removeItem(STORAGE_V2_KEY);
      window.localStorage.removeItem(SYNC_QUEUE_KEY);
    }
    return cloneDefaults();
  }
}

export const bibleRepository: BibleStateRepository = new LocalAsyncRepository();
