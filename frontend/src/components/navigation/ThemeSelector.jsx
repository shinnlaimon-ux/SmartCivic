import { useTheme } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

const THEME_OPTIONS = [
  { value: 'dark', labelKey: 'profile.dark', fallback: 'Dark' },
  { value: 'light', labelKey: 'profile.light', fallback: 'Light' },
  { value: 'matcha', labelKey: null, fallback: 'Matcha' },
  { value: 'lavendar', labelKey: null, fallback: 'Lavendar' },
  { value: 'summer', labelKey: null, fallback: 'Summer' },
];

export function ThemeSelector({ style }) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  return (
    <select
      className="f"
      style={style || { width: 122 }}
      aria-label={t('nav.theme')}
      value={theme}
      onChange={(e) => setTheme(e.target.value)}
    >
      {THEME_OPTIONS.map((item) => (
        <option key={item.value} value={item.value}>
          {item.labelKey ? t(item.labelKey) : item.fallback}
        </option>
      ))}
    </select>
  );
}
