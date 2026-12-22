import { jsPDF } from 'jspdf';
import { CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import { AppLanguage, JournalEntry } from '../types/journal';
import { formatEntryDate } from './formatDate';
import { exportNativeAndroidPdf } from './nativeWidgetBridge';

const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN_X = 88;
const MARGIN_TOP = 92;
const MARGIN_BOTTOM = 104;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

const ARABIC_URDU_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

function hasRtlScript(text: string): boolean {
  return ARABIC_URDU_REGEX.test(text);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const result: string[] = [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      result.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          result.push(currentLine);
          currentLine = word;
        } else {
          // Hard-wrap single ultra-long token
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              result.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        }
      }
    }

    if (currentLine) {
      result.push(currentLine);
    }
  }

  return result;
}

function createBlankPageCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }
  ctx.fillStyle = '#FCFBF8';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawDocumentHeader(
  ctx: CanvasRenderingContext2D,
  language: AppLanguage,
  entryCount: number
): number {
  const isUrdu = language === 'ur';

  // Top accent bar
  ctx.fillStyle = '#1F6A52';
  ctx.fillRect(0, 0, PAGE_W, 14);
  ctx.fillStyle = '#B37D2E';
  ctx.fillRect(0, 14, PAGE_W, 4);

  let y = MARGIN_TOP;

  // Brand title (English + Arabic side-by-side)
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1C2420';
  ctx.font = '600 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("Wa'i & Qana'ah", MARGIN_X, y);

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1F6A52';
  ctx.font = '600 40px "Amiri", "Noto Naskh Arabic", serif';
  ctx.fillText('وَعْيٌ وَقَنَاعَةٌ', PAGE_W - MARGIN_X, y);

  y += 44;

  const dateStr = new Date().toLocaleDateString(isUrdu ? 'ur-PK' : undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const subtitle = isUrdu
    ? `ذاتی روحانی ڈائری · ${entryCount} تحریریں · ${dateStr}`
    : `Personal Spiritual Journal · ${entryCount} ${
        entryCount === 1 ? 'reflection' : 'reflections'
      } · Exported ${dateStr}`;

  ctx.direction = isUrdu ? 'rtl' : 'ltr';
  ctx.textAlign = isUrdu ? 'right' : 'left';
  ctx.fillStyle = '#5E6A63';
  ctx.font = isUrdu
    ? '400 22px "Noto Nastaliq Urdu", "Amiri", sans-serif'
    : '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, isUrdu ? PAGE_W - MARGIN_X : MARGIN_X, y);

  y += 28;
  ctx.strokeStyle = 'rgba(28, 36, 32, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();

  return y + 42;
}

export async function exportJournalToPdf(
  entries: JournalEntry[],
  language: AppLanguage
): Promise<'saved' | 'cancelled'> {
  if (typeof document === 'undefined') {
    throw new Error('PDF export requires a browser document.');
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if external fonts are offline
    }
  }

  const t = getTranslations(language);
  const isUrdu = language === 'ur';

  const pages: Array<{
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
  }> = [];

  let current = createBlankPageCanvas();
  pages.push(current);
  let y = drawDocumentHeader(current.ctx, language, entries.length);

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > PAGE_H - MARGIN_BOTTOM) {
      current = createBlankPageCanvas();
      pages.push(current);
      // Thin top hairline on continuation pages
      current.ctx.fillStyle = '#1F6A52';
      current.ctx.fillRect(0, 0, PAGE_W, 8);
      y = MARGIN_TOP;
    }
  };

  const drawTextBlock = (
    text: string,
    options: {
      fontSize: number;
      lineHeight: number;
      color: string;
      bold?: boolean;
      italic?: boolean;
      serif?: boolean;
      indent?: number;
      forceRtl?: boolean;
    }
  ) => {
    const rtl = options.forceRtl ?? hasRtlScript(text);
    const indent = options.indent ?? 0;
    const maxW = CONTENT_W - indent;

    let fontFamily = '"Plus Jakarta Sans", system-ui, sans-serif';
    if (rtl) {
      fontFamily = isUrdu
        ? '"Noto Nastaliq Urdu", "Amiri", "Noto Naskh Arabic", serif'
        : '"Amiri", "Noto Naskh Arabic", serif';
    } else if (options.serif) {
      fontFamily = '"Cormorant Garamond", Georgia, serif';
    }

    const weight = options.bold ? '600' : '400';
    const style = options.italic && !rtl ? 'italic ' : '';
    const fontSpec = `${style}${weight} ${options.fontSize}px ${fontFamily}`;

    current.ctx.font = fontSpec;
    const lines = wrapTextLines(current.ctx, text, maxW);

    for (const line of lines) {
      ensureSpace(options.lineHeight);
      current.ctx.font = fontSpec;
      current.ctx.fillStyle = options.color;
      current.ctx.direction = rtl ? 'rtl' : 'ltr';
      current.ctx.textAlign = rtl ? 'right' : 'left';

      const drawX = rtl ? PAGE_W - MARGIN_X - indent : MARGIN_X + indent;
      if (line) {
        current.ctx.fillText(line, drawX, y);
      }
      y += options.lineHeight;
    }
  };

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const cat = CATEGORY_REGISTRY[entry.category];
    const catTr = t.categories[entry.category];
    const dateLabel = formatEntryDate(entry.createdAt, language);

    // Ensure room for entry header + title before starting
    ensureSpace(170);

    // Entry metadata header
    const metaLine = entry.surahReference
      ? `${catTr.label}  ·  ${cat.arabicLabel}  ·  ${entry.surahReference}  ·  ${dateLabel}`
      : `${catTr.label}  ·  ${cat.arabicLabel}  ·  ${dateLabel}`;

    drawTextBlock(metaLine, {
      fontSize: 20,
      lineHeight: 30,
      color: '#1F6A52',
      bold: true,
      forceRtl: isUrdu,
    });

    y += 4;

    // Entry Title (omitted for titleless entries like Letter to Allah)
    if (entry.title) {
      drawTextBlock(entry.title, {
        fontSize: 32,
        lineHeight: isUrdu ? 48 : 40,
        color: '#1C2420',
        bold: true,
        serif: true,
      });

      y += 8;
    }

    // Optional context fields
    if (entry.memoryContext) {
      drawTextBlock(entry.memoryContext, {
        fontSize: 20,
        lineHeight: 30,
        color: '#647069',
        italic: true,
      });
      y += 6;
    }

    if (entry.problemFaced) {
      drawTextBlock(`${t.detail.problemHeading}:`, {
        fontSize: 19,
        lineHeight: 28,
        color: '#9A4B3C',
        bold: true,
        forceRtl: isUrdu,
      });
      drawTextBlock(entry.problemFaced, {
        fontSize: 22,
        lineHeight: isUrdu ? 38 : 32,
        color: '#2E3A34',
        indent: 16,
      });
      y += 8;
    }

    // Main Body
    if (entry.body) {
      drawTextBlock(entry.body, {
        fontSize: 23,
        lineHeight: isUrdu ? 40 : 34,
        color: '#2B3530',
      });
      y += 10;
    }

    const structuredSections: Array<{
      heading: string;
      value?: string;
      color: string;
    }> = [
      {
        heading: t.detail.lessonHeading,
        value: entry.lessonLearned,
        color: '#1F6A52',
      },
      {
        heading: t.detail.strengthHeading,
        value: entry.strengthGained,
        color: '#9A651D',
      },
      {
        heading: t.detail.duaHeading,
        value: entry.duaText,
        color: '#2D5D88',
      },
      {
        heading: t.detail.intentionHeading,
        value: entry.pureIntentionNote,
        color: '#5A4E82',
      },
    ];

    for (const sec of structuredSections) {
      if (!sec.value) continue;
      ensureSpace(74);
      drawTextBlock(`${sec.heading}:`, {
        fontSize: 19,
        lineHeight: 28,
        color: sec.color,
        bold: true,
        forceRtl: isUrdu,
      });
      drawTextBlock(sec.value, {
        fontSize: 22,
        lineHeight: isUrdu ? 38 : 32,
        color: '#2E3A34',
        indent: 16,
      });
      y += 6;
    }

    if (entry.voiceNotes && entry.voiceNotes.length > 0) {
      ensureSpace(36);
      const voiceSummary = isUrdu
        ? `${t.voice.voiceNotesHeading}: ${entry.voiceNotes.length}`
        : `${t.voice.voiceNotesHeading}: ${entry.voiceNotes.length}`;
      drawTextBlock(voiceSummary, {
        fontSize: 18,
        lineHeight: 28,
        color: '#647069',
        italic: true,
        forceRtl: isUrdu,
      });
      y += 4;
    }

    // Divider between entries
    if (i < entries.length - 1) {
      ensureSpace(44);
      y += 14;
      current.ctx.strokeStyle = 'rgba(28, 36, 32, 0.10)';
      current.ctx.lineWidth = 1.5;
      current.ctx.beginPath();
      current.ctx.moveTo(MARGIN_X, y);
      current.ctx.lineTo(PAGE_W - MARGIN_X, y);
      current.ctx.stroke();
      y += 32;
    }
  }

  // Stamp clean page footers
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    p.ctx.direction = 'ltr';
    p.ctx.textAlign = 'center';
    p.ctx.fillStyle = '#738078';
    p.ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    p.ctx.fillText(
      `Wa'i & Qana'ah · ${idx + 1} / ${totalPages}`,
      PAGE_W / 2,
      PAGE_H - 44
    );
  });

  // Assemble multi-page A4 PDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((p, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = p.canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `wai-qanaah-journal-${dateStamp}.pdf`;

  const dataUri = pdf.output('datauristring');
  const commaIdx = dataUri.indexOf(',');
  const base64Data = commaIdx >= 0 ? dataUri.slice(commaIdx + 1) : '';

  if (base64Data) {
    const nativeRes = await exportNativeAndroidPdf(fileName, base64Data);
    if (nativeRes.handled) {
      return nativeRes.saved ? 'saved' : 'cancelled';
    }
  }

  pdf.save(fileName);
  return 'saved';
}
