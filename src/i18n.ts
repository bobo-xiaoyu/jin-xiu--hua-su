import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

// 导入翻译资源
import zhTranslation from './locales/zh.json';
import enTranslation from './locales/en.json';
import ruTranslation from './locales/ru.json';

// 从 store 导入以同步语言变化
import { useLanguageStore } from './store/useLanguageStore';

// 资源定义
const resources = {
  zh: { translation: zhTranslation },
  en: { translation: enTranslation },
  ru: { translation: ruTranslation },
};

// 从 store 获取初始语言
const { language } = useLanguageStore.getState();

// 初始化 i18next
console.log(`🌐 i18n: 初始化，store语言: ${language}`);
i18next
  .use(initReactI18next)
  .init({
    resources,
    lng: language, // 使用 store 的语言作为初始语言
    fallbackLng: 'zh',
    interpolation: {
      escapeValue: false, // React 已经转义
    },
  }).then(() => {
    console.log(`🌐 i18n: 初始化完成，当前语言: ${i18next.language}`);
  });

// 导出 i18n 实例
export default i18next;

// 辅助函数：更新 i18next 语言以与 store 同步
export function syncI18nWithStore() {
  const { language } = useLanguageStore.getState();
  console.log(`🌐 syncI18nWithStore: 同步语言到 ${language}`);
  i18next.changeLanguage(language).then(() => {
    console.log(`🌐 syncI18nWithStore: 同步完成，当前语言: ${i18next.language}`);
  });
}

// 订阅 store 变化
useLanguageStore.subscribe(
  (state) => state.language,
  (language) => {
    console.log(`🌐 i18n: 语言变化，store语言: ${language}, i18next当前语言: ${i18next.language}`);
    i18next.changeLanguage(language).then(() => {
      console.log(`🌐 i18n: i18next语言已切换到: ${i18next.language}`);
    }).catch(err => {
      console.error('🌐 i18n: 切换语言失败:', err);
    });
  }
);