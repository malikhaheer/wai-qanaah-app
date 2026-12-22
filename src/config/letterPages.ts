import { AppLanguage } from '../types/journal';

export interface LetterPageInset {
  topPct: number;
  rightPct: number;
  bottomPct: number;
  leftPct: number;
}

export interface LetterPageTemplate {
  id: string;
  labelEn: string;
  labelUr: string;
  imageSrc: string;
  aspectRatio: string;
  isLined: boolean;
  inset: LetterPageInset;
  rotateDeg?: number;
  /** Line height in container-query width units (cqw), locked pixel-for-pixel to the sheet's ruled lines */
  lineHeightCqw: number;
  /** Font size in container-query width units (cqw), proportioned to Georgia's OpenType baseline metrics */
  fontSizeCqw: number;
  /** Subtle warm-paper halo so dark ink remains crisp if a line passes near pale corner artwork */
  inkHalo?: boolean;
}

export const LETTER_PAGE_PREF_KEY = 'wai_qanaah_letter_page_v1';

/**
 * Pixel-measured geometry from each stationery page's actual image dimensions & ruled lines.
 * Baseline alignment formula for Georgia serif (ascender 0.917em, descender -0.219em):
 *   baselineFromLineTop = 0.5 * lineHeight + 0.349 * fontSize
 *   topPx = firstRuledLineY - 3 - baselineFromLineTop
 */
export const LETTER_PAGES: LetterPageTemplate[] = [
  {
    id: 'floral-blank',
    labelEn: 'Floral Blank',
    labelUr: 'پھول سادہ',
    imageSrc: '/assets/aistudio/file_00000000f31c8211add3df6c98be50ef_43733a92.webp',
    aspectRatio: '864 / 1536',
    isLined: false,
    // Frame sits inside x: 11.8%..88.0%, y: 23.15%..86.18%
    inset: { topPct: 26.0, rightPct: 14.5, bottomPct: 16.5, leftPct: 14.5 },
    lineHeightCqw: 5.2,
    fontSizeCqw: 3.3,
    inkHalo: true,
  },
  {
    id: 'floral-lined',
    labelEn: 'Floral Lined',
    labelUr: 'پھول لائندار',
    imageSrc: '/assets/aistudio/file_000000000b4c8211a0d01db8da216553_faf6faef.png',
    aspectRatio: '941 / 1672',
    isLined: true,
    // Measured: 19 lines from y=443px to y=1383px (avg step 52.22px = 5.550cqw), tilt -0.76°
    // Frame borders: left 11.80%, right 87.99%, top 23.15%, bottom 86.18%
    inset: { topPct: 24.12, rightPct: 14.2, bottomPct: 16.51, leftPct: 14.2 },
    rotateDeg: -0.76,
    lineHeightCqw: 5.55,
    fontSizeCqw: 3.25,
    inkHalo: true,
  },
  {
    id: 'floral-card-lined',
    labelEn: 'Floral Card',
    labelUr: 'پھول کارڈ',
    imageSrc: '/assets/aistudio/file_0000000037f482118f020036856ec7fe_b679e5d4.png',
    aspectRatio: '1199 / 1312',
    isLined: true,
    // Measured: 19 lines from y=186.5px to y=1099px (avg step 50.69px = 4.228cqw), tilt -2.21°
    // Frame borders: left ~17.3%, right ~86.5%, top 9.76%, bottom 87.96%
    inset: { topPct: 11.23, rightPct: 16.2, bottomPct: 15.24, leftPct: 20.5 },
    rotateDeg: -2.21,
    lineHeightCqw: 4.228,
    fontSizeCqw: 2.6,
    inkHalo: true,
  },
  {
    id: 'leaves-blank',
    labelEn: 'Leaves Blank',
    labelUr: 'پتے سادہ',
    imageSrc: '/assets/aistudio/file_00000000353c821182f93cafd4393932_a0d4aedf.png',
    aspectRatio: '1086 / 1448',
    isLined: false,
    // Spiral rings end at ~12.2%; frame borders top 10.6%, bottom 89.6%
    inset: { topPct: 18.5, rightPct: 13.0, bottomPct: 18.0, leftPct: 18.5 },
    lineHeightCqw: 5.0,
    fontSizeCqw: 3.15,
    inkHalo: true,
  },
  {
    id: 'leaves-lined',
    labelEn: 'Leaves Lined',
    labelUr: 'پتے لائندار',
    imageSrc: '/assets/aistudio/file_00000000b5dc8211bc1cbe36c3166593_928223ac.png',
    aspectRatio: '1086 / 1448',
    isLined: true,
    // Measured: 19 lines from y=238px to y=1269.5px (avg step 57.31px = 5.277cqw), tilt -0.80°
    inset: { topPct: 13.71, rightPct: 12.0, bottomPct: 11.33, leftPct: 18.0 },
    rotateDeg: -0.8,
    lineHeightCqw: 5.277,
    fontSizeCqw: 3.2,
    inkHalo: true,
  },
  {
    id: 'bows-lined',
    labelEn: 'Bows Lined',
    labelUr: 'رِبَن لائندار',
    imageSrc: '/assets/aistudio/file_00000000dc7482118cdc0d95fff3610b_85a1de6b.png',
    aspectRatio: '1086 / 1448',
    isLined: true,
    // Measured: clear lines 2..20 from y=275px to y=1159px (avg step 49.02px = 4.514cqw), tilt -0.86°
    // Left/right stay strictly inside wavy scalloped border (22.7%..83.8%) and clear of both yellow bows
    inset: { topPct: 16.36, rightPct: 18.0, bottomPct: 19.13, leftPct: 24.5 },
    rotateDeg: -0.86,
    lineHeightCqw: 4.514,
    fontSizeCqw: 2.8,
    inkHalo: false,
  },
];

export const DEFAULT_LETTER_PAGE_ID = LETTER_PAGES[0].id;

export function getLetterPageById(id?: string): LetterPageTemplate {
  if (!id) return LETTER_PAGES[0];
  return LETTER_PAGES.find((p) => p.id === id) ?? LETTER_PAGES[0];
}

export function getLetterPageLabel(page: LetterPageTemplate, language: AppLanguage): string {
  return language === 'ur' ? page.labelUr : page.labelEn;
}

export function getSavedPreferredLetterPageId(): string {
  try {
    const saved = window.localStorage.getItem(LETTER_PAGE_PREF_KEY);
    if (saved && LETTER_PAGES.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_LETTER_PAGE_ID;
}

export function savePreferredLetterPageId(id: string): void {
  try {
    if (LETTER_PAGES.some((p) => p.id === id)) {
      window.localStorage.setItem(LETTER_PAGE_PREF_KEY, id);
    }
  } catch {
    // Ignore storage errors
  }
}
