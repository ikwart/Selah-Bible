import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { QUIZ_QUESTIONS, STORY_MODULES } from '../data/exploreData';
import { ExperienceProfile } from '../types/bible';
import { SafeImage } from '../components/SafeImage';

interface DiscoverViewProps {
  experienceProfile: ExperienceProfile;
  safeStoryFilter: boolean;
  onJumpToPassage: (bookId: string, chapter: number) => void;
}

export function DiscoverView({
  experienceProfile,
  safeStoryFilter,
  onJumpToPassage,
}: DiscoverViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const activeStories = useMemo(
    () =>
      STORY_MODULES.filter((s) =>
        experienceProfile === 'children' && safeStoryFilter ? !s.isAdvancedTheme : true
      ),
    [experienceProfile, safeStoryFilter]
  );

  const activeQuestions = useMemo(
    () =>
      QUIZ_QUESTIONS.filter((q) => {
        const matchesAudience = q.audience.includes(experienceProfile);
        const matchesSafe =
          experienceProfile === 'children' && safeStoryFilter
            ? !q.requiresOriginalLanguage
            : true;
        return matchesAudience && matchesSafe;
      }),
    [experienceProfile, safeStoryFilter]
  );

  useEffect(() => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setQuizFinished(false);
  }, [experienceProfile, safeStoryFilter]);

  const currentQuestion = activeQuestions[questionIndex] ?? activeQuestions[0];

  function handleSelectOption(idx: number) {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  }

  function handleNext() {
    if (questionIndex + 1 < activeQuestions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  }

  function handleReset() {
    setQuestionIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setQuizFinished(false);
  }

  return (
    <div className="space-y-14">
      {/* Header */}
      <header className="space-y-3 border-b border-line pb-6">
        <p className="text-xs text-amber-gold font-medium">
          Discover · Biblical Storytelling & Interactive Learning · Mode: {experienceProfile}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">
          Stories illustrated for every generation
        </h1>
        <p className="text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed">
          Switch between Children, Teenagers, and Adults on Home or in My Bible to watch explanations and reflection prompts adapt without changing the underlying biblical text.
        </p>
      </header>

      {/* Illustrated Story Modules */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {activeStories.map((story) => (
          <article
            key={story.id}
            className="flex flex-col rounded-2xl border border-line bg-surface overflow-hidden"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
              <SafeImage
                src={story.imagePath}
                alt={story.imageAlt}
                fallbackTitle={story.title}
                className={`h-full w-full object-cover ${
                  story.zoomEdgeFix ? 'scale-[1.16]' : ''
                }`}
              />
            </div>

            <div className="flex-1 p-6 md:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="text-xs text-ink-muted flex flex-wrap items-center gap-2">
                  <span>{story.theme}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{story.reference}</span>
                </div>
                <h2 className="font-display text-2xl font-medium text-ink">
                  {story.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {story.summary[experienceProfile]}
                </p>
                <div className="pt-3 border-t border-line space-y-1">
                  <p className="text-[11px] font-medium text-botanical">
                    Reflection prompt
                  </p>
                  <p className="text-sm italic font-display text-ink">
                    {story.reflectionPrompt[experienceProfile]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onJumpToPassage(story.bookId, story.chapter)}
                className="inline-flex items-center gap-2 self-start text-xs font-semibold text-lapis hover:underline cursor-pointer"
              >
                Read the full passage ({story.reference})
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </section>

      {/* Working Interactive Learning Check */}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-ink">
              Interactive Knowledge Check
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              3 sample questions grounded in the public-domain passages included in this foundation
            </p>
          </div>
          {!quizFinished && activeQuestions.length > 0 && (
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              Question {questionIndex + 1} of {activeQuestions.length}
            </span>
          )}
        </div>

        {quizFinished ? (
          <div className="py-4 space-y-4">
            <div className="flex items-center gap-3 text-botanical">
              <CheckCircle2 className="h-6 w-6" />
              <h3 className="font-display text-2xl font-medium text-ink">
                Completed: {correctCount} of {activeQuestions.length} correct
              </h3>
            </div>
            <p className="text-sm text-ink-muted max-w-xl leading-relaxed">
              Full multi-level quiz decks, daily challenges, and learning progress tracking are designed into the planned Supabase schema ready for the next stage.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart sample check
            </button>
          </div>
        ) : (
          <div className="space-y-5 max-w-2xl">
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-ink-muted">
                {currentQuestion.reference}
              </span>
              <h3 className="font-display text-xl font-medium text-ink leading-snug">
                {currentQuestion.question}
              </h3>
            </div>

            <div className="space-y-2.5">
              {currentQuestion.options.map((option, idx) => {
                const isChosen = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                let stateClass = 'border-line bg-canvas hover:bg-surface-muted text-ink';
                if (selectedOption !== null) {
                  if (isCorrect) {
                    stateClass =
                      'border-botanical bg-botanical/10 text-ink';
                  } else if (isChosen && !isCorrect) {
                    stateClass =
                      'border-amber-gold bg-amber-gold/10 text-ink';
                  } else {
                    stateClass = 'border-line bg-canvas opacity-60 text-ink-muted';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={selectedOption !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-colors cursor-pointer disabled:cursor-default ${stateClass}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="rounded-xl border border-line bg-surface-muted p-4 space-y-3">
                <p className="text-xs font-semibold text-ink">
                  {selectedOption === currentQuestion.correctIndex
                    ? 'Correct'
                    : 'Worth noting'}
                </p>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {currentQuestion.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-lg bg-lapis-fill px-4 py-2 text-xs font-medium text-on-accent cursor-pointer"
                >
                  {questionIndex + 1 < activeQuestions.length ? 'Next question' : 'View summary'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
