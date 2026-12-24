import { useEffect, useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { INTERLINEAR_SAMPLES, TRANSLATION_COMPARISONS } from '../data/demoScripture';
import { AlignmentLink } from '../types/bible';
import { SafeImage } from '../components/SafeImage';

interface DeepStudyViewProps {
  initialBookId?: string;
  onOpenCompanion: (ref: string) => void;
}

type StudyTab = 'interlinear' | 'compare' | 'context';

export function DeepStudyView({
  initialBookId,
  onOpenCompanion,
}: DeepStudyViewProps) {
  const defaultUnitId =
    initialBookId === 'jhn' ? 'interlinear-jhn-1-1' : 'interlinear-gen-1-1';
  const [unitId, setUnitId] = useState(defaultUnitId);
  const [activeTab, setActiveTab] = useState<StudyTab>('interlinear');

  const unit = useMemo(
    () =>
      INTERLINEAR_SAMPLES.find((u) => u.id === unitId) ?? INTERLINEAR_SAMPLES[0],
    [unitId]
  );

  const [selectedWordId, setSelectedWordId] = useState<string>(
    unit.originalWords[0].id
  );

  useEffect(() => {
    const nextId =
      initialBookId === 'jhn' ? 'interlinear-jhn-1-1' : 'interlinear-gen-1-1';
    const nextUnit = INTERLINEAR_SAMPLES.find((u) => u.id === nextId);
    if (nextUnit) {
      setUnitId(nextId);
      setSelectedWordId(nextUnit.originalWords[0].id);
    }
  }, [initialBookId]);

  function switchUnit(nextId: string) {
    setUnitId(nextId);
    const nextUnit = INTERLINEAR_SAMPLES.find((u) => u.id === nextId);
    if (nextUnit) {
      setSelectedWordId(nextUnit.originalWords[0].id);
    }
  }

  const selectedWord =
    unit.originalWords.find((w) => w.id === selectedWordId) ??
    unit.originalWords[0];

  const activeAlignment: AlignmentLink | undefined = unit.alignments.find((a) =>
    a.originalWordIds.includes(selectedWord.id)
  );

  const alignedTokenSet = new Set(activeAlignment?.translationTokenIndices ?? []);
  const comparisons = TRANSLATION_COMPARISONS.filter(
    (c) => c.reference === unit.reference
  );

  const alignmentLabel =
    activeAlignment?.alignmentType === '1:many'
      ? 'One-to-many alignment'
      : activeAlignment?.alignmentType === 'many:1'
      ? 'Many-to-one alignment'
      : activeAlignment?.alignmentType === 'untranslated'
      ? 'Untranslated marker (1:0)'
      : 'One-to-one alignment';

  return (
    <div className="space-y-10">
      {/* Editorial Scholarly Header */}
      <section className="relative overflow-hidden rounded-2xl border border-line min-h-[210px] flex items-end">
        <SafeImage
          src="/src/assets/images/deep_study_manuscript_1798039240846.jpg"
          alt="Archival vellum parchment beside a brass magnifier, reed pen, and lapis inkwell"
          fallbackTitle="Original-Language Study"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-7 md:p-9 text-white">
          <p className="text-xs text-white/80 mb-2">
            Deep Study · Original Hebrew, Aramaic & Greek Architecture · Verified sample verses
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium">
            Word-aligned interlinear & lexical studio
          </h1>
        </div>
      </section>

      {/* Passage & Study Mode Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line pb-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
          {INTERLINEAR_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => switchUnit(sample.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                unit.id === sample.id
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {sample.reference} ({sample.language === 'hebrew' ? 'Hebrew' : 'Greek'})
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
          {(
            [
              { id: 'interlinear', label: 'Interlinear' },
              { id: 'compare', label: 'Compare' },
              { id: 'context', label: 'Manuscript Notes' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'interlinear' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Non-1:1 Aligned Verse Canvas */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                <span>{unit.translationAbbreviation} English translation</span>
                <span>{alignmentLabel}</span>
              </div>
              <div className="flex flex-wrap gap-x-2 gap-y-2 text-2xl font-display leading-snug text-ink">
                {unit.translationTokens.map((tok) => {
                  const isHighlighted = alignedTokenSet.has(tok.tokenIndex);
                  return (
                    <span
                      key={tok.tokenIndex}
                      className={`px-1.5 py-0.5 rounded transition-colors ${
                        isHighlighted
                          ? 'bg-scholar/15 text-scholar dark:bg-scholar/25 dark:text-indigo-200 underline decoration-scholar/60 underline-offset-4'
                          : ''
                      }`}
                    >
                      {tok.text}
                    </span>
                  );
                })}
              </div>
              {activeAlignment?.alignmentType === 'untranslated' && (
                <p className="text-xs text-amber-gold">
                  This original-language token has no standalone English word (1:0 alignment).
                </p>
              )}
              {activeAlignment?.note && (
                <p className="text-xs text-ink-muted border-t border-line pt-3">
                  Alignment note: {activeAlignment.note}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                <span>{unit.sourceManuscript}</span>
                <span>
                  {unit.language === 'hebrew' ? 'Reads right-to-left' : 'Reads left-to-right'}
                </span>
              </div>

              <div
                dir={unit.language === 'hebrew' ? 'rtl' : 'ltr'}
                className="flex flex-wrap gap-3"
              >
                {unit.originalWords.map((word) => {
                  const active = word.id === selectedWord.id;
                  const link = unit.alignments.find((a) =>
                    a.originalWordIds.includes(word.id)
                  );
                  return (
                    <button
                      key={word.id}
                      type="button"
                      onClick={() => setSelectedWordId(word.id)}
                      className={`text-center rounded-xl border px-4 py-3 min-w-[108px] cursor-pointer transition-colors ${
                        active
                          ? 'border-scholar bg-scholar/10 text-ink'
                          : 'border-line bg-canvas hover:bg-surface-muted text-ink'
                      }`}
                    >
                      <div
                        className={`text-2xl leading-relaxed ${
                          word.language === 'hebrew' ? 'script-hebrew' : 'script-greek'
                        }`}
                      >
                        {word.scriptText}
                      </div>
                      <div dir="ltr" className="text-[11px] font-medium text-ink-muted mt-1">
                        {word.transliteration}
                      </div>
                      <div dir="ltr" className="text-[11px] text-ink mt-0.5 max-w-[168px] mx-auto leading-snug">
                        {word.gloss}
                      </div>
                      <div
                        dir="ltr"
                        className="text-[10px] font-mono tabular-nums text-scholar mt-1"
                      >
                        {word.strongsNumber} · {link?.alignmentType ?? '1:1'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 cols: Lexical & Grammar Inspector */}
          <aside className="lg:col-span-5 rounded-2xl border border-line bg-surface p-6 space-y-5">
            <div className="border-b border-line pb-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span className="capitalize">{selectedWord.language} lexical entry</span>
                <span className="font-mono text-scholar">{selectedWord.strongsNumber}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  className={`text-4xl text-ink ${
                    selectedWord.language === 'hebrew' ? 'script-hebrew' : 'script-greek'
                  }`}
                >
                  {selectedWord.scriptText}
                </h2>
                <span className="text-sm font-medium text-ink-muted">
                  {selectedWord.transliteration}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Pronunciation: <span className="text-ink font-medium">{selectedWord.pronunciation}</span>
              </p>
            </div>

            <dl className="divide-y divide-line text-sm">
              <div className="py-3 grid grid-cols-3 gap-2">
                <dt className="text-xs text-ink-muted">English gloss</dt>
                <dd className="col-span-2 font-medium text-ink">{selectedWord.gloss}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-2">
                <dt className="text-xs text-ink-muted">Lemma</dt>
                <dd
                  className={`col-span-2 text-lg text-ink ${
                    selectedWord.language === 'hebrew' ? 'script-hebrew' : 'script-greek'
                  }`}
                >
                  {selectedWord.lemma}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-2">
                <dt className="text-xs text-ink-muted">Morphology</dt>
                <dd className="col-span-2">
                  <div className="font-mono text-xs text-scholar">{selectedWord.morphologyCode}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{selectedWord.partOfSpeech}</div>
                </dd>
              </div>
              <div className="py-3 space-y-1">
                <dt className="text-xs text-ink-muted">Lexical definition</dt>
                <dd className="text-sm leading-relaxed text-ink">{selectedWord.lexicalDefinition}</dd>
              </div>
              <div className="py-3 space-y-1">
                <dt className="text-xs text-ink-muted">Grammar note</dt>
                <dd className="text-xs leading-relaxed text-ink-muted">{selectedWord.grammarNote}</dd>
              </div>
              {selectedWord.rootNote && (
                <div className="py-3 space-y-1">
                  <dt className="text-xs text-ink-muted">Root connection</dt>
                  <dd className="text-xs leading-relaxed text-ink-muted">{selectedWord.rootNote}</dd>
                </div>
              )}
            </dl>

            <button
              type="button"
              onClick={() =>
                onOpenCompanion(`${unit.reference} (${selectedWord.transliteration}, ${selectedWord.strongsNumber})`)
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-scholar-fill px-4 py-2.5 text-xs font-medium text-on-accent hover:opacity-90 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Discuss this word with AI Companion
            </button>
          </aside>
        </section>
      )}

      {activeTab === 'compare' && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-line pb-3">
            <h2 className="font-display text-2xl font-medium text-ink">
              Public-Domain Translation Comparison — {unit.reference}
            </h2>
            <span className="text-xs text-ink-muted">Licensed translations pending API integration</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {comparisons.map((row) => (
              <article
                key={row.translationAbbreviation}
                className="rounded-xl border border-line bg-surface p-6 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="font-semibold text-ink">
                    {row.translationAbbreviation} ({row.year})
                  </span>
                  <span>Public domain</span>
                </div>
                <p className="font-display text-xl leading-relaxed text-ink">
                  “{row.text}”
                </p>
                <p className="text-xs leading-relaxed text-ink-muted border-t border-line pt-3">
                  {row.translationNote}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'context' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="rounded-xl border border-line bg-surface p-6 space-y-4">
            <h2 className="font-display text-2xl font-medium text-ink">
              Manuscript & Textual Notes
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-ink-muted list-disc pl-5">
              {unit.manuscriptNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className="text-xs text-ink-muted border-t border-line pt-3">
              Full critical apparatus, Aramaic sections (Ezra / Daniel), and variant sigla are modeled in the database blueprint awaiting licensed scholarly corpus import.
            </p>
          </article>

          <article className="rounded-xl border border-line bg-surface p-6 space-y-4">
            <h2 className="font-display text-2xl font-medium text-ink">
              Historical & Cultural Context
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {unit.culturalContext}
            </p>
            <button
              type="button"
              onClick={() => onOpenCompanion(unit.reference)}
              className="text-xs font-medium text-scholar hover:underline cursor-pointer"
            >
              Ask for deeper background via AI Companion
            </button>
          </article>
        </section>
      )}
    </div>
  );
}
