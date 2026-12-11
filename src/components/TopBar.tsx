import React from 'react';
import { Menu, PenLine } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { AppLanguage } from '../types/journal';

export type AppTab = 'today' | 'journal' | 'schedule' | 'settings';

interface TopBarProps {
  language: AppLanguage;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenComposer: () => void;
  onOpenMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  language,
  activeTab,
  onSelectTab,
  onOpenComposer,
  onOpenMenu,
}) => {
  const t = getTranslations(language);

  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'today', label: t.nav.today },
    { id: 'journal', label: t.nav.journal },
    { id: 'schedule', label: t.nav.schedule },
    { id: 'settings', label: t.nav.settings },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#1C2420]/10 bg-[#F7F6F2]/95 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-md dark:border-white/10 dark:bg-[#111614]/95">
      <div className="mx-auto flex h-[56px] max-w-6xl items-center justify-between gap-4 px-3 sm:gap-8 sm:px-6 md:h-16">
        {/* Zone 1: Three-bar Menu Button + Single-line Brand Wordmark */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t.nav.openMenu}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:text-[#F2F0E9] dark:hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4A3E]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4A3E] rounded-lg pe-1"
          >
            <img
              src="/pwa-192x192.png"
              alt="Wa'i & Qana'ah icon"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-lg object-cover shadow-xs"
            />
            <span className="font-display text-xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F2F0E9] whitespace-nowrap">
              {t.appName}
            </span>
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4A3E] rounded-sm ${
                  isActive
                    ? 'text-[#1C2420] dark:text-[#F2F0E9]'
                    : 'text-[#5A655F] hover:text-[#1C2420] dark:text-[#9CA7A1] dark:hover:text-[#F2F0E9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#2E4A3E] dark:bg-[#B8CBB9]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#2E4A3E] px-4 py-2 text-sm font-medium text-[#F7F6F2] transition-colors duration-150 hover:bg-[#233930] active:scale-[0.99] dark:bg-[#C6B08E] dark:text-[#161C19] dark:hover:bg-[#D5C2A3] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4A3E] focus-visible:ring-offset-2 dark:focus-visible:ring-[#C6B08E]"
          >
            <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.actions.newEntry}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
