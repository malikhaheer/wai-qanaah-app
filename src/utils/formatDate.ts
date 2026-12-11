import { AppLanguage } from '../types/journal';

export function formatEntryDate(isoDate: string, language: AppLanguage = 'en'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(language === 'ur' ? 'ur-PK' : undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatEntryDateTime(isoDate: string, language: AppLanguage = 'en'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(language === 'ur' ? 'ur-PK' : undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTodayHeading(date: Date, language: AppLanguage = 'en'): string {
  return date.toLocaleDateString(language === 'ur' ? 'ur-PK' : undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
