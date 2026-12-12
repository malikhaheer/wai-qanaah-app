import React from 'react';
import { BookOpen, Clock, Compass, Settings, Sparkles } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { AppLanguage } from '../types/journal';
import { AppTab } from './TopBar';

interface BottomNavProps {
  language: AppLanguage;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  language,
  activeTab,
  onSelectTab,
}) => {
  const t = getTranslations(language);

  const mobileTabs: Array<{
    id: AppTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'today', label: t.nav.today, Icon: Compass },
    { id: 'worship', label: t.nav.worship, Icon: Sparkles },
    { id: 'journal', label: t.nav.journal, Icon: BookOpen },
    {
      id: 'schedule',
      label: language === 'ur' ? 'شیڈول' : 'Schedule',
      Icon: Clock,
    },
    { id: 'settings', label: t.nav.settings, Icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#1C2420]/10 bg-[#F7F6F2]/95 backdrop-blur-md pb-safe md:hidden dark:border-white/10 dark:bg-[#111614]/95"
    >
      <div className="grid h-[58px] grid-cols-5 items-center">
        {mobileTabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F6A52] ${
                isActive
                  ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
                  : 'text-[#66726B] dark:text-[#8E9B94]'
              }`}
            >
              <Icon className="h-[20px] w-[20px]" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
