export type AppSection =
  | 'home'
  | 'explore'
  | 'read'
  | 'discover'
  | 'study'
  | 'my-bible';

export type ExperienceProfile = 'children' | 'teenagers' | 'adults';

export type ThemeMode = 'light' | 'dark';

export type ReaderSurface = 'auto' | 'light' | 'sepia' | 'dark';

export type Testament = 'old' | 'new';

export type OriginalLanguage = 'hebrew' | 'aramaic' | 'greek';

export type HighlightColor = 'amber' | 'teal' | 'lapis' | 'sage';

export interface ReadingProgressEntry {
  bookId: string;
  chapter: number;
  lastVisitedAt: string;
  visitCount: number;
}

export interface ParentalControls {
  safeStoryFilter: boolean;
  aiCompanionEnabled: boolean;
  requireGuardianForNotesExport: boolean;
}

export interface UserPreferences {
  experienceProfile: ExperienceProfile;
  themeMode: ThemeMode;
  readerSurface: ReaderSurface;
  readerFontSize: 'sm' | 'md' | 'lg';
  defaultTranslationId: string;
  parentalControls: ParentalControls;
}

export interface BibleTranslation {
  id: string;
  abbreviation: string;
  name: string;
  language: string;
  licenseStatus: 'public_domain' | 'licensed_pending';
  year: number;
  notes: string;
}

export interface BibleBook {
  id: string;
  order: number;
  name: string;
  shortName: string;
  testament: Testament;
  division: string;
  chapters: number;
  originalLanguage: OriginalLanguage;
  summary: string;
  coverTone: string; // Hex gradient base for 3D library showcase
  coverAccent: string;
  featured?: boolean;
  hasDemoPassages?: boolean;
  demoChapter?: number;
}

export interface VerseTranslationToken {
  tokenIndex: number;
  text: string;
}

export interface ScriptureVerse {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  translationId: string;
  text: string;
  crossRefs?: string[];
}

export interface ScripturePassage {
  id: string;
  bookId: string;
  chapter: number;
  title: string;
  subtitle: string;
  translationId: string;
  sourceLabel: string;
  verses: ScriptureVerse[];
  hasInterlinear?: boolean;
}

/**
 * Supports non-1:1 alignments (1-to-many, many-to-1, and untranslated markers like Hebrew 'et').
 */
export interface AlignmentLink {
  originalWordIds: string[];
  translationTokenIndices: number[];
  alignmentType: '1:1' | '1:many' | 'many:1' | 'untranslated';
  note?: string;
}

export interface OriginalLanguageWord {
  id: string;
  position: number;
  language: OriginalLanguage;
  scriptText: string;
  transliteration: string;
  pronunciation: string;
  strongsNumber: string;
  lemma: string;
  rootNote?: string;
  morphologyCode: string;
  partOfSpeech: string;
  gloss: string;
  lexicalDefinition: string;
  grammarNote: string;
}

export interface InterlinearUnit {
  id: string;
  reference: string;
  bookId: string;
  chapter: number;
  verse: number;
  language: OriginalLanguage;
  sourceManuscript: string;
  translationAbbreviation: string;
  translationTokens: VerseTranslationToken[];
  originalWords: OriginalLanguageWord[];
  alignments: AlignmentLink[];
  manuscriptNotes: string[];
  culturalContext: string;
}

export interface TranslationComparisonRow {
  reference: string;
  translationAbbreviation: string;
  year: number;
  licenseStatus: 'public_domain';
  text: string;
  translationNote: string;
}

export interface VerseHighlight {
  id: string;
  verseId: string;
  reference: string;
  color: HighlightColor;
  label: string;
  createdAt: string;
}

export interface VerseBookmark {
  id: string;
  verseId: string;
  bookId: string;
  chapter: number;
  verse: number;
  reference: string;
  excerpt: string;
  createdAt: string;
}

export interface VerseNote {
  id: string;
  verseId: string;
  reference: string;
  content: string;
  updatedAt: string;
}

export interface PrayerEntry {
  id: string;
  title: string;
  reflection: string;
  answered: boolean;
  createdAt: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  durationDays: number;
  audience: ExperienceProfile[];
  description: string;
  completedDayIds: string[];
  days: { id: string; day: number; reference: string; bookId: string; chapter: number }[];
}

export interface BiblicalPerson {
  id: string;
  name: string;
  role: string;
  era: string;
  testament: Testament;
  keyPassage: string;
  bookId: string;
  chapter: number;
  summary: Record<ExperienceProfile, string>;
}

export interface TimelineEvent {
  id: string;
  eraLabel: string;
  period: string;
  title: string;
  testament: Testament;
  reference: string;
  bookId: string;
  chapter: number;
  description: Record<ExperienceProfile, string>;
  hasMatureContext?: boolean;
}

export interface AtlasSite {
  id: string;
  name: string;
  region: string;
  svgX: number;
  svgY: number;
  significance: Record<ExperienceProfile, string>;
  reference: string;
  bookId: string;
  chapter: number;
}

export interface StoryModule {
  id: string;
  title: string;
  reference: string;
  bookId: string;
  chapter: number;
  imagePath: string;
  imageAlt: string;
  zoomEdgeFix?: boolean;
  theme: string;
  isAdvancedTheme?: boolean;
  summary: Record<ExperienceProfile, string>;
  reflectionPrompt: Record<ExperienceProfile, string>;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
  audience: ExperienceProfile[];
  requiresOriginalLanguage?: boolean;
}

export interface CompanionResponse {
  answer: string;
  model: string;
  disclaimer: string;
}
