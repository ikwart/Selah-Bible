import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, Compass, Layers, Sun, User } from 'lucide-react';
import { BIBLE_BOOKS } from '../data/bibleCatalog';
import { AppSection, BibleBook, ExperienceProfile } from '../types/bible';
import { Book3DCard } from '../components/Book3DCard';
import { ExperienceSwitcher } from '../components/ExperienceSwitcher';
import { SafeImage } from '../components/SafeImage';

interface HomeViewProps {
  experienceProfile: ExperienceProfile;
  safeStoryFilter: boolean;
  onChangeProfile: (profile: ExperienceProfile) => void;
  onNavigate: (section: AppSection) => void;
  onOpenBook: (book: BibleBook) => void;
  onOpenCompanion: (ref: string) => void;
  lastReadLabel: string;
  savedCounts: { highlights: number; bookmarks: number; notes: number };
}

const HERO_COPY: Record<
  ExperienceProfile,
  { kicker: string; headline: string; body: string; verseRef: string; verseText: string }
> = {
  children: {
    kicker: 'Children’s Reading Mode',
    headline: 'Wonder through the stories of the Bible',
    body: 'Discover colorful illustrations, gentle explanations, and simple verses crafted for curious young readers and families.',
    verseRef: 'Psalm 23:1',
    verseText: '“The LORD is my shepherd; I shall not want.”',
  },
  teenagers: {
    kicker: 'Teenagers’ Study Mode · Reflection & discovery',
    headline: 'Explore Scripture with honest questions',
    body: 'Move beyond quick quotes into real stories, historical worlds, character journeys, and interactive challenges.',
    verseRef: 'John 1:5',
    verseText: '“And the light shineth in darkness; and the darkness comprehended it not.”',
  },
  adults: {
    kicker: 'Interactive Bible Studio · Foundation architecture',
    headline: 'A calmer space to read, explore, and study deeply',
    body: 'Uniting serene public-domain Scripture reading, interactive biblical history, storytelling, and word-aligned Hebrew and Greek study.',
    verseRef: 'Genesis 1:3',
    verseText: '“And God said, Let there be light: and there was light.”',
  },
};

const SECTION_PATHWAYS: {
  id: AppSection;
  title: string;
  subtitle: string;
  accentClass: string;
  icon: typeof Compass;
}[] = [
  {
    id: 'explore',
    title: 'Explore',
    subtitle: 'Interactive atlas, historical timeline, and biblical figures.',
    accentClass: 'text-aegean',
    icon: Compass,
  },
  {
    id: 'read',
    title: 'Read',
    subtitle: 'Distraction-free reader with highlights, bookmarks, and notes.',
    accentClass: 'text-lapis',
    icon: BookOpen,
  },
  {
    id: 'discover',
    title: 'Discover',
    subtitle: 'Illustrated storytelling and age-adaptive knowledge checks.',
    accentClass: 'text-amber-gold',
    icon: Sun,
  },
  {
    id: 'study',
    title: 'Deep Study',
    subtitle: 'Hebrew & Greek interlinear alignment, Strong’s refs, and comparisons.',
    accentClass: 'text-scholar',
    icon: Layers,
  },
];

export function HomeView({
  experienceProfile,
  safeStoryFilter,
  onChangeProfile,
  onNavigate,
  onOpenBook,
  onOpenCompanion,
  lastReadLabel,
  savedCounts,
}: HomeViewProps) {
  const copy = HERO_COPY[experienceProfile];
  const featuredBooks = BIBLE_BOOKS.filter((b) => b.featured);
  const shelfRef = useRef<HTMLDivElement | null>(null);
  const [activeShelfIndex, setActiveShelfIndex] = useState(0);

  function handleShelfScroll() {
    const el = shelfRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setActiveShelfIndex(0);
      return;
    }
    const ratio = el.scrollLeft / maxScroll;
    const nextIdx = Math.round(ratio * (featuredBooks.length - 1));
    setActiveShelfIndex(Math.min(featuredBooks.length - 1, Math.max(0, nextIdx)));
  }

  function scrollShelfTo(idx: number) {
    const el = shelfRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: 'smooth' });
      setActiveShelfIndex(idx);
    }
  }
  const filterStatusLabel =
    experienceProfile === 'children'
      ? safeStoryFilter
        ? 'Family story filter on'
        : 'Family story filter off'
      : null;

  return (
    <div className="space-y-16 md:space-y-20">
      {/* Workspace Profile Toolbar (kept out of top bar per 3-zone header contract) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line pb-4">
        <div className="text-xs text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{copy.kicker}</span>
          {filterStatusLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{filterStatusLabel}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">66 books cataloged</span>
        </div>
        <ExperienceSwitcher value={experienceProfile} onChange={onChangeProfile} compact />
      </div>

      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.08] text-ink">
              {copy.headline}
            </h1>
            <p className="text-base leading-relaxed text-ink-muted max-w-xl">
              {copy.body}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('read')}
                className="inline-flex items-center gap-2 rounded-lg bg-lapis-fill px-5 py-2.5 text-sm font-medium text-on-accent hover:opacity-90 cursor-pointer transition-opacity whitespace-nowrap"
              >
                Continue Reading ({lastReadLabel})
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('study')}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer transition-colors whitespace-nowrap"
              >
                Open Interlinear Sample
              </button>
            </div>
          </div>

          {/* Verse of the Day — editorial hairline styling, no thick left stripe */}
          <div className="border-t border-b border-line py-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>Featured passage · Public-domain KJV</span>
              <span className="font-mono">{copy.verseRef}</span>
            </div>
            <p className="font-display text-xl italic leading-snug text-ink">
              {copy.verseText}
            </p>
            <button
              type="button"
              onClick={() => onOpenCompanion(copy.verseRef)}
              className="text-xs font-medium text-lapis hover:underline cursor-pointer pt-1"
            >
              Ask AI Study Companion about this verse
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[300px] lg:min-h-[420px] overflow-hidden rounded-2xl border border-line bg-surface-muted">
            <SafeImage
              src="/src/assets/images/hero_ancient_scrolls_1798039240133.jpg"
              alt="Open handmade linen-bound book resting on warm limestone beside an olive branch"
              fallbackTitle="Selah Reading Room"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent p-6 text-white">
              <p className="text-xs text-white/80">
                Foundation demonstration · Public-domain sample verses & original-language schema
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Four Primary Pathways */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="font-display text-2xl font-medium text-ink">
            Four Ways to Engage
          </h2>
          <span className="text-xs text-ink-muted">Distinct views · One calm system</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SECTION_PATHWAYS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group flex flex-col justify-between text-left rounded-xl border border-line bg-surface p-6 hover:border-lapis/50 cursor-pointer transition-colors"
              >
                <div className="space-y-4">
                  <Icon className={`h-5 w-5 ${item.accentClass}`} strokeWidth={1.75} />
                  <div>
                    <h3 className="font-display text-xl font-medium text-ink group-hover:text-lapis transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-ink">
                  Open {item.title}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive 3D Library Shelf Preview */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-line pb-3">
          <div>
            <h2 className="font-display text-2xl font-medium text-ink">
              Featured Library Shelf
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Hover to inspect each volume in perspective. Select a book to open its chapters in Read.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('read')}
            className="text-xs font-medium text-lapis hover:underline cursor-pointer whitespace-nowrap"
          >
            Browse all 66 books
          </button>
        </div>

        <div
          ref={shelfRef}
          onScroll={handleShelfScroll}
          className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto snap-x snap-mandatory pb-2 sm:overflow-visible sm:snap-none no-scrollbar"
        >
          {featuredBooks.map((book) => (
            <div key={book.id} className="w-[72vw] shrink-0 snap-center sm:w-auto sm:shrink">
              <Book3DCard book={book} onSelect={onOpenBook} />
            </div>
          ))}
        </div>

        {/* Subtle mobile scroll indicator */}
        <div
          className="flex sm:hidden items-center justify-center gap-1 pt-1"
          aria-label="Bookshelf scroll position"
        >
          {featuredBooks.map((book, idx) => {
            const active = idx === activeShelfIndex;
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => scrollShelfTo(idx)}
                aria-label={`Scroll to ${book.name}`}
                aria-current={active ? 'true' : undefined}
                className="flex h-11 min-w-[44px] items-center justify-center cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    active ? 'w-5 bg-lapis' : 'w-1.5 bg-line'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet Personal Sanctuary Summary */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-line pt-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-muted border border-line text-sage">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-lg font-medium text-ink">My Bible Sanctuary</h3>
            <p className="text-sm text-ink-muted mt-0.5 font-mono tabular-nums">
              {savedCounts.highlights} highlight{savedCounts.highlights === 1 ? '' : 's'} ·{' '}
              {savedCounts.bookmarks} bookmark{savedCounts.bookmarks === 1 ? '' : 's'} ·{' '}
              {savedCounts.notes} note{savedCounts.notes === 1 ? '' : 's'} saved locally
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('my-bible')}
          className="inline-flex items-center gap-2 self-start md:self-auto rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer transition-colors whitespace-nowrap"
        >
          Open My Bible & Settings
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}
