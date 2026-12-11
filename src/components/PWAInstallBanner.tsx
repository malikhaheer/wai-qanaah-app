import React, { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getTranslations } from '../i18n/translations';
import { AppLanguage } from '../types/journal';

interface PWAInstallBannerProps {
  language: AppLanguage;
  onOpenSettingsTab: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  language,
  onOpenSettingsTab,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const t = getTranslations(language);

  if (isInstalled || dismissed || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] px-4 py-3 dark:border-white/10 dark:bg-[#171D1A]">
      <div className="flex items-center gap-3">
        <img
          src="/pwa-192x192.png"
          alt="Wa'i icon"
          referrerPolicy="no-referrer"
          className="h-9 w-9 rounded-xl object-cover"
        />
        <div className="text-xs">
          <p className="font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {t.settings.installAppTitle}
          </p>
          <p className="text-[#5E6A63] dark:text-[#9CA7A1]">
            {t.settings.installAppDesc}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (isInstallable) {
              void install();
            } else {
              onOpenSettingsTab();
            }
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2E4A3E] px-3.5 py-2 text-xs font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19]"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.settings.installAppButton}</span>
        </button>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t.actions.close}
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#647069] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
