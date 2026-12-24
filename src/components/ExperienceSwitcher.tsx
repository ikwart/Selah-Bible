import { ExperienceProfile } from '../types/bible';

interface ExperienceSwitcherProps {
  value: ExperienceProfile;
  onChange: (profile: ExperienceProfile) => void;
  compact?: boolean;
}

const PROFILES: {
  id: ExperienceProfile;
  label: string;
  description: string;
}[] = [
  {
    id: 'children',
    label: 'Children',
    description: 'Simple stories, warm curiosity, safe filter',
  },
  {
    id: 'teenagers',
    label: 'Teenagers',
    description: 'Honest questions, themes, active discovery',
  },
  {
    id: 'adults',
    label: 'Adults',
    description: 'Historical depth, reading & interlinear study',
  },
];

export function ExperienceSwitcher({
  value,
  onChange,
  compact = false,
}: ExperienceSwitcherProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1 border border-line">
      {PROFILES.map((profile) => {
        const active = value === profile.id;
        return (
          <button
            key={profile.id}
            type="button"
            onClick={() => onChange(profile.id)}
            aria-pressed={active}
            title={profile.description}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              active
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            } ${compact ? 'px-2.5' : 'px-3.5'}`}
          >
            {profile.label}
          </button>
        );
      })}
    </div>
  );
}
