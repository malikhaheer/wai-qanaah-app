import React, { useState } from 'react';
import { Cloud, FolderOpen, HardDriveDownload, RefreshCw } from 'lucide-react';
import { AppLanguage } from '../types/journal';
import { isFolderPickerSupported, pickAutoBackupFolder } from './autoBackup';
import { BackupFrequency, TrialPackSettings } from './packConfig';
import { getTrialPackTranslations } from './trialPackTranslations';

interface AutoBackupPanelProps {
  language: AppLanguage;
  packSettings: TrialPackSettings;
  onUpdatePackSettings: (updater: (prev: TrialPackSettings) => TrialPackSettings) => void;
  onRunAutoBackupNow: () => Promise<'saved' | 'cancelled'>;
}

export const AutoBackupPanel: React.FC<AutoBackupPanelProps> = ({
  language,
  packSettings,
  onUpdatePackSettings,
  onRunAutoBackupNow,
}) => {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const tp = getTrialPackTranslations(language);
  const folderSupported = isFolderPickerSupported();

  const handleChooseFolder = async () => {
    const folderName = await pickAutoBackupFolder();
    if (folderName) {
      onUpdatePackSettings((prev) => ({
        ...prev,
        backupFolderName: folderName,
      }));
    }
  };

  const handleRunNow = async () => {
    setBusy(true);
    setNotice('');
    try {
      const res = await onRunAutoBackupNow();
      if (res === 'saved') {
        setNotice(tp.backup.savedOk);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="space-y-4 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-5 dark:border-white/10 dark:bg-[#171D1A]">
        <div>
          <h3 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {tp.backup.heading}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {tp.backup.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              { id: 'off', label: tp.backup.freqOff },
              { id: 'daily', label: tp.backup.freqDaily },
              { id: 'weekly', label: tp.backup.freqWeekly },
            ] as Array<{ id: BackupFrequency; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                onUpdatePackSettings((prev) => ({ ...prev, backupFrequency: opt.id }))
              }
              className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors ${
                packSettings.backupFrequency === opt.id
                  ? 'border-[#1F6A52] bg-[#1F6A52] text-white dark:border-[#7FD1B2] dark:bg-[#7FD1B2] dark:text-[#111614]'
                  : 'border-[#1C2420]/12 text-[#4F5A54] dark:border-white/12 dark:text-[#AAB5AE]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {folderSupported ? (
            <button
              type="button"
              onClick={() => void handleChooseFolder()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#1C2420]/15 px-4 text-xs font-semibold text-[#1C2420] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4]"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              <span>
                {packSettings.backupFolderName
                  ? tp.backup.changeFolderBtn
                  : tp.backup.chooseFolderBtn}
              </span>
            </button>
          ) : (
            <p className="text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.backup.folderUnsupported}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRunNow()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1F6A52] px-4 text-xs font-semibold text-white hover:bg-[#185642] disabled:opacity-60 dark:bg-[#C6B08E] dark:text-[#161C19]"
          >
            {busy ? (
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <HardDriveDownload className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{tp.backup.runNowBtn}</span>
          </button>
        </div>

        <div className="space-y-1 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
          {packSettings.backupFolderName && (
            <p>
              {tp.backup.folderConnected}{' '}
              <strong className="text-[#1C2420] dark:text-[#F2F0E9]">
                {packSettings.backupFolderName}
              </strong>
            </p>
          )}
          <p>
            {tp.backup.lastBackupLabel}{' '}
            <strong className="text-[#1C2420] dark:text-[#F2F0E9]">
              {packSettings.lastAutoBackupAt
                ? new Date(packSettings.lastAutoBackupAt).toLocaleString()
                : tp.backup.neverBackedUp}
            </strong>
          </p>
        </div>

        {notice && (
          <p role="status" className="text-xs font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
            {notice}
          </p>
        )}
      </section>

      <section className="rounded-3xl border border-[#2D5D88]/22 bg-[#2D5D88]/[0.06] p-5 dark:border-[#8DC0EC]/25 dark:bg-[#8DC0EC]/[0.08]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <Cloud className="h-4 w-4 text-[#2D5D88] dark:text-[#8DC0EC]" aria-hidden="true" />
            <h4 className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {tp.backup.driveHeading}
            </h4>
          </div>
          <span className="rounded-full bg-[#2D5D88]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#2D5D88] dark:bg-[#8DC0EC]/18 dark:text-[#8DC0EC]">
            {tp.backup.driveBadge}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
          {tp.backup.driveDesc}
        </p>
      </section>
    </div>
  );
};
