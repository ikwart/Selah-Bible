import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { ATLAS_SITES, BIBLICAL_PEOPLE, TIMELINE_EVENTS } from '../data/exploreData';
import { AtlasSite, ExperienceProfile, Testament } from '../types/bible';
import { SafeImage } from '../components/SafeImage';

interface ExploreViewProps {
  experienceProfile: ExperienceProfile;
  safeStoryFilter: boolean;
  onJumpToPassage: (bookId: string, chapter: number) => void;
}

export function ExploreView({
  experienceProfile,
  safeStoryFilter,
  onJumpToPassage,
}: ExploreViewProps) {
  const [testamentFilter, setTestamentFilter] = useState<'all' | Testament>('all');
  const [selectedSite, setSelectedSite] = useState<AtlasSite>(ATLAS_SITES[0]);

  const filteredEvents = TIMELINE_EVENTS.filter((e) => {
    const matchesTestament = testamentFilter === 'all' ? true : e.testament === testamentFilter;
    const matchesFilter =
      experienceProfile === 'children' && safeStoryFilter ? !e.hasMatureContext : true;
    return matchesTestament && matchesFilter;
  });
  const filteredPeople = BIBLICAL_PEOPLE.filter((p) =>
    testamentFilter === 'all' ? true : p.testament === testamentFilter
  );

  return (
    <div className="space-y-14">
      {/* Visual Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-line min-h-[240px] flex items-end">
        <SafeImage
          src="/src/assets/images/explore_mediterranean_atlas_1798039240285.jpg"
          alt="Golden hour aerial view over Judean stone terraces, olive groves, and Mediterranean coastline"
          fallbackTitle="Biblical World & Atlas"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-7 md:p-10 text-white">
          <p className="text-xs text-white/80 mb-2">
            Explore · Geography, Timeline & People · Curated sample dataset
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight max-w-2xl">
            Step into the lands and eras behind the text
          </h1>
        </div>
      </section>

      {/* Interactive Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
          {(['all', 'old', 'new'] as const).map((tab) => {
            const active = testamentFilter === tab;
            const label =
              tab === 'all'
                ? 'All Eras'
                : tab === 'old'
                ? 'Old Testament'
                : 'New Testament';
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setTestamentFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-ink-muted">
          Schematic atlas ready for GIS / PostGIS map layers
        </span>
      </div>

      {/* Interactive Schematic Atlas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-line bg-surface p-5 flex flex-col">
          <div className="flex items-center justify-between text-xs text-ink-muted mb-3">
            <span className="font-medium text-ink">Schematic Map — Eastern Mediterranean</span>
            <span>Select a location marker</span>
          </div>

          <div className="relative flex-1 min-h-[280px] rounded-xl overflow-hidden bg-gradient-to-br from-[#dceef2] via-[#e8eff0] to-[#f1ede4] dark:from-[#0f2537] dark:via-[#122634] dark:to-[#1a222b] border border-line">
            <svg
              viewBox="0 0 100 84"
              className="w-full h-full"
              role="img"
              aria-label="Schematic interactive map of Judea, Galilee, and the Mediterranean coast"
            >
              {/* Stylized coastline & terrain contours */}
              <path
                d="M0,0 L41,0 C39,14 35,28 33,40 C30,54 24,68 18,84 L0,84 Z"
                className="fill-[#7fb2c4]/45 dark:fill-[#1d4e6b]/55"
              />
              <path
                d="M41,0 C39,14 35,28 33,40 C30,54 24,68 18,84"
                fill="none"
                className="stroke-[#0f766e]/50 dark:stroke-[#2dd4bf]/45"
                strokeWidth="0.6"
              />
              {/* Jordan rift line & Sea of Galilee & Dead Sea */}
              <ellipse
                cx="61"
                cy="27"
                rx="3.2"
                ry="4.8"
                className="fill-[#5ba0b7]/60 dark:fill-[#266987]/75"
              />
              <path
                d="M62,32 C63,39 64,45 64,53"
                fill="none"
                className="stroke-[#5ba0b7]/70 dark:stroke-[#38bdf8]/50"
                strokeWidth="0.9"
              />
              <ellipse
                cx="64.5"
                cy="62"
                rx="3.4"
                ry="8.5"
                className="fill-[#5ba0b7]/55 dark:fill-[#266987]/70"
              />
              {/* Subtle latitude/longitude hairlines */}
              <line x1="0" y1="28" x2="100" y2="28" className="stroke-slate-500/15" strokeWidth="0.3" strokeDasharray="2 2" />
              <line x1="0" y1="56" x2="100" y2="56" className="stroke-slate-500/15" strokeWidth="0.3" strokeDasharray="2 2" />
              <line x1="50" y1="0" x2="50" y2="84" className="stroke-slate-500/15" strokeWidth="0.3" strokeDasharray="2 2" />

              {/* Map region labels */}
              <text x="8" y="44" className="fill-slate-700/60 dark:fill-slate-200/60 text-[3.3px] font-sans">
                Mediterranean
              </text>
              <text x="72" y="45" className="fill-slate-700/60 dark:fill-slate-200/60 text-[3.1px] font-sans">
                Transjordan
              </text>

              {/* Clickable Site Markers */}
              {ATLAS_SITES.map((site) => {
                const isSelected = selectedSite.id === site.id;
                return (
                  <g
                    key={site.id}
                    onClick={() => setSelectedSite(site)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${site.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSite(site);
                      }
                    }}
                  >
                    <circle
                      cx={site.svgX}
                      cy={site.svgY}
                      r={isSelected ? 4.4 : 2.8}
                      className={
                        isSelected
                          ? 'fill-aegean/25 stroke-aegean'
                          : 'fill-transparent'
                      }
                      strokeWidth="0.6"
                    />
                    <circle
                      cx={site.svgX}
                      cy={site.svgY}
                      r={isSelected ? 2.1 : 1.5}
                      className={
                        isSelected
                          ? 'fill-aegean stroke-white'
                          : 'fill-slate-800 dark:fill-slate-200 stroke-white dark:stroke-slate-900'
                      }
                      strokeWidth="0.5"
                    />
                    <text
                      x={site.svgX + 3.2}
                      y={site.svgY + 1}
                      className={`text-[3.4px] font-sans ${
                        isSelected
                          ? 'fill-slate-950 dark:fill-white font-semibold'
                          : 'fill-slate-700 dark:fill-slate-300'
                      }`}
                    >
                      {site.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-line bg-surface p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-aegean font-medium">
              <MapPin className="h-3.5 w-3.5" />
              <span>{selectedSite.region}</span>
            </div>
            <h2 className="font-display text-3xl font-medium text-ink">
              {selectedSite.name}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {selectedSite.significance[experienceProfile]}
            </p>
          </div>

          <div className="border-t border-line pt-4 space-y-4">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>Related passage</span>
              <span className="font-mono text-ink">{selectedSite.reference}</span>
            </div>
            <button
              type="button"
              onClick={() => onJumpToPassage(selectedSite.bookId, selectedSite.chapter)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-aegean-fill px-4 py-2.5 text-sm font-medium text-on-accent hover:opacity-90 cursor-pointer transition-opacity"
            >
              Read {selectedSite.reference}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Chronological Timeline */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="font-display text-2xl font-medium text-ink">Historical Timeline</h2>
          <span className="text-xs text-ink-muted font-mono tabular-nums">
            {filteredEvents.length} sample milestones
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredEvents.map((evt, idx) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => onJumpToPassage(evt.bookId, evt.chapter)}
              className="text-left rounded-xl border border-line bg-surface p-5 hover:border-aegean/60 cursor-pointer transition-colors flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="text-[11px] text-ink-muted flex items-center gap-2">
                  <span className="font-mono tabular-nums">0{idx + 1}.</span>
                  <span>{evt.eraLabel}</span>
                </div>
                <h3 className="font-display text-lg font-medium text-ink">
                  {evt.title}
                </h3>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {evt.description[experienceProfile]}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-3 text-xs">
                <span className="text-ink-muted">{evt.period}</span>
                <span className="font-mono text-aegean">{evt.reference}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Biblical Figures Directory */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="font-display text-2xl font-medium text-ink">Biblical Figures</h2>
          <span className="text-xs text-ink-muted capitalize">
            Adapted for {experienceProfile}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPeople.map((person) => (
            <article
              key={person.id}
              className="rounded-xl border border-line bg-surface p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs text-ink-muted flex flex-wrap items-center gap-2">
                  <span>{person.role}</span>
                  <span aria-hidden="true">·</span>
                  <span>{person.era}</span>
                </div>
                <h3 className="font-display text-2xl font-medium text-ink">
                  {person.name}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {person.summary[experienceProfile]}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-3">
                <span className="text-xs font-mono text-ink-muted">{person.keyPassage}</span>
                <button
                  type="button"
                  onClick={() => onJumpToPassage(person.bookId, person.chapter)}
                  className="text-xs font-medium text-aegean hover:underline cursor-pointer"
                >
                  Open passage
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
