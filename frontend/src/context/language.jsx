import { createContext, useContext, useState } from "react";

const storageKey = "supcars.language";
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const saved = localStorage.getItem(storageKey);
  const [language, setLanguageState] = useState(saved === "en" ? "en" : "fr");

  function setLanguage(language) {
    if (language !== "fr" && language !== "en") throw new Error("Unsupported language: " + language);
    localStorage.setItem(storageKey, language);
    setLanguageState(language);
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useTranslation() {
  const { language } = useLanguage();
  return (french, english) => (language === "en" ? english : french);
}
