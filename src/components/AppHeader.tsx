import { BookOpen, Compass, Home, Layers, Sun, User } from 'lucide-react';
import { AppSection } from '../types/bible';

interface AppHeaderProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
}

const DESKTOP_NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'read', label: 'Read' },
  { id: 'discover', label: 'Discover' },
  { id: 'study', label: 'Deep Study' },
];

const MOBILE_NAV_ITEMS: {
  id: AppSection;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'read', label: 'Read', icon: BookOpen },
  { id: 'discover', label: 'Discover', icon: Sun },
  { id: 'study', label: 'Study', icon: Layers },
  { id: 'my-bible', label: 'My Bible', icon: User },
];

export function AppHeader({ activeSection, onSelectSection }: AppHeaderProps) {
  return (
    <>
      {/* Strict 3-zone Desktop / Mobile Top Bar */}
      <header className="sticky top-0 z-40 h-14 md:h-16 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-5 md:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="font-display text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded min-h-[44px] flex items-center"
          >
            Selah
          </button>

          {/* Zone 2: 5 concise single-line primary nav links with bottom-aligned active bar */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex h-full items-stretch gap-7"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative flex items-center text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-6px] ${
                    isActive
                      ? 'text-ink'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-lapis"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (My Bible) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('my-bible')}
              className={`min-h-[44px] md:min-h-[38px] px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                activeSection === 'my-bible'
                  ? 'bg-lapis-fill text-on-accent'
                  : 'bg-ink text-canvas hover:opacity-90'
              }`}
            >
              My Bible
            </button>
          </div>
        </div>
      </header>

      {/* Compact Mobile Bottom Navigation (60px height — under 15% cap, >=44px tap targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 h-[60px] border-t border-line bg-surface/95 backdrop-blur-md"
      >
        <div className="grid h-full grid-cols-6 px-0.5">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-0.5 text-[10px] sm:text-[11px] font-medium tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
                  isActive ? 'text-lapis' : 'text-ink-muted'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="whitespace-nowrap leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
