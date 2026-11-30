import { useEffect } from "react";
import { useLanguage } from "../context/language.jsx";
import { translateText } from "../lib/translate.js";

// Sets the title of the browser tab and the CSS class of the page background.
export function usePage(title, bodyClass) {
  const { language } = useLanguage();

  useEffect(() => {
    document.title = translateText(title, language);
    document.documentElement.lang = language;
    document.body.className = bodyClass;
  }, [title, bodyClass, language]);
}
