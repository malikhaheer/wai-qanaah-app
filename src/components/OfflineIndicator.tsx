import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getTranslations } from '../i18n/translations';
import { AppLanguage } from '../types/journal';

interface OfflineIndicatorProps {
  language: AppLanguage;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language }) => {
  const isOnline = useOnlineStatus();
  const t = getTranslations(language);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[70px] left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-[#735147]/30 bg-[#FCFBF8] px-4 py-2.5 text-xs font-medium text-[#5A3E35] shadow-md md:bottom-5 md:left-5 md:right-auto dark:border-[#D8B4A6]/25 dark:bg-[#1E2521] dark:text-[#E5C9BE]"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{t.offlineBanner}</span>
    </div>
  );
};
