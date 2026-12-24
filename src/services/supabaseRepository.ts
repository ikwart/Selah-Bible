import {
  HighlightColor,
  PrayerEntry,
  ReadingProgressEntry,
  UserPreferences,
  VerseBookmark,
  VerseHighlight,
  VerseNote,
} from '../types/bible';
import {
  BibleStateRepository,
  PendingSyncOperation,
  UserStudyState,
} from './repository';

/**
 * Minimal Supabase client boundary interface so this repository compiles
 * without bundling @supabase/supabase-js before project credentials exist.
 */
export interface SupabaseClientLike {
  auth: {
    getUser(): Promise<{ data: { user: { id: string } | null }; error: unknown }>;
  };
  from(table: string): unknown;
}

/**
 * Architectural adapter for future Supabase PostgreSQL + Row Level Security integration.
 * Explicitly throws SUPABASE_NOT_CONFIGURED until credentials and client are supplied.
 */
export class SupabaseBibleRepository implements BibleStateRepository {
  readonly adapterName = 'SupabaseBibleRepository (awaiting configuration)';
  readonly isRemoteBacked = true;

  private readonly client: SupabaseClientLike | null;

  constructor(client: SupabaseClientLike | null = null) {
    this.client = client;
  }

  private assertConfigured(userId?: string | null): string {
    if (!this.client) {
      throw new Error(
        'SUPABASE_NOT_CONFIGURED: Supply a Supabase project URL, anon key, and client adapter before activating remote persistence.'
      );
    }
    if (!userId) {
      throw new Error(
        'AUTH_REQUIRED: An authenticated userId is required for RLS-protected Supabase operations.'
      );
    }
    return userId;
  }

  async loadUserState(userId?: string | null): Promise<UserStudyState> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async updatePreferences(
    _patch: Partial<UserPreferences>,
    userId?: string | null
  ): Promise<UserPreferences> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async upsertHighlight(
    _input: { verseId: string; reference: string; color: HighlightColor; label: string },
    userId?: string | null
  ): Promise<VerseHighlight> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async deleteHighlight(_highlightId: string, userId?: string | null): Promise<void> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async upsertBookmark(
    _input: Omit<VerseBookmark, 'id' | 'createdAt'>,
    userId?: string | null
  ): Promise<VerseBookmark> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async deleteBookmark(_bookmarkId: string, userId?: string | null): Promise<void> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async upsertNote(
    _input: { verseId: string; reference: string; content: string },
    userId?: string | null
  ): Promise<VerseNote> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async deleteNote(_noteId: string, userId?: string | null): Promise<void> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async toggleReadingPlanDay(_dayId: string, userId?: string | null): Promise<string[]> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async upsertPrayer(
    _entry: Partial<Pick<PrayerEntry, 'id' | 'answered' | 'createdAt'>> &
      Pick<PrayerEntry, 'title' | 'reflection'>,
    userId?: string | null
  ): Promise<PrayerEntry> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async deletePrayer(_prayerId: string, userId?: string | null): Promise<void> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async recordReadingProgress(
    _bookId: string,
    _chapter: number,
    userId?: string | null
  ): Promise<ReadingProgressEntry[]> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }

  async getPendingSyncQueue(): Promise<PendingSyncOperation[]> {
    this.assertConfigured('pending');
    return [];
  }

  async resetUserState(userId?: string | null): Promise<UserStudyState> {
    this.assertConfigured(userId);
    throw new Error('SUPABASE_ADAPTER_PENDING_MIGRATION');
  }
}
