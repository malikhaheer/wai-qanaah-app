import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import { AppLanguage, JournalEntry } from '../types/journal';
import { getTrialPackTranslations } from './trialPackTranslations';

type CardThemeId = 'parchment' | 'forest' | 'midnight';

interface QuoteCardModalProps {
  language: AppLanguage;
  entry: JournalEntry | null;
  onClose: () => void;
}

const CARD_THEMES: Record<
  CardThemeId,
  { bgTop: string; bgBottom: string; border: string; accent: string; text: string; muted: string }
> = {
  parchment: {
    bgTop: '#F8F6F1',
    bgBottom: '#EFEAE0',
    border: '#C6B08E',
    accent: '#2E4A3E',
    text: '#1C2420',
    muted: '#5E6A63',
  },
  forest: {
    bgTop: '#1F3A31',
    bgBottom: '#142620',
    border: '#D5BE9C',
    accent: '#E7BE74',
    text: '#F7F5EF',
    muted: '#C2CFC8',
  },
  midnight: {
    bgTop: '#1A1C28',
    bgBottom: '#101218',
    border: '#BEB0E8',
    accent: '#BEB0E8',
    text: '#F2F0E9',
    muted: '#ABA8BC',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({
  language,
  entry,
  onClose,
}) => {
  const [themeId, setThemeId] = useState<CardThemeId>('forest');
  const [savedNote, setSavedNote] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const tp = getTrialPackTranslations(language);
  const t = getTranslations(language);

  useEffect(() => {
    if (!entry || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1080;
    canvas.width = width;
    canvas.height = height;

    const palette = CARD_THEMES[themeId];
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, palette.bgTop);
    grad.addColorStop(1, palette.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle double editorial frame
    ctx.strokeStyle = palette.border;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, width - 112, height - 112);
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(72, 72, width - 144, height - 144);
    ctx.globalAlpha = 1;

    const cat = CATEGORY_REGISTRY[entry.category];
    const catLabel = t.categories[entry.category]?.label ?? entry.category;

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.accent;
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(cat.arabicLabel, width / 2, 165);

    ctx.fillStyle = palette.muted;
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillText(catLabel.toUpperCase(), width / 2, 210);

    // Title (or body preview when titleless, e.g., Letter to Allah)
    const primaryText = entry.title || entry.body || '';
    ctx.fillStyle = palette.text;
    ctx.font = '600 46px Georgia, serif';
    const titleLines = wrapCanvasText(ctx, primaryText, width - 220).slice(0, entry.title ? 3 : 6);
    let y = 320;
    for (const line of titleLines) {
      ctx.fillText(line, width / 2, y);
      y += 60;
    }

    // Highlight quote (prefer lesson / dua / strength / body)
    const quoteText = entry.title
      ? entry.duaText || entry.lessonLearned || entry.strengthGained || entry.body || ''
      : '';
    if (quoteText) {
      y += 28;
      ctx.fillStyle = palette.accent;
      ctx.fillRect(width / 2 - 48, y - 18, 96, 2);
      y += 38;
      ctx.fillStyle = palette.muted;
      ctx.font = 'italic 30px Georgia, serif';
      const quoteLines = wrapCanvasText(ctx, quoteText, width - 240).slice(0, 8);
      for (const line of quoteLines) {
        ctx.fillText(line, width / 2, y);
        y += 46;
      }
    }

    if (entry.surahReference) {
      ctx.fillStyle = palette.accent;
      ctx.font = '500 24px system-ui, sans-serif';
      ctx.fillText(entry.surahReference, width / 2, height - 185);
    }

    // Signature footer
    ctx.fillStyle = palette.accent;
    ctx.font = '500 26px Georgia, serif';
    ctx.fillText('وَعْيٌ وَقَنَاعَةٌ  ·  Wa’i & Qana’ah', width / 2, height - 115);
  }, [entry, themeId, t.categories]);

  if (!entry) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `wai-qanaah-card-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setSavedNote(tp.media.cardSavedOk);
    window.setTimeout(() => setSavedNote(''), 2500);
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof navigator === 'undefined' || !navigator.share) {
      handleDownload();
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) return;
      const file = new File([blob], 'wai-qanaah-reflection.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: entry.title || t.categories[entry.category]?.label || 'Wa’i & Qana’ah',
        });
      } else {
        handleDownload();
      }
    } catch {
      // User cancelled share
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#111614]/65 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] shadow-2xl dark:border-white/10 dark:bg-[#161C19]">
        <div className="flex items-center justify-between border-b border-[#1C2420]/10 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {tp.media.quoteCardTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tp.closeHub}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <canvas
            ref={canvasRef}
            className="mx-auto aspect-square w-full max-w-[360px] rounded-2xl border border-[#1C2420]/10 shadow-md dark:border-white/10"
          />

          <div className="flex items-center justify-center gap-2">
            {(
              [
                { id: 'parchment', label: tp.media.themeParchment },
                { id: 'forest', label: tp.media.themeForest },
                { id: 'midnight', label: tp.media.themeMidnight },
              ] as Array<{ id: CardThemeId; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setThemeId(opt.id)}
                className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  themeId === opt.id
                    ? 'border-[#1F6A52] bg-[#1F6A52] text-white dark:border-[#7FD1B2] dark:bg-[#7FD1B2] dark:text-[#111614]'
                    : 'border-[#1C2420]/12 text-[#4F5A54] dark:border-white/12 dark:text-[#AAB5AE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {savedNote && (
            <p className="text-center text-xs font-medium text-[#1F6A52] dark:text-[#7FD1B2]">
              {savedNote}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#1C2420]/10 px-5 py-4 dark:border-white/10">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2420]/15 px-4 text-xs font-semibold text-[#1C2420] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{tp.media.nativeShareBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1F6A52] px-4 text-xs font-semibold text-white hover:bg-[#185642] dark:bg-[#C6B08E] dark:text-[#161C19]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{tp.media.downloadCardBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
