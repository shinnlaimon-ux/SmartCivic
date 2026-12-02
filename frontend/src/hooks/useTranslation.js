import { useLanguage } from '../context/useAppContexts';

export function useTranslation() {
  return useLanguage();
}
