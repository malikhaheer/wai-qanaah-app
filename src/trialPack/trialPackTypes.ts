export type HeartStateId =
  | 'grateful'
  | 'peaceful'
  | 'hopeful'
  | 'seeking'
  | 'heavy'
  | 'regretful';

export interface HeartStateOption {
  id: HeartStateId;
  labelEn: string;
  labelUr: string;
  arabic: string;
  accentClass: string;
  chipActiveClass: string;
}

export const HEART_STATE_OPTIONS: HeartStateOption[] = [
  {
    id: 'grateful',
    labelEn: 'Grateful',
    labelUr: 'شکر گزار',
    arabic: 'شَاكِرٌ',
    accentClass: 'text-[#1F6A52] dark:text-[#7FD1B2]',
    chipActiveClass:
      'border-[#1F6A52] bg-[#1F6A52]/12 text-[#1F6A52] dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/18 dark:text-[#7FD1B2]',
  },
  {
    id: 'peaceful',
    labelEn: 'Peaceful',
    labelUr: 'پُرسکون',
    arabic: 'مُطْمَئِنٌّ',
    accentClass: 'text-[#1E6E68] dark:text-[#7AD4CC]',
    chipActiveClass:
      'border-[#1E6E68] bg-[#1E6E68]/12 text-[#1E6E68] dark:border-[#7AD4CC] dark:bg-[#7AD4CC]/18 dark:text-[#7AD4CC]',
  },
  {
    id: 'hopeful',
    labelEn: 'Hopeful',
    labelUr: 'پُرامید',
    arabic: 'رَاجٍ',
    accentClass: 'text-[#A06B22] dark:text-[#E7BE74]',
    chipActiveClass:
      'border-[#A06B22] bg-[#C4882E]/14 text-[#9A651D] dark:border-[#E7BE74] dark:bg-[#E7BE74]/18 dark:text-[#E7BE74]',
  },
  {
    id: 'seeking',
    labelEn: 'Seeking',
    labelUr: 'متلاشی',
    arabic: 'طَالِبٌ',
    accentClass: 'text-[#2D5D88] dark:text-[#8DC0EC]',
    chipActiveClass:
      'border-[#2D5D88] bg-[#2D5D88]/12 text-[#2D5D88] dark:border-[#8DC0EC] dark:bg-[#8DC0EC]/18 dark:text-[#8DC0EC]',
  },
  {
    id: 'heavy',
    labelEn: 'Heavy-hearted',
    labelUr: 'بوجھل دل',
    arabic: 'مَغْمُومٌ',
    accentClass: 'text-[#5A4E82] dark:text-[#BEB0E8]',
    chipActiveClass:
      'border-[#5A4E82] bg-[#5A4E82]/12 text-[#5A4E82] dark:border-[#BEB0E8] dark:bg-[#BEB0E8]/18 dark:text-[#BEB0E8]',
  },
  {
    id: 'regretful',
    labelEn: 'Seeking Forgiveness',
    labelUr: 'تائب و نادم',
    arabic: 'تَائِبٌ',
    accentClass: 'text-[#9A4B3C] dark:text-[#EB9E8F]',
    chipActiveClass:
      'border-[#9A4B3C] bg-[#9A4B3C]/12 text-[#9A4B3C] dark:border-[#EB9E8F] dark:bg-[#EB9E8F]/18 dark:text-[#EB9E8F]',
  },
];

export const SUGGESTED_TAGS: Array<{ id: string; en: string; ur: string }> = [
  { id: 'patience', en: 'patience', ur: 'صبر' },
  { id: 'tawakkul', en: 'tawakkul', ur: 'توکل' },
  { id: 'gratitude', en: 'gratitude', ur: 'شکر' },
  { id: 'family', en: 'family', ur: 'خاندان' },
  { id: 'work', en: 'work', ur: 'کام' },
  { id: 'quran', en: 'quran', ur: 'قرآن' },
  { id: 'salah', en: 'salah', ur: 'نماز' },
  { id: 'dua', en: 'dua', ur: 'دعا' },
  { id: 'rizq', en: 'rizq', ur: 'رزق' },
  { id: 'character', en: 'character', ur: 'اخلاق' },
];

export interface PhotoAttachmentMeta {
  id: string;
  mimeType: string;
  width: number;
  height: number;
  createdAt: string;
  caption?: string;
}

export interface KahfAyah {
  numberInSurah: number;
  arabic: string;
  translationEn: string;
  translationUr: string;
}

export interface AdhkarItem {
  id: string;
  group: 'morning' | 'evening' | 'duas';
  titleEn: string;
  titleUr: string;
  arabic: string;
  transliteration: string;
  meaningEn: string;
  meaningUr: string;
  sourceEn: string;
  sourceUr: string;
  target: number;
}
