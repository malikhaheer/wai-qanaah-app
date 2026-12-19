import React, { useEffect, useRef, useState } from 'react';
import { Fingerprint, Lock, ShieldCheck, X } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { getTrialPackTranslations } from '../trialPack/trialPackTranslations';
import { AppLanguage } from '../types/journal';
import {
  generatePrivacySalt,
  hashPrivacyPin,
  verifyPrivacyPin,
} from '../utils/privacyCrypto';

export type PrivacyPinModalMode = 'unlock' | 'setup' | 'change' | 'remove';

interface PrivacyPinModalProps {
  language: AppLanguage;
  mode: PrivacyPinModalMode | null;
  pinHash: string | null;
  pinSalt: string | null;
  biometricEnabled?: boolean;
  onBiometricUnlock?: () => Promise<boolean>;
  onClose: () => void;
  onUnlocked: () => void;
  onPinUpdated: (nextHash: string | null, nextSalt: string | null) => void;
}

export const PrivacyPinModal: React.FC<PrivacyPinModalProps> = ({
  language,
  mode,
  pinHash,
  pinSalt,
  biometricEnabled = false,
  onBiometricUnlock,
  onClose,
  onUnlocked,
  onPinUpdated,
}) => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const t = getTranslations(language);
  const tp = getTrialPackTranslations(language);

  useEffect(() => {
    if (!mode) return;
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setError('');
    setSubmitting(false);
    window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 60);
  }, [mode]);

  if (!mode) return null;

  const sanitizeDigits = (value: string) => value.replace(/\D/g, '').slice(0, 6);

  const title =
    mode === 'unlock'
      ? t.privacy.modalUnlockTitle
      : mode === 'setup'
        ? t.privacy.modalSetupTitle
        : mode === 'change'
          ? t.privacy.modalChangeTitle
          : t.privacy.modalRemoveTitle;

  const description =
    mode === 'unlock'
      ? t.privacy.modalUnlockDesc
      : mode === 'setup'
        ? t.privacy.modalSetupDesc
        : mode === 'change'
          ? t.privacy.modalChangeDesc
          : t.privacy.modalRemoveDesc;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'unlock') {
        if (!/^\d{4,6}$/.test(currentPin)) {
          setError(t.privacy.pinErrorFormat);
          return;
        }
        const ok = await verifyPrivacyPin(currentPin, pinHash, pinSalt);
        if (!ok) {
          setError(t.privacy.pinErrorWrong);
          setCurrentPin('');
          return;
        }
        onUnlocked();
        onClose();
        return;
      }

      if (mode === 'remove') {
        if (!/^\d{4,6}$/.test(currentPin)) {
          setError(t.privacy.pinErrorFormat);
          return;
        }
        const ok = await verifyPrivacyPin(currentPin, pinHash, pinSalt);
        if (!ok) {
          setError(t.privacy.pinErrorWrong);
          setCurrentPin('');
          return;
        }
        onPinUpdated(null, null);
        onClose();
        return;
      }

      if (mode === 'change') {
        if (!/^\d{4,6}$/.test(currentPin)) {
          setError(t.privacy.pinErrorFormat);
          return;
        }
        const ok = await verifyPrivacyPin(currentPin, pinHash, pinSalt);
        if (!ok) {
          setError(t.privacy.pinErrorWrong);
          setCurrentPin('');
          return;
        }
      }

      // setup or change new PIN validation
      if (!/^\d{4,6}$/.test(newPin)) {
        setError(t.privacy.pinErrorFormat);
        return;
      }
      if (newPin !== confirmPin) {
        setError(t.privacy.pinErrorMismatch);
        return;
      }

      const salt = generatePrivacySalt();
      const hash = await hashPrivacyPin(newPin, salt);
      onPinUpdated(hash, salt);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.privacy.pinErrorWrong
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-pin-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#111614]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] shadow-2xl dark:border-white/10 dark:bg-[#161C19]">
        <div className="flex items-start justify-between gap-3 border-b border-[#1C2420]/10 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5A4E82]/12 text-[#5A4E82] dark:bg-[#BEB0E8]/15 dark:text-[#BEB0E8]">
              {mode === 'setup' ? (
                <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2
                id="privacy-pin-modal-title"
                className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]"
              >
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          <p className="text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {description}
          </p>

          {(mode === 'unlock' || mode === 'change' || mode === 'remove') && (
            <div>
              <label
                htmlFor="privacy-current-pin"
                className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
              >
                {t.privacy.currentPinLabel}
              </label>
              <input
                ref={firstInputRef}
                id="privacy-current-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={currentPin}
                onChange={(e) => setCurrentPin(sanitizeDigits(e.target.value))}
                placeholder={t.privacy.pinPlaceholder}
                dir="ltr"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-4 py-2 text-center text-lg font-semibold tracking-[0.4em] tabular-nums text-[#1C2420] focus:border-[#5A4E82] focus:outline-none focus:ring-2 focus:ring-[#5A4E82]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#BEB0E8]"
              />
            </div>
          )}

          {(mode === 'setup' || mode === 'change') && (
            <>
              <div>
                <label
                  htmlFor="privacy-new-pin"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.privacy.newPinLabel}
                </label>
                <input
                  ref={mode === 'setup' ? firstInputRef : undefined}
                  id="privacy-new-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(sanitizeDigits(e.target.value))}
                  placeholder={t.privacy.pinPlaceholder}
                  dir="ltr"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-4 py-2 text-center text-lg font-semibold tracking-[0.4em] tabular-nums text-[#1C2420] focus:border-[#5A4E82] focus:outline-none focus:ring-2 focus:ring-[#5A4E82]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#BEB0E8]"
                />
              </div>

              <div>
                <label
                  htmlFor="privacy-confirm-pin"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.privacy.confirmPinLabel}
                </label>
                <input
                  id="privacy-confirm-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={6}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(sanitizeDigits(e.target.value))}
                  placeholder={t.privacy.pinPlaceholder}
                  dir="ltr"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-4 py-2 text-center text-lg font-semibold tracking-[0.4em] tabular-nums text-[#1C2420] focus:border-[#5A4E82] focus:outline-none focus:ring-2 focus:ring-[#5A4E82]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#BEB0E8]"
                />
              </div>
            </>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]"
            >
              {error}
            </p>
          )}

          {mode === 'unlock' && biometricEnabled && onBiometricUnlock && (
            <button
              type="button"
              onClick={() => {
                void onBiometricUnlock().then((ok) => {
                  if (ok) {
                    onUnlocked();
                    onClose();
                  } else {
                    setError(tp.biometric.verifyFailed);
                  }
                });
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#5A4E82]/30 bg-[#5A4E82]/[0.07] px-4 text-xs font-semibold text-[#5A4E82] hover:bg-[#5A4E82]/14 dark:border-[#BEB0E8]/30 dark:bg-[#BEB0E8]/[0.12] dark:text-[#BEB0E8]"
            >
              <Fingerprint className="h-4 w-4" aria-hidden="true" />
              <span>{tp.biometric.unlockWithBiometric}</span>
            </button>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl px-4 py-2 text-xs font-medium text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`min-h-[42px] rounded-xl px-5 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                mode === 'remove'
                  ? 'bg-[#8C3B32] hover:bg-[#752F28]'
                  : 'bg-[#5A4E82] hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]'
              }`}
            >
              {mode === 'unlock'
                ? t.privacy.unlockBtn
                : mode === 'remove'
                  ? t.privacy.removePinBtn
                  : t.actions.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
