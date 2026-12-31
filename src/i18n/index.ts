import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import { AppLanguage, resources } from './resources';

/** Picks English or Spanish from the device locale. */
export function detectLanguage(): AppLanguage {
  const code = getLocales()[0]?.languageCode;
  return code === 'es' ? 'es' : 'en';
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: detectLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false }
  });
}

export default i18n;
