import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function LanguageSelector({ style }) {
  const { language, setLanguage } = useTranslation();
  const { config } = useData();
  const languages = config?.languages || [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  ];

  return (
    <select
      className="f"
      style={style || { width: 118 }}
      aria-label="Language"
      value={language}
      onChange={(e) => setLanguage(e.target.value)}
    >
      {languages.map((item) => (
        <option key={item.code} value={item.code}>
          {item.label}
        </option>
      ))}
    </select>
  );
}
