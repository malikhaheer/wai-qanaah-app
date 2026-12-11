import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, FileAudio, Volume2, VolumeX } from 'lucide-react';
import { BUILTIN_AMBIENT_OPTIONS } from '../audio/ambientAudioEngine';
import { getTranslations } from '../i18n/translations';
import { AmbientSoundType, AppLanguage } from '../types/journal';

interface AmbientSoundControlProps {
  language: AppLanguage;
  isPlaying: boolean;
  sound: AmbientSoundType;
  volume: number;
  customTrackName?: string;
  onTogglePlay: () => void;
  onSelectSound: (sound: AmbientSoundType) => void;
  onSelectCustomFile: (file: File) => Promise<boolean>;
  onChangeVolume: (volume: number) => void;
  compact?: boolean;
  align?: 'left' | 'right' | 'auto';
}

export const AmbientSoundControl: React.FC<AmbientSoundControlProps> = ({
  language,
  isPlaying,
  sound,
  volume,
  customTrackName,
  onTogglePlay,
  onSelectSound,
  onSelectCustomFile,
  onChangeVolume,
  compact = false,
  align = 'right',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [fileError, setFileError] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = getTranslations(language);
  const isUrdu = language === 'ur';

  const activeBuiltin = BUILTIN_AMBIENT_OPTIONS.find((opt) => opt.id === sound);
  const activeLabel =
    sound === 'custom'
      ? customTrackName || t.ambient.customLabel
      : isUrdu
        ? activeBuiltin?.labelUr ?? t.ambient.ambientSound
        : activeBuiltin?.labelEn ?? t.ambient.ambientSound;

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFileError('');
    const ok = await onSelectCustomFile(file);
    if (!ok) {
      setFileError(t.ambient.errorInvalidAudio);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Split single-line button: left toggles play/pause, right chevron opens soundscapes + local file picker */}
      <div
        className={`inline-flex items-center rounded-xl border transition-colors ${
          isPlaying
            ? 'border-[#2E4A3E]/40 bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E]/40 dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
            : 'border-[#1C2420]/12 bg-transparent text-[#35403A] dark:border-white/12 dark:text-[#CBD3CE]'
        }`}
      >
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
          aria-label={`${isPlaying ? t.ambient.pause : t.ambient.play} ${activeLabel}`}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-s-xl px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[#1C2420]/5 dark:hover:bg-white/5 whitespace-nowrap max-w-[180px]"
        >
          {isPlaying ? (
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#2E4A3E] dark:text-[#D5BE9C]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">
            {compact
              ? isPlaying
                ? activeLabel
                : t.ambient.quietAudio
              : isPlaying
                ? `${activeLabel} · ${t.ambient.onSuffix}`
                : t.ambient.ambientSound}
          </span>
        </button>

        <span
          aria-hidden="true"
          className="h-5 w-px bg-[#1C2420]/10 dark:bg-white/10"
        />

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={t.ambient.panelTitle}
          className="flex min-h-[42px] min-w-[38px] items-center justify-center rounded-e-xl px-2 text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#9CA7A1] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              menuOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Soundscape + Local Audio Picker Popover */}
      {menuOpen && (
        <div
          role="dialog"
          aria-label={t.ambient.panelTitle}
          className={`absolute top-full z-50 mt-2 max-h-[75vh] w-80 overflow-y-auto rounded-2xl border border-[#1C2420]/12 bg-[#FCFBF8] p-4 shadow-xl dark:border-white/12 dark:bg-[#1A211D] ${
            align === 'right'
              ? 'end-0'
              : align === 'auto'
                ? 'start-0 sm:start-auto sm:end-0'
                : 'start-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.ambient.panelTitle}
            </span>
            <button
              type="button"
              onClick={onTogglePlay}
              className="text-xs font-medium text-[#2E4A3E] hover:underline underline-offset-4 dark:text-[#D5BE9C]"
            >
              {isPlaying ? t.ambient.pause : t.ambient.play}
            </button>
          </div>

          <div className="mt-2.5 space-y-1">
            {BUILTIN_AMBIENT_OPTIONS.map((opt) => {
              const selected = opt.id === sound;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectSound(opt.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-start transition-colors ${
                    selected
                      ? 'bg-[#2E4A3E]/10 text-[#1C2420] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                      : 'text-[#4F5A54] hover:bg-[#1C2420]/[0.04] dark:text-[#AAB5AE] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">
                      {isUrdu ? opt.labelUr : opt.labelEn}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#647069] dark:text-[#95A29B]">
                      {isUrdu ? opt.descUr : opt.descEn}
                    </p>
                  </div>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="shrink-0 font-arabic text-xs text-[#2E4A3E] dark:text-[#D5BE9C]"
                  >
                    {opt.arabicLabel}
                  </span>
                </button>
              );
            })}

            {/* Custom Local Audio File from Phone Storage */}
            <div className="mt-2 border-t border-[#1C2420]/10 pt-2 dark:border-white/10">
              {customTrackName && (
                <button
                  type="button"
                  onClick={() => onSelectSound('custom')}
                  className={`mb-1.5 flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start transition-colors ${
                    sound === 'custom'
                      ? 'bg-[#2E4A3E]/10 text-[#1C2420] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                      : 'text-[#4F5A54] hover:bg-[#1C2420]/[0.04] dark:text-[#AAB5AE] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{customTrackName}</p>
                    <p className="text-[11px] text-[#647069] dark:text-[#95A29B]">
                      {t.ambient.customLabel}
                    </p>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[40px] w-full items-center gap-2 rounded-xl border border-dashed border-[#1C2420]/20 px-3 py-2 text-xs font-medium text-[#2E4A3E] transition-colors hover:bg-[#2E4A3E]/[0.05] dark:border-white/20 dark:text-[#D5BE9C] dark:hover:bg-white/[0.04]"
              >
                <FileAudio className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {customTrackName ? t.ambient.replaceFile : t.ambient.chooseFromPhone}
                </span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
                onChange={handleFileChange}
                className="hidden"
              />

              {fileError && (
                <p role="alert" className="mt-1 text-[11px] text-[#9A342B] dark:text-[#E89B93]">
                  {fileError}
                </p>
              )}
            </div>
          </div>

          <div className="mt-3 border-t border-[#1C2420]/10 pt-3 dark:border-white/10">
            <div className="flex items-center justify-between text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
              <label htmlFor="ambient-volume-slider">{t.ambient.softness}</label>
              <span className="tabular-nums">{Math.round(volume * 100)}%</span>
            </div>
            <input
              id="ambient-volume-slider"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              className="mt-1.5 w-full cursor-pointer accent-[#2E4A3E] dark:accent-[#C6B08E]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
