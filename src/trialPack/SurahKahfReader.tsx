import React, { useEffect, useMemo, useState } from 'react';
import { BookOpenCheck, Check, DownloadCloud, PenLine, Search } from 'lucide-react';
import { AppLanguage } from '../types/journal';
import { getTrialPackTranslations } from './trialPackTranslations';
import { KahfAyah } from './trialPackTypes';

const KAHF_CACHE_KEY = 'wai_qanaah_surah_kahf_cache_v1';

// Built-in core offline verses so Surah Al-Kahf works instantly even before full 110-ayah caching
const OFFLINE_CORE_KAHF: KahfAyah[] = [
  {
    numberInSurah: 1,
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجَا',
    translationEn: 'All praise is due to Allah, Who has sent down upon His Servant the Book and has not made therein any deviance.',
    translationUr: 'تمام تعریفیں اللہ کے لیے ہیں جس نے اپنے بندے پر یہ کتاب نازل کی اور اس میں کوئی کجی نہیں رکھی۔',
  },
  {
    numberInSurah: 10,
    arabic: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    translationEn: 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.',
    translationUr: 'اے ہمارے رب! ہمیں اپنے پاس سے رحمت عطا فرما اور ہمارے معاملے میں سیدھی راہ فراہم کر۔',
  },
  {
    numberInSurah: 13,
    arabic: 'إِنَّهُمْ فِتْيَةٌ آمَنُوا بِرَبِّهِمْ وَزِدْنَاهُمْ هُدًى',
    translationEn: 'Indeed, they were youths who believed in their Lord, and We increased them in guidance.',
    translationUr: 'بے شک وہ چند نوجوان تھے جو اپنے رب پر ایمان لائے اور ہم نے ان کی ہدایت میں اضافہ کیا۔',
  },
  {
    numberInSurah: 28,
    arabic: 'وَاصْبِرْ نَفْسَكَ مَعَ الَّذِينَ يَدْعُونَ رَبَّهُم بِالْغَدَاةِ وَالْعَشِيِّ يُرِيدُونَ وَجْهَهُ',
    translationEn: 'And keep yourself patient by being with those who call upon their Lord in the morning and the evening, seeking His countenance.',
    translationUr: 'اور اپنے آپ کو ان لوگوں کے ساتھ صبر سے روکے رکھو جو صبح و شام اپنے رب کو اس کی رضا کے لیے پکارتے ہیں۔',
  },
  {
    numberInSurah: 39,
    arabic: 'مَا شَاءَ اللَّهُ لَا قُوَّةَ إِلَّا بِاللَّهِ',
    translationEn: 'What Allah willed has occurred; there is no power except in Allah.',
    translationUr: 'جو اللہ نے چاہا وہی ہوا، کوئی طاقت نہیں مگر اللہ کی توفیق سے۔',
  },
  {
    numberInSurah: 46,
    arabic: 'الْمَالُ وَالْبَنُونَ زِينَةُ الْحَيَاةِ الدُّنْيَا وَالْبَاقِيَاتُ الصَّالِحَاتُ خَيْرٌ عِندَ رَبِّكَ ثَوَابًا وَخَيْرٌ أَمَلًا',
    translationEn: 'Wealth and children are adornment of the worldly life. But the enduring good deeds are better to your Lord for reward and better for one’s hope.',
    translationUr: 'مال اور اولاد دنیاوی زندگی کی زینت ہیں، اور باقی رہنے والی نیکیاں تمہارے رب کے نزدیک ثواب اور امید کے لحاظ سے بہتر ہیں۔',
  },
  {
    numberInSurah: 109,
    arabic: 'قُل لَّوْ كَانَ الْبَحْرُ مِدَادًا لِّكَلِمَاتِ رَبِّي لَنَفِدَ الْبَحْرُ قَبْلَ أَن تَنفَدَ كَلِمَاتُ رَبِّي',
    translationEn: 'Say, “If the sea were ink for the words of my Lord, the sea would be exhausted before the words of my Lord were exhausted.”',
    translationUr: 'کہہ دو: اگر سمندر میرے رب کی باتوں کے لیے سیاہی بن جائے تو میرے رب کی باتیں ختم ہونے سے پہلے سمندر ختم ہو جائے گا۔',
  },
  {
    numberInSurah: 110,
    arabic: 'فَمَن كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا وَلَا يُشْرِكْ بِعِبَادَةِ رَبِّهِ أَحَدًا',
    translationEn: 'So whoever hopes for the meeting with his Lord — let him do righteous work and not associate in the worship of his Lord anyone.',
    translationUr: 'تو جو شخص اپنے رب سے ملاقات کی امید رکھتا ہے اسے چاہیے کہ نیک عمل کرے اور اپنے رب کی عبادت میں کسی کو شریک نہ کرے۔',
  },
];

interface SurahKahfReaderProps {
  language: AppLanguage;
  inFridayWindow: boolean;
  isFridayDone: boolean;
  onMarkFridayDone: () => void;
  onSaveAyahToTadabbur: (ayah: KahfAyah) => void;
}

type TranslationMode = 'en' | 'ur' | 'both';

export const SurahKahfReader: React.FC<SurahKahfReaderProps> = ({
  language,
  inFridayWindow,
  isFridayDone,
  onMarkFridayDone,
  onSaveAyahToTadabbur,
}) => {
  const [ayat, setAyat] = useState<KahfAyah[]>(() => {
    try {
      const raw = window.localStorage.getItem(KAHF_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as KahfAyah[];
        if (Array.isArray(parsed) && parsed.length >= 100) return parsed;
      }
    } catch {
      // Ignore cache read error
    }
    return OFFLINE_CORE_KAHF;
  });
  const [isFullCached, setIsFullCached] = useState(() => ayat.length >= 100);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<TranslationMode>(language === 'ur' ? 'ur' : 'both');

  const tp = getTrialPackTranslations(language);

  useEffect(() => {
    setIsFullCached(ayat.length >= 100);
  }, [ayat]);

  const handleLoadFullSurah = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(
        'https://api.alquran.cloud/v1/surah/18/editions/quran-uthmani,en.sahih,ur.jalandhry'
      );
      if (!res.ok) throw new Error('Network unavailable');
      const json = (await res.json()) as {
        data?: Array<{ ayahs?: Array<{ numberInSurah: number; text: string }> }>;
      };
      const editions = json?.data;
      if (!Array.isArray(editions) || editions.length < 3) {
        throw new Error('Unexpected response');
      }
      const arAyahs = editions[0].ayahs ?? [];
      const enAyahs = editions[1].ayahs ?? [];
      const urAyahs = editions[2].ayahs ?? [];
      const merged: KahfAyah[] = arAyahs.map((ar, idx) => ({
        numberInSurah: ar.numberInSurah,
        arabic: ar.text,
        translationEn: enAyahs[idx]?.text ?? '',
        translationUr: urAyahs[idx]?.text ?? '',
      }));
      if (merged.length > 0) {
        setAyat(merged);
        setIsFullCached(true);
        try {
          window.localStorage.setItem(KAHF_CACHE_KEY, JSON.stringify(merged));
        } catch {
          // Storage full; keep in memory
        }
      }
    } catch {
      setLoadError(
        language === 'ur'
          ? 'انٹرنیٹ کنکشن دستیاب نہیں۔ منتخب آف لائن آیات دکھائی جا رہی ہیں۔'
          : 'Could not reach the Qur’an server right now. Showing offline verses.'
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredAyat = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ayat;
    return ayat.filter(
      (a) =>
        String(a.numberInSurah) === q ||
        a.arabic.includes(q) ||
        a.translationEn.toLowerCase().includes(q) ||
        a.translationUr.toLowerCase().includes(q)
    );
  }, [ayat, query]);

  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-[#B37D2E]/25 bg-gradient-to-br from-[#C4882E]/10 via-[#FCFBF8] to-[#FCFBF8] p-5 dark:border-[#E7BE74]/25 dark:from-[#E7BE74]/10 dark:via-[#171D1A] dark:to-[#171D1A]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {tp.kahf.heading}
              </h3>
              <span dir="rtl" lang="ar" className="font-arabic text-2xl text-[#A06B22] dark:text-[#E7BE74]">
                سُورَةُ الْكَهْفِ
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              {inFridayWindow ? tp.kahf.fridayBanner : tp.kahf.subheading}
            </p>
          </div>

          <button
            type="button"
            onClick={onMarkFridayDone}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              isFridayDone
                ? 'bg-[#1F6A52] text-white dark:bg-[#7FD1B2] dark:text-[#111614]'
                : 'bg-[#A06B22] text-white hover:bg-[#895A1B] dark:bg-[#E7BE74] dark:text-[#161C19]'
            }`}
          >
            {isFridayDone ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isFridayDone ? tp.kahf.savedMarkDone : tp.kahf.markReadDone}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6F7B74]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tp.kahf.searchPlaceholder}
              className="min-h-[38px] w-full rounded-xl border border-[#1C2420]/12 bg-white ps-9 pe-3 text-xs text-[#1C2420] focus:border-[#A06B22] focus:outline-none dark:border-white/12 dark:bg-[#111614] dark:text-[#F2F0E9]"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#1C2420]/10 bg-white/70 p-1 dark:border-white/10 dark:bg-[#111614]">
            {(
              [
                { id: 'en', label: tp.kahf.showEn },
                { id: 'ur', label: tp.kahf.showUr },
                { id: 'both', label: tp.kahf.showBoth },
              ] as Array<{ id: TranslationMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  mode === opt.id
                    ? 'bg-[#A06B22] text-white dark:bg-[#E7BE74] dark:text-[#161C19]'
                    : 'text-[#5E6A63] dark:text-[#9CA7A1]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {!isFullCached && (
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleLoadFullSurah()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#A06B22]/35 bg-[#C4882E]/10 px-3 text-xs font-semibold text-[#9A651D] hover:bg-[#C4882E]/18 disabled:opacity-60 dark:border-[#E7BE74]/35 dark:bg-[#E7BE74]/12 dark:text-[#E7BE74]"
            >
              <DownloadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loading ? tp.kahf.loadingFull : tp.kahf.loadFullBtn}</span>
            </button>
          )}
        </div>

        <p className="mt-2.5 text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
          {isFullCached ? tp.kahf.loadedFullCount : tp.kahf.showingOfflineCore}
        </p>
        {loadError && (
          <p role="alert" className="mt-1 text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]">
            {loadError}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {filteredAyat.map((ayah) => (
          <article
            key={ayah.numberInSurah}
            className="rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 sm:p-5 dark:border-white/10 dark:bg-[#171D1A]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-lg bg-[#C4882E]/12 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#9A651D] dark:bg-[#E7BE74]/14 dark:text-[#E7BE74]">
                {tp.kahf.ayahLabel} {ayah.numberInSurah}
              </span>
              <button
                type="button"
                onClick={() => onSaveAyahToTadabbur(ayah)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#1F6A52]/25 px-3 text-[11px] font-semibold text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/10 dark:border-[#7FD1B2]/30 dark:text-[#7FD1B2] dark:hover:bg-[#7FD1B2]/12"
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tp.kahf.saveToTadabbur}</span>
              </button>
            </div>

            <p
              dir="rtl"
              lang="ar"
              className="mt-3 font-arabic text-2xl sm:text-[28px] leading-[2] text-[#1C2420] dark:text-[#F4F2EC]"
            >
              {ayah.arabic}
            </p>

            {(mode === 'en' || mode === 'both') && ayah.translationEn && (
              <p className="mt-2.5 text-sm leading-relaxed text-[#35403A] dark:text-[#CBD3CE]">
                {ayah.translationEn}
              </p>
            )}

            {(mode === 'ur' || mode === 'both') && ayah.translationUr && (
              <p
                dir="rtl"
                lang="ur"
                className="mt-2 font-urdu text-base leading-[2.1] text-[#4F5A54] dark:text-[#B9C4BD]"
              >
                {ayah.translationUr}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};
