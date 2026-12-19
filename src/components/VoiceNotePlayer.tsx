import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Mic, Pause, Pencil, Play, Trash2 } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { formatVoiceDuration, loadVoiceNoteBlob } from '../storage/voiceNoteStorage';
import { getTrialPackTranslations } from '../trialPack/trialPackTranslations';
import { AppLanguage, VoiceNoteMeta } from '../types/journal';

interface VoiceNotePlayerProps {
  language: AppLanguage;
  voiceNotes: VoiceNoteMeta[];
  compact?: boolean;
  onDeleteNote?: (noteId: string) => void;
  // Trial Pack optional upgrades
  enableTrialUpgrades?: boolean;
  isLocked?: boolean;
  onRenameNote?: (noteId: string, newLabel: string) => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

export const VoiceNotePlayer: React.FC<VoiceNotePlayerProps> = ({
  language,
  voiceNotes,
  compact = false,
  onDeleteNote,
  enableTrialUpgrades = false,
  isLocked = false,
  onRenameNote,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [missingId, setMissingId] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeUrlRef = useRef<string | null>(null);
  const t = getTranslations(language);
  const tp = getTrialPackTranslations(language);

  const stopActiveAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
    setPlayingId(null);
    setCurrentTime(0);
  };

  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, []);

  useEffect(() => {
    if (playingId && !voiceNotes.some((v) => v.id === playingId)) {
      stopActiveAudio();
    }
  }, [voiceNotes, playingId]);

  if (!voiceNotes || voiceNotes.length === 0) {
    return null;
  }

  const handleTogglePlay = async (note: VoiceNoteMeta) => {
    setMissingId(null);
    if (playingId === note.id && audioRef.current) {
      audioRef.current.pause();
      stopActiveAudio();
      return;
    }

    stopActiveAudio();

    const blob = await loadVoiceNoteBlob(note.id);
    if (!blob) {
      setMissingId(note.id);
      return;
    }

    const url = URL.createObjectURL(blob);
    activeUrlRef.current = url;
    const audio = new Audio(url);
    audio.playbackRate = enableTrialUpgrades ? playbackRate : 1;
    audioRef.current = audio;

    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDurations((prev) => ({ ...prev, [note.id]: audio.duration }));
      }
    };
    audio.onended = () => {
      stopActiveAudio();
    };
    audio.onerror = () => {
      stopActiveAudio();
      setMissingId(note.id);
    };

    try {
      setPlayingId(note.id);
      await audio.play();
    } catch {
      stopActiveAudio();
      setMissingId(note.id);
    }
  };

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate as (typeof SPEED_OPTIONS)[number]);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  if (enableTrialUpgrades && isLocked) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#5A4E82]/25 bg-[#5A4E82]/[0.07] px-3.5 py-3 text-xs text-[#4F456F] dark:border-[#BEB0E8]/25 dark:bg-[#BEB0E8]/[0.1] dark:text-[#D5CBEF]">
        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{tp.biometric.voiceLockedMessage}</span>
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      {voiceNotes.map((note, idx) => {
        const isPlaying = playingId === note.id;
        const totalDur = durations[note.id] ?? note.durationSec ?? 0;
        const progressPct =
          isPlaying && totalDur > 0
            ? Math.min(100, Math.max(2, (currentTime / totalDur) * 100))
            : 0;

        return (
          <div
            key={note.id}
            className={`flex items-center gap-3 rounded-2xl border border-[#1C2420]/10 bg-[#F4F7F3]/80 transition-colors dark:border-white/10 dark:bg-[#111614]/80 ${
              compact ? 'px-3 py-2' : 'px-3.5 py-2.5'
            }`}
          >
            <button
              type="button"
              onClick={() => void handleTogglePlay(note)}
              aria-label={isPlaying ? t.voice.pauseNote : t.voice.playNote}
              className={`flex shrink-0 items-center justify-center rounded-xl transition-colors ${
                compact ? 'h-9 w-9' : 'h-10 w-10'
              } ${
                isPlaying
                  ? 'bg-[#1F6A52] text-[#F7F6F2] dark:bg-[#7FD1B2] dark:text-[#111614]'
                  : 'bg-[#1F6A52]/12 text-[#1F6A52] hover:bg-[#1F6A52]/20 dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2] dark:hover:bg-[#7FD1B2]/25'
              }`}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 ms-0.5" aria-hidden="true" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              {enableTrialUpgrades && renamingId === note.id && onRenameNote ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={renameDraft}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    placeholder={tp.voice.renamePlaceholder}
                    className="min-h-[30px] flex-1 rounded-lg border border-[#1C2420]/15 bg-white px-2 text-xs text-[#1C2420] focus:border-[#1F6A52] focus:outline-none dark:border-white/15 dark:bg-[#171D1A] dark:text-[#F2F0E9]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        onRenameNote(note.id, renameDraft.trim());
                        setRenamingId(null);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onRenameNote(note.id, renameDraft.trim());
                      setRenamingId(null);
                    }}
                    aria-label={tp.voice.saveName}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6A52] text-white dark:bg-[#7FD1B2] dark:text-[#111614]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1C2420] dark:text-[#F2F0E9] truncate">
                    <Mic className="h-3.5 w-3.5 shrink-0 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
                    <span className="truncate">
                      {note.label || `${t.voice.voiceNoteLabel} ${idx + 1}`}
                    </span>
                  </span>
                  <span dir="ltr" className="shrink-0 tabular-nums text-[#5E6A63] dark:text-[#9CA7A1]">
                    {isPlaying
                      ? `${formatVoiceDuration(currentTime)} / ${formatVoiceDuration(totalDur)}`
                      : formatVoiceDuration(totalDur)}
                  </span>
                </div>
              )}

              <div
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2420]/10 dark:bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-[#1F6A52] transition-all duration-150 dark:bg-[#7FD1B2]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {missingId === note.id && (
                <p className="mt-1 text-[11px] text-[#8C3B32] dark:text-[#E89B93]">
                  {t.voice.audioUnavailable}
                </p>
              )}
            </div>

            {enableTrialUpgrades && (
              <button
                type="button"
                onClick={cycleSpeed}
                dir="ltr"
                title={tp.voice.speedLabel}
                className="flex min-h-[30px] shrink-0 items-center rounded-lg border border-[#1C2420]/12 px-2 text-[11px] font-semibold tabular-nums text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE]"
              >
                {playbackRate}x
              </button>
            )}

            {enableTrialUpgrades && onRenameNote && renamingId !== note.id && (
              <button
                type="button"
                onClick={() => {
                  setRenamingId(note.id);
                  setRenameDraft(note.label ?? '');
                }}
                aria-label={tp.voice.renameNote}
                className="flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-lg text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {onDeleteNote && (
              <button
                type="button"
                onClick={() => {
                  if (playingId === note.id) stopActiveAudio();
                  onDeleteNote(note.id);
                }}
                aria-label={t.voice.deleteNote}
                className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl text-[#8C3B32] transition-colors hover:bg-[#8C3B32]/10 dark:text-[#E59C94] dark:hover:bg-[#E59C94]/10"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
