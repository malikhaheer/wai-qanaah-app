import React, { useState } from 'react';
import { Plus, Tag, X } from 'lucide-react';
import { AppLanguage } from '../types/journal';
import { getTrialPackTranslations } from './trialPackTranslations';
import { HEART_STATE_OPTIONS, HeartStateId, SUGGESTED_TAGS } from './trialPackTypes';

interface TagsHeartStateSectionProps {
  language: AppLanguage;
  heartState?: HeartStateId;
  tags: string[];
  onChangeHeartState: (next?: HeartStateId) => void;
  onChangeTags: (next: string[]) => void;
}

export const TagsHeartStateSection: React.FC<TagsHeartStateSectionProps> = ({
  language,
  heartState,
  tags,
  onChangeHeartState,
  onChangeTags,
}) => {
  const [draftTag, setDraftTag] = useState('');
  const tp = getTrialPackTranslations(language);
  const isUrdu = language === 'ur';

  const addTag = (raw: string) => {
    const clean = raw.trim().toLowerCase().replace(/^#/, '').slice(0, 24);
    if (!clean) return;
    if (!tags.includes(clean)) {
      onChangeTags([...tags, clean]);
    }
    setDraftTag('');
  };

  const removeTag = (tag: string) => {
    onChangeTags(tags.filter((t) => t !== tag));
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 dark:border-white/10 dark:bg-[#111614]/60">
      {/* Heart State */}
      <div>
        <p className="text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
          {tp.tags.heartStateHeading}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {HEART_STATE_OPTIONS.map((opt) => {
            const active = heartState === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeHeartState(active ? undefined : opt.id)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
                  active
                    ? opt.chipActiveClass
                    : 'border-[#1C2420]/12 text-[#4F5A54] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#AAB5AE]'
                }`}
              >
                <span dir="rtl" lang="ar" className="font-arabic text-sm leading-none">
                  {opt.arabic}
                </span>
                <span>{isUrdu ? opt.labelUr : opt.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tags */}
      <div className="border-t border-[#1C2420]/10 pt-3 dark:border-white/10">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
          <Tag className="h-3.5 w-3.5 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
          <span>{tp.tags.tagsHeading}</span>
        </p>

        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-[#1F6A52]/12 px-2.5 py-1 text-[11px] font-semibold text-[#1F6A52] dark:bg-[#7FD1B2]/16 dark:text-[#7FD1B2]"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove ${tag}`}
                  className="hover:text-[#8C3B32]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="mt-2 flex items-center gap-2">
          <input
            type="text"
            value={draftTag}
            onChange={(e) => setDraftTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag(draftTag);
              }
            }}
            placeholder={tp.tags.addTagPlaceholder}
            className="min-h-[38px] flex-1 rounded-xl border border-[#1C2420]/12 bg-white px-3 text-xs text-[#1C2420] focus:border-[#1F6A52] focus:outline-none dark:border-white/12 dark:bg-[#171D1A] dark:text-[#F2F0E9]"
          />
          <button
            type="button"
            onClick={() => addTag(draftTag)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1F6A52]/30 px-3 text-xs font-semibold text-[#1F6A52] hover:bg-[#1F6A52]/10 dark:border-[#7FD1B2]/30 dark:text-[#7FD1B2]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tp.tags.addTagBtn}</span>
          </button>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {SUGGESTED_TAGS.filter((s) => !tags.includes(s.id)).slice(0, 6).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => addTag(s.id)}
              className="rounded-lg border border-[#1C2420]/10 px-2 py-0.5 text-[10px] font-medium text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/10 dark:text-[#9CA7A1]"
            >
              +{isUrdu ? s.ur : s.en}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
