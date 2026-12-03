import { useCallback, useEffect, useState } from 'react';
import en from '../data/i18n/en.json';
import hi from '../data/i18n/hi.json';
import pa from '../data/i18n/pa.json';
import { LanguageContext } from './useAppContexts';

const DICTIONARIES = { en, hi, pa };
const STORAGE_KEY = 'sc-lang';

function readStoredLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && DICTIONARIES[saved]) return saved;
    if (saved === '0') return 'en';
    if (saved === '1') return 'hi';
    if (saved === '2') return 'pa';
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function resolveKey(dict, key) {
  return key
    .split('.')
    .reduce(
      (acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined),
      dict
    );
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang) => {
    const normalized = DICTIONARIES[lang] ? lang : 'en';
    setLanguageState(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key, vars) => {
      const active = DICTIONARIES[language] || en;
      let text = resolveKey(active, key);
      if (text === undefined) {
        text = resolveKey(en, key);
      }
      if (typeof text !== 'string') return key;
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
        });
      }
      return text;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
