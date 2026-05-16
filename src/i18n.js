import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./i18n/en.json";
import hi from "./i18n/hi.json";
import bg from "./i18n/bg.json";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    bg: { translation: bg },
  },
  lng: "en", // Default language
  fallbackLng: "en", // Fallback language
  interpolation: { escapeValue: false },
});

export default i18n;
