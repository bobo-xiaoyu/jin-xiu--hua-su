import { useLanguageStore, Language } from '../../store/useLanguageStore';
import { useTranslation } from 'react-i18next';

const languageOptions: { code: Language; label: string; displayText: string; flag: string }[] = [
  { code: 'zh', label: '中文', displayText: 'CN', flag: '🇨🇳' },
  { code: 'en', label: 'English', displayText: 'EN', flag: '🇺🇸' },
  { code: 'ru', label: 'Русский', displayText: 'RU', flag: '🇷🇺' },
];

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguageStore();
  const { t } = useTranslation();

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <div style={{ display: 'flex', gap: '2px', background: '#F5E6D3', borderRadius: '20px', padding: '3px' }}>
      {languageOptions.map((option) => (
        <button
          key={option.code}
          onClick={() => handleLanguageChange(option.code)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2px',
            padding: '3px 5px',
            borderRadius: '12px',
            border: 'none',
            background: language === option.code ? '#8B4513' : 'transparent',
            color: language === option.code ? '#FFF' : '#8B4513',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 'bold',
            transition: 'all 0.2s',
            minWidth: '40px',
          }}
          title={option.label}
        >
          <span>{option.flag}</span>
          <span>{option.displayText}</span>
        </button>
      ))}
    </div>
  );
}