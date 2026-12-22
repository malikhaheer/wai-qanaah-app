import React from 'react';
import { LetterPageTemplate } from '../config/letterPages';

interface LetterStationerySheetProps {
  page: LetterPageTemplate;
  value: string;
  editable?: boolean;
  fullPage?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  onChange?: (nextValue: string) => void;
}

export const LetterStationerySheet: React.FC<LetterStationerySheetProps> = ({
  page,
  value,
  editable = false,
  fullPage = false,
  placeholder,
  ariaLabel = 'Letter to Allah',
  onChange,
}) => {
  const overlayStyle: React.CSSProperties = {
    top: `${page.inset.topPct}%`,
    right: `${page.inset.rightPct}%`,
    bottom: `${page.inset.bottomPct}%`,
    left: `${page.inset.leftPct}%`,
    padding: 0,
    margin: 0,
    border: 0,
    fontFamily: 'Georgia, "Times New Roman", "Noto Nastaliq Urdu", serif',
    fontSize: `${page.fontSizeCqw}cqw`,
    lineHeight: `${page.lineHeightCqw}cqw`,
    letterSpacing: '0.005em',
    transform: page.rotateDeg ? `rotate(${page.rotateDeg}deg)` : undefined,
    transformOrigin: 'center center',
    textShadow: page.inkHalo
      ? '0 0 6px rgba(252, 250, 245, 0.92), 0 0 2px rgba(252, 250, 245, 0.96)'
      : undefined,
  };

  return (
    <div
      className={
        fullPage
          ? 'mx-auto w-full sm:max-w-[760px]'
          : 'mx-auto w-full max-w-[460px]'
      }
    >
      <div
        className={`relative w-full overflow-hidden [container-type:inline-size] ${
          fullPage
            ? 'sm:rounded-2xl sm:shadow-[0_24px_60px_-24px_rgba(28,36,32,0.42)] sm:ring-1 sm:ring-black/10 dark:sm:ring-white/15'
            : 'rounded-2xl shadow-[0_18px_45px_-20px_rgba(28,36,32,0.38)] ring-1 ring-black/10 dark:ring-white/15'
        }`}
        style={{ aspectRatio: page.aspectRatio }}
      >
        <img
          src={page.imageSrc}
          alt={page.labelEn}
          draggable={false}
          className="block h-full w-full select-none object-cover"
        />

        {editable ? (
          <textarea
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            dir="auto"
            autoFocus
            spellCheck
            style={overlayStyle}
            className="absolute resize-none overflow-y-auto whitespace-pre-wrap break-words bg-transparent font-normal text-[#1B201D] caret-[#7A5C38] placeholder:text-[#4E5651]/60 focus:outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          />
        ) : (
          <div
            style={overlayStyle}
            dir="auto"
            className="absolute overflow-y-auto whitespace-pre-wrap break-words bg-transparent font-normal text-[#1B201D] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {value}
          </div>
        )}
      </div>
    </div>
  );
};
