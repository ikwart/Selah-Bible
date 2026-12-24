import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  Layers,
  MessageSquarePlus,
  Search,
  Volume2,
} from 'lucide-react';
import { BIBLE_BOOKS, BIBLE_DIVISIONS, BIBLE_TRANSLATIONS } from '../data/bibleCatalog';
import { DEMO_PASSAGES } from '../data/demoScripture';
import {
  BibleBook,
  ExperienceProfile,
  HighlightColor,
  ReaderSurface,
  ThemeMode,
  VerseBookmark,
  VerseHighlight,
  VerseNote,
} from '../types/bible';

interface ReadViewProps {
  selectedBookId: string;
  selectedChapter: number;
  experienceProfile: ExperienceProfile;
  themeMode: ThemeMode;
  readerSurface: ReaderSurface;
  readerFontSize: 'sm' | 'md' | 'lg';
  defaultTranslationId: string;
  highlights: VerseHighlight[];
  bookmarks: VerseBookmark[];
  notes: VerseNote[];
  onSelectLocation: (bookId: string, chapter: number) => void;
  onChangeSurface: (surface: ReaderSurface) => void;
  onChangeFontSize: (size: 'sm' | 'md' | 'lg') => void;
  onToggleHighlight: (verseId: string, reference: string, color: HighlightColor, label: string) => void;
  onToggleBookmark: (verseId: string, bookId: string, chapter: number, verse: number, reference: string, excerpt: string) => void;
  onSaveNote: (verseId: string, reference: string, content: string) => void;
  onOpenInterlinear: (bookId: string, chapter: number) => void;
  onOpenDiscover: () => void;
  onOpenCompanion: (ref: string) => void;
}

type ResolvedSurface = 'light' | 'sepia' | 'dark';

// Surface-scoped tokens guarantee readable contrast regardless of global themeMode.
const SURFACE_HIGHLIGHTS: Record<ResolvedSurface, Record<HighlightColor, string>> = {
  light: {
    amber: 'bg-amber-200/70 text-slate-950',
    teal: 'bg-teal-200/70 text-slate-950',
    lapis: 'bg-blue-200/70 text-slate-950',
    sage: 'bg-lime-200/75 text-slate-950',
  },
  sepia: {
    amber: 'bg-[#ead29b]/80 text-[#261f18]',
    teal: 'bg-[#b9ddd6]/80 text-[#1d2b28]',
    lapis: 'bg-[#c5d7ee]/80 text-[#1c2433]',
    sage: 'bg-[#cfe1b4]/80 text-[#212b17]',
  },
  dark: {
    amber: 'bg-amber-500/30 text-amber-50',
    teal: 'bg-teal-500/30 text-teal-50',
    lapis: 'bg-blue-500/30 text-blue-50',
    sage: 'bg-lime-500/25 text-lime-50',
  },
};

const SURFACE_THEME: Record<
  ResolvedSurface,
  {
    container: string;
    muted: string;
    linkPrimary: string;
    linkSecondary: string;
    linkScholar: string;
    bookmarkIcon: string;
    saveBtn: string;
  }
> = {
  light: {
    container: 'bg-white text-slate-900 border border-slate-200',
    muted: 'text-slate-600',
    linkPrimary: 'text-[#1e3a8a]',
    linkSecondary: 'text-[#92400e]',
    linkScholar: 'text-[#312e81]',
    bookmarkIcon: 'text-[#1e3a8a]',
    saveBtn: 'bg-[#1e3a8a] text-white hover:bg-[#172e6e]',
  },
  sepia: {
    container: 'reader-paper-sepia border',
    muted: 'text-[#5c4e3e]',
    linkPrimary: 'text-[#1e3a8a]',
    linkSecondary: 'text-[#854d0e]',
    linkScholar: 'text-[#312e81]',
    bookmarkIcon: 'text-[#1e3a8a]',
    saveBtn: 'bg-[#1e3a8a] text-white hover:bg-[#172e6e]',
  },
  dark: {
    container: 'bg-slate-900 text-slate-100 border border-slate-800',
    muted: 'text-slate-400',
    linkPrimary: 'text-[#60a5fa]',
    linkSecondary: 'text-[#fbbf24]',
    linkScholar: 'text-[#a5b4fc]',
    bookmarkIcon: 'text-[#60a5fa]',
    saveBtn: 'bg-[#60a5fa] text-[#0b1120] hover:bg-[#93c5fd]',
  },
};

const FONT_SIZE_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-base leading-[1.8]',
  md: 'text-lg leading-[1.9]',
  lg: 'text-xl leading-[1.95]',
};

export function ReadView({
  selectedBookId,
  selectedChapter,
  experienceProfile,
  themeMode,
  readerSurface,
  readerFontSize,
  defaultTranslationId,
  highlights,
  bookmarks,
  notes,
  onSelectLocation,
  onChangeSurface,
  onChangeFontSize,
  onToggleHighlight,
  onToggleBookmark,
  onSaveNote,
  onOpenInterlinear,
  onOpenDiscover,
  onOpenCompanion,
}: ReadViewProps) {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('All');
  const [activeVerseId, setActiveVerseId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [audioNotice, setAudioNotice] = useState(false);

  const selectedBook = useMemo<BibleBook>(
    () => BIBLE_BOOKS.find((b) => b.id === selectedBookId) ?? BIBLE_BOOKS[0],
    [selectedBookId]
  );

  const activeTranslation =
    BIBLE_TRANSLATIONS.find((t) => t.id === defaultTranslationId) ??
    BIBLE_TRANSLATIONS[0];

  const passage = useMemo(
    () =>
      DEMO_PASSAGES.find(
        (p) => p.bookId === selectedBook.id && p.chapter === selectedChapter
      ) ?? null,
    [selectedBook.id, selectedChapter]
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BIBLE_BOOKS.filter((book) => {
      const matchesDivision =
        divisionFilter === 'All' || book.division === divisionFilter;
      const matchesQuery =
        !q ||
        book.name.toLowerCase().includes(q) ||
        book.division.toLowerCase().includes(q);
      return matchesDivision && matchesQuery;
    });
  }, [searchQuery, divisionFilter]);

  const effectiveSurface: ResolvedSurface =
    readerSurface === 'auto' ? themeMode : readerSurface;
  const surfaceTheme = SURFACE_THEME[effectiveSurface];
  const surfaceHighlights = SURFACE_HIGHLIGHTS[effectiveSurface];

  const demoShortcuts = [
    { label: 'Genesis 1', bookId: 'gen', chapter: 1 },
    { label: 'Psalm 23', bookId: 'psa', chapter: 23 },
    { label: 'John 1', bookId: 'jhn', chapter: 1 },
  ];

  const chapterNumbers = useMemo(
    () => Array.from({ length: selectedBook.chapters }, (_, i) => i + 1),
    [selectedBook.chapters]
  );

  return (
    <div className="space-y-8">
      {/* Reader Utility Bar (>= 44px mobile touch targets) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLibraryOpen((v) => !v)}
            aria-expanded={libraryOpen}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer transition-colors whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5 text-lapis" />
            {selectedBook.name}
          </button>

          {/* Proper Chapter Selector with Prev/Next navigation */}
          <div className="inline-flex items-center rounded-lg border border-line bg-surface overflow-hidden">
            <button
              type="button"
              disabled={selectedChapter <= 1}
              onClick={() => onSelectLocation(selectedBook.id, selectedChapter - 1)}
              aria-label="Previous chapter"
              className="flex min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <label htmlFor="chapter-select" className="sr-only">
              Select chapter
            </label>
            <select
              id="chapter-select"
              value={selectedChapter}
              onChange={(e) =>
                onSelectLocation(selectedBook.id, Number(e.target.value))
              }
              className="min-h-[44px] sm:min-h-[36px] bg-surface px-2.5 py-1.5 text-xs font-mono tabular-nums font-medium text-ink focus:outline-none cursor-pointer"
            >
              {chapterNumbers.map((ch) => (
                <option key={ch} value={ch}>
                  Ch {ch}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={selectedChapter >= selectedBook.chapters}
              onClick={() => onSelectLocation(selectedBook.id, selectedChapter + 1)}
              aria-label="Next chapter"
              className="flex min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
            {demoShortcuts.map((shortcut) => {
              const active =
                selectedBookId === shortcut.bookId &&
                selectedChapter === shortcut.chapter;
              return (
                <button
                  key={shortcut.label}
                  type="button"
                  onClick={() => {
                    onSelectLocation(shortcut.bookId, shortcut.chapter);
                    setLibraryOpen(false);
                  }}
                  className={`min-h-[40px] sm:min-h-[30px] px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {shortcut.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reading Comfort Controls (Auto syncs with global Light/Dark mode) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
            {(['auto', 'light', 'sepia', 'dark'] as ReaderSurface[]).map((surface) => (
              <button
                key={surface}
                type="button"
                onClick={() => onChangeSurface(surface)}
                aria-pressed={readerSurface === surface}
                className={`min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-0 px-2.5 py-1 text-[11px] font-medium capitalize rounded cursor-pointer ${
                  readerSurface === surface
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {surface}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangeFontSize(sz)}
                aria-label={`Font size ${sz}`}
                aria-pressed={readerFontSize === sz}
                className={`min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[34px] px-2 py-1 text-[11px] font-medium uppercase rounded cursor-pointer ${
                  readerFontSize === sz
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAudioNotice((v) => !v)}
            className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Audio
          </button>
        </div>
      </div>

      {audioNotice && (
        <div className="rounded-xl border border-line bg-surface-muted px-4 py-3 text-xs text-ink-muted flex items-center justify-between gap-4">
          <span>
            Audio narration boundary is prepared for licensed audio streams or server-side TTS integration. It is not connected in this foundation release.
          </span>
          <button
            type="button"
            onClick={() => setAudioNotice(false)}
            className="min-h-[44px] sm:min-h-0 px-2 text-ink font-medium cursor-pointer whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Full 66-Book Canonical Library Selector */}
      {libraryOpen && (
        <section className="rounded-2xl border border-line bg-surface p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-medium text-ink">
                Canonical Bible Library (66 Books)
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Full structure across Old & New Testaments · Public-domain samples available for Genesis 1, Psalm 23, and John 1
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find book or division..."
                className="w-full min-h-[44px] sm:min-h-[36px] rounded-lg border border-line bg-canvas pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-muted"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {BIBLE_DIVISIONS.map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setDivisionFilter(div)}
                className={`min-h-[44px] sm:min-h-[34px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer border ${
                  divisionFilter === div
                    ? 'border-lapis-fill bg-lapis-fill text-on-accent'
                    : 'border-line bg-surface-muted text-ink-muted hover:text-ink'
                }`}
              >
                {div}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-72 overflow-y-auto pr-1">
            {filteredBooks.map((book) => {
              const isSelected = book.id === selectedBook.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    onSelectLocation(book.id, book.demoChapter ?? 1);
                    setLibraryOpen(false);
                  }}
                  className={`min-h-[48px] text-left rounded-lg border px-3 py-2 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-lapis bg-lapis/10 text-ink'
                      : 'border-line hover:bg-surface-muted text-ink'
                  }`}
                >
                  <div className="text-xs font-medium truncate">{book.name}</div>
                  <div className="text-[11px] text-ink-muted font-mono tabular-nums mt-0.5">
                    {book.chapters} ch{book.hasDemoPassages ? ' · sample' : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Reading Canvas (explicit surface-scoped contrast classes) */}
      <article className={`mx-auto max-w-3xl rounded-2xl p-6 sm:p-12 transition-colors ${surfaceTheme.container}`}>
        <header className="border-b border-current/10 pb-6 mb-8 space-y-2">
          <div className={`text-xs flex flex-wrap items-center gap-x-2 gap-y-1 ${surfaceTheme.muted}`}>
            <span>{selectedBook.testament === 'old' ? 'Old Testament' : 'New Testament'}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedBook.division}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">Original: {selectedBook.originalLanguage}</span>
            <span aria-hidden="true">·</span>
            <span>Default: {activeTranslation.abbreviation}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium">
            {passage ? passage.title : `${selectedBook.name} ${selectedChapter}`}
          </h1>
          <p className={`text-sm ${surfaceTheme.muted}`}>
            {passage
              ? passage.sourceLabel
              : `${selectedBook.chapters} chapters · Full text awaits translation dataset import`}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            {passage?.hasInterlinear && (
              <button
                type="button"
                onClick={() => onOpenInterlinear(passage.bookId, passage.chapter)}
                className={`inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 font-medium hover:underline cursor-pointer ${surfaceTheme.linkPrimary}`}
              >
                <Layers className="h-3.5 w-3.5" />
                Inspect Hebrew / Greek Interlinear
              </button>
            )}
            {experienceProfile === 'children' && (
              <button
                type="button"
                onClick={onOpenDiscover}
                className={`inline-flex min-h-[44px] sm:min-h-0 items-center font-medium hover:underline cursor-pointer ${surfaceTheme.linkSecondary}`}
              >
                Open illustrated family stories
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenCompanion(`${selectedBook.name} ${selectedChapter}`)}
              className={`inline-flex min-h-[44px] sm:min-h-0 items-center font-medium hover:underline cursor-pointer ${surfaceTheme.linkScholar}`}
            >
              Ask AI Study Companion
            </button>
          </div>
        </header>

        {passage ? (
          <div className="space-y-5">
            {passage.verses.map((verse) => {
              const ref = `${selectedBook.name} ${verse.chapter}:${verse.verse}`;
              const highlight = highlights.find((h) => h.verseId === verse.id);
              const isBookmarked = bookmarks.some((b) => b.verseId === verse.id);
              const note = notes.find((n) => n.verseId === verse.id);
              const isActive = activeVerseId === verse.id;

              return (
                <div key={verse.id} className="space-y-2">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveVerseId(isActive ? null : verse.id);
                      setDraftNote(note?.content ?? '');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveVerseId(isActive ? null : verse.id);
                        setDraftNote(note?.content ?? '');
                      }
                    }}
                    className={`rounded-lg px-2.5 py-2 -mx-2.5 cursor-pointer transition-colors ${
                      highlight ? surfaceHighlights[highlight.color] : 'hover:bg-current/5'
                    }`}
                  >
                    <p className={`font-display ${FONT_SIZE_CLASS[readerFontSize]}`}>
                      <sup className={`mr-2 font-mono text-xs tabular-nums ${highlight ? 'opacity-80' : surfaceTheme.muted}`}>
                        {verse.verse}
                      </sup>
                      <span>{verse.text}</span>
                      {isBookmarked && (
                        <Bookmark
                          className={`inline-block ml-2 h-3.5 w-3.5 fill-current align-baseline ${surfaceTheme.bookmarkIcon}`}
                          aria-label="Bookmarked"
                        />
                      )}
                    </p>
                  </div>

                  {note && !isActive && (
                    <p className={`text-xs italic pl-5 ${surfaceTheme.muted}`}>
                      Note: {note.content}
                    </p>
                  )}

                  {isActive && (
                    <div className="rounded-xl border border-current/15 p-4 space-y-3 bg-current/[0.03]">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1 text-xs font-medium">
                          <Highlighter className="h-3.5 w-3.5 mr-1" />
                          <span className="mr-1">Highlight:</span>
                          {(['amber', 'teal', 'lapis', 'sage'] as HighlightColor[]).map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() =>
                                onToggleHighlight(
                                  verse.id,
                                  ref,
                                  color,
                                  color === 'amber' ? 'Key insight' : color
                                )
                              }
                              aria-label={`Highlight ${color}`}
                              aria-pressed={highlight?.color === color}
                              className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg hover:bg-current/10 cursor-pointer transition-colors"
                            >
                              <span
                                className={`h-6 w-6 rounded-md border border-current/30 ${
                                  color === 'amber'
                                    ? 'bg-amber-300'
                                    : color === 'teal'
                                    ? 'bg-teal-300'
                                    : color === 'lapis'
                                    ? 'bg-blue-300'
                                    : 'bg-lime-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark(
                              verse.id,
                              verse.bookId,
                              verse.chapter,
                              verse.verse,
                              ref,
                              verse.text
                            )
                          }
                          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium cursor-pointer hover:underline"
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          {isBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
                        </button>
                      </div>

                      {verse.crossRefs && verse.crossRefs.length > 0 && (
                        <div className={`text-xs ${surfaceTheme.muted}`}>
                          Cross-references: {verse.crossRefs.join(' · ')}
                        </div>
                      )}

                      <div className="space-y-2 pt-1">
                        <label
                          htmlFor={`note-${verse.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                          Personal note
                        </label>
                        <textarea
                          id={`note-${verse.id}`}
                          rows={2}
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="Write a quiet reflection or study note..."
                          className="w-full rounded-lg border border-current/25 bg-transparent px-3 py-2 text-xs focus:outline-2 focus:outline-current"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveVerseId(null)}
                            className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium cursor-pointer opacity-80 hover:opacity-100"
                          >
                            Close
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onSaveNote(verse.id, ref, draftNote);
                              setActiveVerseId(null);
                            }}
                            className={`min-h-[44px] sm:min-h-[36px] rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${surfaceTheme.saveBtn}`}
                          >
                            Save note
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-6 py-4">
            <p className="text-base leading-relaxed opacity-85">
              {selectedBook.summary}
            </p>
            <div className="rounded-xl border border-current/15 p-5 space-y-3 bg-current/[0.03]">
              <h2 className="font-display text-lg font-medium">
                Translation Ingestion Boundary
              </h2>
              <p className={`text-sm leading-relaxed ${surfaceTheme.muted}`}>
                To honor copyright licensing and avoid inventing Scripture text, this foundation release bundles verbatim public-domain sample excerpts for <strong>Genesis 1:1–5</strong>, <strong>Psalm 23:1–6</strong>, and <strong>John 1:1–5</strong>. Connect a public-domain corpus or licensed translation API through the repository layer to load all {selectedBook.chapters} chapters of {selectedBook.name}.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {demoShortcuts.map((sc) => (
                  <button
                    key={sc.label}
                    type="button"
                    onClick={() => onSelectLocation(sc.bookId, sc.chapter)}
                    className="min-h-[44px] sm:min-h-[34px] rounded-lg border border-current/20 px-3 py-1.5 text-xs font-medium hover:bg-current/5 cursor-pointer"
                  >
                    Open {sc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <footer className={`mt-10 pt-5 border-t border-current/10 text-xs flex flex-wrap items-center justify-between gap-2 ${surfaceTheme.muted}`}>
          <span>
            Surface: {readerSurface === 'auto' ? `Auto (${themeMode})` : readerSurface} · Tap any verse to highlight, bookmark, or annotate
          </span>
          <span>Public-domain sample corpus (KJV)</span>
        </footer>
      </article>
    </div>
  );
}
