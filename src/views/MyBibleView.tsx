import { FormEvent, useState } from 'react';
import {
  Bookmark,
  Check,
  Database,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import { INITIAL_READING_PLANS } from '../data/demoScripture';
import { SUPABASE_SCHEMA_BLUEPRINT } from '../services/supabaseSchema';
import { UserStudyState } from '../services/repository';
import { ExperienceProfile, ThemeMode } from '../types/bible';
import { ExperienceSwitcher } from '../components/ExperienceSwitcher';

interface MyBibleViewProps {
  state: UserStudyState;
  adapterName: string;
  pendingSyncCount: number;
  onChangeProfile: (profile: ExperienceProfile) => void;
  onChangeTheme: (mode: ThemeMode) => void;
  onToggleParentalFlag: (key: 'safeStoryFilter' | 'aiCompanionEnabled' | 'requireGuardianForNotesExport') => void;
  onTogglePlanDay: (dayId: string) => void;
  onAddPrayer: (title: string, reflection: string) => void;
  onTogglePrayerAnswered: (id: string) => void;
  onDeletePrayer: (id: string) => void;
  onDeleteHighlight: (id: string) => void;
  onDeleteBookmark: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onJumpToPassage: (bookId: string, chapter: number) => void;
  onResetDemoData: () => void;
}

export function MyBibleView({
  state,
  adapterName,
  pendingSyncCount,
  onChangeProfile,
  onChangeTheme,
  onToggleParentalFlag,
  onTogglePlanDay,
  onAddPrayer,
  onTogglePrayerAnswered,
  onDeletePrayer,
  onDeleteHighlight,
  onDeleteBookmark,
  onDeleteNote,
  onJumpToPassage,
  onResetDemoData,
}: MyBibleViewProps) {
  const [prayerTitle, setPrayerTitle] = useState('');
  const [prayerBody, setPrayerBody] = useState('');
  const [showSchema, setShowSchema] = useState(false);

  const plan = INITIAL_READING_PLANS[0];

  function handleSubmitPrayer(e: FormEvent) {
    e.preventDefault();
    if (!prayerTitle.trim()) return;
    onAddPrayer(prayerTitle.trim(), prayerBody.trim());
    setPrayerTitle('');
    setPrayerBody('');
  }

  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2">
          <p className="text-xs text-sage font-medium">
            My Bible · Personal Sanctuary & Preferences · Saved via {adapterName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">
            Your reading notes, plans, and settings
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            onChangeTheme(state.preferences.themeMode === 'dark' ? 'light' : 'dark')
          }
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer whitespace-nowrap"
        >
          {state.preferences.themeMode === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              Dark Mode
            </>
          )}
        </button>
      </header>

      {/* Experience & Parental Control Preferences */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 rounded-2xl border border-line bg-surface p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-medium text-ink">
              Experience Profile
            </h2>
            <p className="text-xs text-ink-muted">
              Adapts storytelling copy, prompts, and AI Companion tone across the entire app.
            </p>
          </div>
          <ExperienceSwitcher
            value={state.preferences.experienceProfile}
            onChange={onChangeProfile}
          />
          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <Shield className="h-3.5 w-3.5 text-sage" />
              Parental Controls & Child Privacy
            </div>
            <p className="text-[11px] leading-relaxed text-ink-muted">
              These are local display preferences stored on this device. Account-enforced guardian permissions will require authenticated server roles in a future stage.
            </p>
            {(
              [
                {
                  key: 'safeStoryFilter',
                  label: 'Filter advanced themes in Children profile',
                },
                {
                  key: 'aiCompanionEnabled',
                  label: 'Show AI Study Companion panel on this device',
                },
                {
                  key: 'requireGuardianForNotesExport',
                  label: 'Flag guardian review for future notes export',
                },
              ] as const
            ).map((item) => {
              const checked = state.preferences.parentalControls[item.key];
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 text-xs text-ink-muted cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleParentalFlag(item.key)}
                    className="h-4 w-4 accent-lapis cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>

        {/* Starter Reading Plan */}
        <div className="lg:col-span-6 rounded-2xl border border-line bg-surface p-6 space-y-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium text-ink">
                {plan.title}
              </h2>
              <p className="text-xs text-ink-muted mt-1">{plan.description}</p>
            </div>
            <span className="text-xs font-mono tabular-nums text-sage shrink-0">
              {state.completedPlanDayIds.length}/{plan.days.length} done
            </span>
          </div>

          <ul className="divide-y divide-line">
            {plan.days.map((day) => {
              const done = state.completedPlanDayIds.includes(day.id);
              return (
                <li
                  key={day.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onTogglePlanDay(day.id)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                        done
                          ? 'bg-sage-fill border-sage-fill text-on-accent'
                          : 'border-line bg-canvas'
                      }`}
                    >
                      {done && <Check className="h-3 w-3" />}
                    </span>
                    <span className="text-sm text-ink">
                      Day {day.day}:{' '}
                      <span className={done ? 'line-through text-ink-muted' : ''}>
                        {day.reference}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToPassage(day.bookId, day.chapter)}
                    className="text-xs font-medium text-lapis hover:underline cursor-pointer"
                  >
                    Read
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Saved Annotations Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Highlights */}
        <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-line pb-2">
            <h3 className="font-display text-lg font-medium text-ink">Highlights</h3>
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              {state.highlights.length}
            </span>
          </div>
          {state.highlights.length === 0 ? (
            <p className="text-xs text-ink-muted">Tap any verse in Read to add a highlight.</p>
          ) : (
            <ul className="space-y-3">
              {state.highlights.map((hl) => (
                <li
                  key={hl.id}
                  className="flex items-center justify-between gap-2 text-xs border-b border-line pb-2 last:border-0"
                >
                  <div>
                    <div className="font-medium text-ink">{hl.reference}</div>
                    <div className="text-ink-muted capitalize">{hl.color} · {hl.label}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteHighlight(hl.id)}
                    aria-label={`Remove highlight ${hl.reference}`}
                    className="flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Bookmarks */}
        <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-line pb-2">
            <h3 className="font-display text-lg font-medium text-ink">Bookmarks</h3>
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              {state.bookmarks.length}
            </span>
          </div>
          {state.bookmarks.length === 0 ? (
            <p className="text-xs text-ink-muted">No bookmarks saved yet.</p>
          ) : (
            <ul className="space-y-3">
              {state.bookmarks.map((bm) => (
                <li
                  key={bm.id}
                  className="space-y-1 border-b border-line pb-2.5 last:border-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToPassage(bm.bookId, bm.chapter)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-lapis hover:underline cursor-pointer"
                    >
                      <Bookmark className="h-3 w-3" />
                      {bm.reference}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBookmark(bm.id)}
                      aria-label={`Remove bookmark ${bm.reference}`}
                      className="flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">{bm.excerpt}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Personal Notes */}
        <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-line pb-2">
            <h3 className="font-display text-lg font-medium text-ink">Study Notes</h3>
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              {state.notes.length}
            </span>
          </div>
          {state.notes.length === 0 ? (
            <p className="text-xs text-ink-muted">No verse notes saved yet.</p>
          ) : (
            <ul className="space-y-3">
              {state.notes.map((n) => (
                <li
                  key={n.id}
                  className="space-y-1 border-b border-line pb-2.5 last:border-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-ink">{n.reference}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      aria-label={`Delete note for ${n.reference}`}
                      className="flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">{n.content}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Prayer & Reflection Journal */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-6">
        <div className="border-b border-line pb-3">
          <h2 className="font-display text-2xl font-medium text-ink">
            Prayer & Reflection Journal
          </h2>
          <p className="text-xs text-ink-muted mt-1">
            Stored privately in local browser storage during this foundation stage.
          </p>
        </div>

        <form onSubmit={handleSubmitPrayer} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={prayerTitle}
            onChange={(e) => setPrayerTitle(e.target.value)}
            placeholder="Journal title or focus..."
            className="md:col-span-4 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
          />
          <input
            type="text"
            value={prayerBody}
            onChange={(e) => setPrayerBody(e.target.value)}
            placeholder="Short reflection or prayer..."
            className="md:col-span-6 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={!prayerTitle.trim()}
            className="md:col-span-2 rounded-lg bg-sage-fill px-4 py-2 text-xs font-semibold text-on-accent disabled:opacity-40 cursor-pointer"
          >
            Add entry
          </button>
        </form>

        <ul className="divide-y divide-line">
          {state.prayers.map((entry) => (
            <li
              key={entry.id}
              className="py-3.5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="text-sm font-medium text-ink flex items-center gap-2">
                  <span className={entry.answered ? 'line-through text-ink-muted' : ''}>
                    {entry.title}
                  </span>
                  {entry.answered && (
                    <span className="text-[11px] font-normal text-sage">Answered</span>
                  )}
                </div>
                {entry.reflection && (
                  <p className="text-xs text-ink-muted">{entry.reflection}</p>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => onTogglePrayerAnswered(entry.id)}
                  className="min-h-[44px] sm:min-h-[32px] px-2 text-lapis hover:underline cursor-pointer"
                >
                  {entry.answered ? 'Reopen' : 'Mark answered'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePrayer(entry.id)}
                  aria-label="Delete prayer entry"
                  className="flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Architecture Boundary Blueprint (honest developer view) */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-lapis" />
            <div>
              <h2 className="font-display text-lg font-medium text-ink">
                Data Architecture & Supabase Blueprint
              </h2>
              <p className="text-xs text-ink-muted">
                Supabase PostgreSQL is not connected yet. UI views call async per-entity repository methods.{' '}
                <span className="font-mono tabular-nums">
                  {state.readingProgress.length} chapter{state.readingProgress.length === 1 ? '' : 's'} visited · {pendingSyncCount} queued offline op{pendingSyncCount === 1 ? '' : 's'}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchema((v) => !v)}
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              {showSchema ? 'Hide blueprint' : 'Inspect schema'}
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset demo data
            </button>
          </div>
        </div>

        {showSchema && (
          <div className="overflow-x-auto border-t border-line pt-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="py-2 pr-4 font-medium">Table group</th>
                  <th className="py-2 pr-4 font-medium">Domain</th>
                  <th className="py-2 pr-4 font-medium">Purpose</th>
                  <th className="py-2 font-medium">Key columns</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SUPABASE_SCHEMA_BLUEPRINT.map((table) => (
                  <tr key={table.name}>
                    <td className="py-2.5 pr-4 font-mono text-ink whitespace-nowrap">
                      {table.name}
                    </td>
                    <td className="py-2.5 pr-4 text-ink-muted whitespace-nowrap">
                      {table.domain}
                    </td>
                    <td className="py-2.5 pr-4 text-ink-muted min-w-[240px]">
                      {table.purpose}
                    </td>
                    <td className="py-2.5 font-mono text-[11px] text-scholar min-w-[220px]">
                      {table.keyColumns}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
