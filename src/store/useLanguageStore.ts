import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 'zh' | 'en' | 'ru';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'zh', // 默认中文
      setLanguage: (lang) => set({ language: lang }),
    }),
    {
      name: 'jinxiu-bobo-language-store',
    }
  )
);