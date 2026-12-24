import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppHeader } from './components/AppHeader';
import { CompanionPanel } from './components/CompanionPanel';
import { BIBLE_BOOKS } from './data/bibleCatalog';
import {
  bibleRepository,
  DEFAULT_USER_STATE,
  UserStudyState,
} from './services/repository';
import {
  AppSection,
  BibleBook,
  ExperienceProfile,
  HighlightColor,
  ReaderSurface,
  ThemeMode,
} from './types/bible';
import { buildHashRoute, parseHashRoute } from './utils/router';

// Route-level code splitting to reduce initial JavaScript bundle size.
const HomeView = lazy(() =>
  import('./views/HomeView').then((m) => ({ default: m.HomeView }))
);
const ExploreView = lazy(() =>
  import('./views/ExploreView').then((m) => ({ default: m.ExploreView }))
);
const ReadView = lazy(() =>
  import('./views/ReadView').then((m) => ({ default: m.ReadView }))
);
const DiscoverView = lazy(() =>
  import('./views/DiscoverView').then((m) => ({ default: m.DiscoverView }))
);
const DeepStudyView = lazy(() =>
  import('./views/DeepStudyView').then((m) => ({ default: m.DeepStudyView }))
);
const MyBibleView = lazy(() =>
  import('./views/MyBibleView').then((m) => ({ default: m.MyBibleView }))
);

function ViewFallback() {
  return (
    <div className="py-12 space-y-4 max-w-2xl" aria-live="polite">
      <div className="h-4 w-32 rounded bg-line animate-pulse" />
      <div className="h-9 w-2/3 rounded bg-line animate-pulse" />
      <div className="h-24 w-full rounded-xl bg-surface-muted border border-line" />
    </div>
  );
}

export default function App() {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseHashRoute(window.location.hash)
      : { section: 'home' as AppSection };

  const [section, setSection] = useState<AppSection>(initialRoute.section);
  const [studyBookId, setStudyBookId] = useState<string>(
    initialRoute.section === 'study' && initialRoute.bookId ? initialRoute.bookId : 'gen'
  );
  const [studyState, setStudyState] = useState<UserStudyState>(DEFAULT_USER_STATE);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [stateLoaded, setStateLoaded] = useState(false);
  const [companionOpen, setCompanionOpen] = useState(false);
  const [companionRef, setCompanionRef] = useState('Genesis 1:1');

  // Hydrate study data asynchronously through the repository boundary.
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const loaded = await bibleRepository.loadUserState();
        const queue = await bibleRepository.getPendingSyncQueue();
        if (!active) return;
        const route = parseHashRoute(window.location.hash);
        const mergedLastRead =
          route.section === 'read' && route.bookId && route.chapter
            ? { bookId: route.bookId, chapter: route.chapter }
            : loaded.lastRead;
        setStudyState({ ...loaded, lastRead: mergedLastRead });
        setPendingSyncCount(queue.length);
      } finally {
        if (active) setStateLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Listen to browser Back / Forward via hashchange.
  useEffect(() => {
    function handleHashChange() {
      const route = parseHashRoute(window.location.hash);
      setSection(route.section);
      if (route.section === 'read' && route.bookId && route.chapter) {
        setStudyState((prev) => ({
          ...prev,
          lastRead: { bookId: route.bookId!, chapter: route.chapter! },
        }));
      }
      if (route.section === 'study' && route.bookId) {
        setStudyBookId(route.bookId);
      }
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync Tailwind v4 .dark class on <html>.
  useEffect(() => {
    const root = document.documentElement;
    if (studyState.preferences.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [studyState.preferences.themeMode]);

  async function refreshSyncCount() {
    const queue = await bibleRepository.getPendingSyncQueue();
    setPendingSyncCount(queue.length);
  }

  function navigateTo(next: AppSection, options?: { bookId?: string; chapter?: number }) {
    const targetHash = buildHashRoute({
      section: next,
      bookId: options?.bookId,
      chapter: options?.chapter,
    });
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function updatePreferences(patch: Partial<UserStudyState['preferences']>) {
    const saved = await bibleRepository.updatePreferences(patch);
    setStudyState((prev) => ({ ...prev, preferences: saved }));
    await refreshSyncCount();
  }

  function handleChangeProfile(profile: ExperienceProfile) {
    void updatePreferences({ experienceProfile: profile });
  }

  function handleChangeTheme(mode: ThemeMode) {
    void updatePreferences({ themeMode: mode });
  }

  function handleChangeSurface(readerSurface: ReaderSurface) {
    void updatePreferences({ readerSurface });
  }

  async function handleSelectLocation(bookId: string, chapter: number) {
    const progress = await bibleRepository.recordReadingProgress(bookId, chapter);
    setStudyState((prev) => ({
      ...prev,
      lastRead: { bookId, chapter },
      readingProgress: progress,
    }));
    const targetHash = buildHashRoute({ section: 'read', bookId, chapter });
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
    await refreshSyncCount();
  }

  function handleJumpToPassage(bookId: string, chapter: number) {
    void handleSelectLocation(bookId, chapter);
    navigateTo('read', { bookId, chapter });
  }

  function handleOpenBook(book: BibleBook) {
    handleJumpToPassage(book.id, book.demoChapter ?? 1);
  }

  function handleOpenInterlinear(bookId: string) {
    setStudyBookId(bookId);
    navigateTo('study', { bookId });
  }

  function handleOpenCompanion(ref: string) {
    setCompanionRef(ref);
    setCompanionOpen(true);
  }

  async function handleToggleHighlight(
    verseId: string,
    reference: string,
    color: HighlightColor,
    label: string
  ) {
    const existing = studyState.highlights.find((h) => h.verseId === verseId);
    if (existing && existing.color === color) {
      await bibleRepository.deleteHighlight(existing.id);
      setStudyState((prev) => ({
        ...prev,
        highlights: prev.highlights.filter((h) => h.id !== existing.id),
      }));
    } else {
      const saved = await bibleRepository.upsertHighlight({
        verseId,
        reference,
        color,
        label,
      });
      setStudyState((prev) => ({
        ...prev,
        highlights: [saved, ...prev.highlights.filter((h) => h.verseId !== verseId)],
      }));
    }
    await refreshSyncCount();
  }

  async function handleToggleBookmark(
    verseId: string,
    bookId: string,
    chapter: number,
    verse: number,
    reference: string,
    excerpt: string
  ) {
    const existing = studyState.bookmarks.find((b) => b.verseId === verseId);
    if (existing) {
      await bibleRepository.deleteBookmark(existing.id);
      setStudyState((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.id !== existing.id),
      }));
    } else {
      const saved = await bibleRepository.upsertBookmark({
        verseId,
        bookId,
        chapter,
        verse,
        reference,
        excerpt,
      });
      setStudyState((prev) => ({
        ...prev,
        bookmarks: [saved, ...prev.bookmarks.filter((b) => b.verseId !== verseId)],
      }));
    }
    await refreshSyncCount();
  }

  async function handleSaveNote(verseId: string, reference: string, content: string) {
    const trimmed = content.trim();
    const existing = studyState.notes.find((n) => n.verseId === verseId);
    if (!trimmed) {
      if (existing) {
        await bibleRepository.deleteNote(existing.id);
        setStudyState((prev) => ({
          ...prev,
          notes: prev.notes.filter((n) => n.id !== existing.id),
        }));
        await refreshSyncCount();
      }
      return;
    }
    const saved = await bibleRepository.upsertNote({ verseId, reference, content: trimmed });
    setStudyState((prev) => ({
      ...prev,
      notes: [saved, ...prev.notes.filter((n) => n.verseId !== verseId)],
    }));
    await refreshSyncCount();
  }

  function handleToggleParentalFlag(
    key: 'safeStoryFilter' | 'aiCompanionEnabled' | 'requireGuardianForNotesExport'
  ) {
    const current = studyState.preferences.parentalControls;
    void updatePreferences({
      parentalControls: {
        ...current,
        [key]: !current[key],
      },
    });
  }

  async function handleTogglePlanDay(dayId: string) {
    const nextIds = await bibleRepository.toggleReadingPlanDay(dayId);
    setStudyState((prev) => ({ ...prev, completedPlanDayIds: nextIds }));
    await refreshSyncCount();
  }

  async function handleAddPrayer(title: string, reflection: string) {
    const saved = await bibleRepository.upsertPrayer({ title, reflection });
    setStudyState((prev) => ({
      ...prev,
      prayers: [saved, ...prev.prayers],
    }));
    await refreshSyncCount();
  }

  async function handleTogglePrayerAnswered(id: string) {
    const existing = studyState.prayers.find((p) => p.id === id);
    if (!existing) return;
    const saved = await bibleRepository.upsertPrayer({
      id: existing.id,
      title: existing.title,
      reflection: existing.reflection,
      answered: !existing.answered,
      createdAt: existing.createdAt,
    });
    setStudyState((prev) => ({
      ...prev,
      prayers: prev.prayers.map((p) => (p.id === id ? saved : p)),
    }));
    await refreshSyncCount();
  }

  async function handleDeletePrayer(id: string) {
    await bibleRepository.deletePrayer(id);
    setStudyState((prev) => ({
      ...prev,
      prayers: prev.prayers.filter((p) => p.id !== id),
    }));
    await refreshSyncCount();
  }

  async function handleResetDemoData() {
    const fresh = await bibleRepository.resetUserState();
    setStudyState(fresh);
    setPendingSyncCount(0);
  }

  const lastBook =
    BIBLE_BOOKS.find((b) => b.id === studyState.lastRead.bookId) ?? BIBLE_BOOKS[0];
  const lastReadLabel = `${lastBook.name} ${studyState.lastRead.chapter}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <AppHeader
          activeSection={section}
          onSelectSection={(next) => {
            if (next === 'read') {
              navigateTo('read', {
                bookId: studyState.lastRead.bookId,
                chapter: studyState.lastRead.chapter,
              });
            } else if (next === 'study') {
              navigateTo('study', { bookId: studyBookId });
            } else {
              navigateTo(next);
            }
          }}
        />

        <main className="flex-1 mx-auto w-full max-w-6xl px-5 md:px-8 pt-8 pb-24 md:pb-16">
          <Suspense fallback={<ViewFallback />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={section}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {section === 'home' && (
                  <HomeView
                    experienceProfile={studyState.preferences.experienceProfile}
                    safeStoryFilter={studyState.preferences.parentalControls.safeStoryFilter}
                    onChangeProfile={handleChangeProfile}
                    onNavigate={(next) => {
                      if (next === 'read') {
                        navigateTo('read', {
                          bookId: studyState.lastRead.bookId,
                          chapter: studyState.lastRead.chapter,
                        });
                      } else if (next === 'study') {
                        navigateTo('study', { bookId: studyBookId });
                      } else {
                        navigateTo(next);
                      }
                    }}
                    onOpenBook={handleOpenBook}
                    onOpenCompanion={handleOpenCompanion}
                    lastReadLabel={lastReadLabel}
                    savedCounts={{
                      highlights: studyState.highlights.length,
                      bookmarks: studyState.bookmarks.length,
                      notes: studyState.notes.length,
                    }}
                  />
                )}

                {section === 'explore' && (
                  <ExploreView
                    experienceProfile={studyState.preferences.experienceProfile}
                    safeStoryFilter={studyState.preferences.parentalControls.safeStoryFilter}
                    onJumpToPassage={handleJumpToPassage}
                  />
                )}

                {section === 'read' && (
                  <ReadView
                    selectedBookId={studyState.lastRead.bookId}
                    selectedChapter={studyState.lastRead.chapter}
                    experienceProfile={studyState.preferences.experienceProfile}
                    themeMode={studyState.preferences.themeMode}
                    readerSurface={studyState.preferences.readerSurface}
                    readerFontSize={studyState.preferences.readerFontSize}
                    defaultTranslationId={studyState.preferences.defaultTranslationId}
                    highlights={studyState.highlights}
                    bookmarks={studyState.bookmarks}
                    notes={studyState.notes}
                    onSelectLocation={(bookId, chapter) => void handleSelectLocation(bookId, chapter)}
                    onChangeSurface={handleChangeSurface}
                    onChangeFontSize={(sz) => void updatePreferences({ readerFontSize: sz })}
                    onToggleHighlight={(...args) => void handleToggleHighlight(...args)}
                    onToggleBookmark={(...args) => void handleToggleBookmark(...args)}
                    onSaveNote={(...args) => void handleSaveNote(...args)}
                    onOpenInterlinear={(bookId) => handleOpenInterlinear(bookId)}
                    onOpenDiscover={() => navigateTo('discover')}
                    onOpenCompanion={handleOpenCompanion}
                  />
                )}

                {section === 'discover' && (
                  <DiscoverView
                    experienceProfile={studyState.preferences.experienceProfile}
                    safeStoryFilter={studyState.preferences.parentalControls.safeStoryFilter}
                    onJumpToPassage={handleJumpToPassage}
                  />
                )}

                {section === 'study' && (
                  <DeepStudyView
                    initialBookId={studyBookId}
                    onOpenCompanion={handleOpenCompanion}
                  />
                )}

                {section === 'my-bible' && (
                  <MyBibleView
                    state={studyState}
                    adapterName={
                      stateLoaded
                        ? bibleRepository.adapterName
                        : 'Loading local adapter...'
                    }
                    pendingSyncCount={pendingSyncCount}
                    onChangeProfile={handleChangeProfile}
                    onChangeTheme={handleChangeTheme}
                    onToggleParentalFlag={handleToggleParentalFlag}
                    onTogglePlanDay={(id) => void handleTogglePlanDay(id)}
                    onAddPrayer={(title, body) => void handleAddPrayer(title, body)}
                    onTogglePrayerAnswered={(id) => void handleTogglePrayerAnswered(id)}
                    onDeletePrayer={(id) => void handleDeletePrayer(id)}
                    onDeleteHighlight={(id) => {
                      void (async () => {
                        await bibleRepository.deleteHighlight(id);
                        setStudyState((prev) => ({
                          ...prev,
                          highlights: prev.highlights.filter((h) => h.id !== id),
                        }));
                        await refreshSyncCount();
                      })();
                    }}
                    onDeleteBookmark={(id) => {
                      void (async () => {
                        await bibleRepository.deleteBookmark(id);
                        setStudyState((prev) => ({
                          ...prev,
                          bookmarks: prev.bookmarks.filter((b) => b.id !== id),
                        }));
                        await refreshSyncCount();
                      })();
                    }}
                    onDeleteNote={(id) => {
                      void (async () => {
                        await bibleRepository.deleteNote(id);
                        setStudyState((prev) => ({
                          ...prev,
                          notes: prev.notes.filter((n) => n.id !== id),
                        }));
                        await refreshSyncCount();
                      })();
                    }}
                    onJumpToPassage={handleJumpToPassage}
                    onResetDemoData={() => void handleResetDemoData()}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>

        <footer className="hidden md:block border-t border-line bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-8 py-5 text-xs text-ink-muted">
            <span>Selah · Interactive Bible Studio Foundation</span>
            <span>
              Public-domain demonstration passages (KJV / ASV / WLC / Koine Greek) · Local async adapter
            </span>
          </div>
        </footer>

        <CompanionPanel
          open={companionOpen}
          onClose={() => setCompanionOpen(false)}
          passageRef={companionRef}
          experienceProfile={studyState.preferences.experienceProfile}
          aiEnabled={studyState.preferences.parentalControls.aiCompanionEnabled}
        />
      </div>
    </MotionConfig>
  );
}
