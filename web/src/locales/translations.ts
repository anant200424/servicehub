import { en } from './en';
import { hi } from './hi';

export type LanguageMode = 'en' | 'hi';

export const translations: Record<LanguageMode, Record<string, string>> = {
  en,
  hi,
};

export { en, hi };
