import { useEffect, useState } from "react";
import { useLanguage, useTranslation } from "../../context/language.jsx";
import { sendJson } from "../../lib/api.js";
import { hasTranslation, translateText } from "../../lib/translate.js";

const translations = new Map();
const cacheLimit = 500;
const measurement = /^[\d\s.,+\-]+(?:km\/h|km|kw|hp|ch|cv|s|l|kg|nm)?$/i;

export default function VehicleText({ text }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const value = String(text);
  const known = hasTranslation(value) || measurement.test(value);
  const key = JSON.stringify([value, language]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (known) return undefined;
    let active = true;
    if (!translations.has(key)) {
      const request = sendJson("POST", "/api/public/car-translation", { text: value, language })
        .then((response) => {
          if (typeof response.translatedText !== "string" || !response.translatedText.trim()) {
            throw new Error("Invalid translation response");
          }
          return response.translatedText;
        })
        .catch((error) => {
          if (translations.get(key) === request) translations.delete(key);
          throw error;
        });
      translations.set(key, request);
      if (translations.size > cacheLimit) translations.delete(translations.keys().next().value);
    }
    translations.get(key)
      .then((translated) => {
        if (active) setResult({ key, translated, error: false });
      })
      .catch((error) => {
        console.error("Vehicle translation failed:", error);
        if (active) setResult({ key, translated: value, error: true });
      });
    return () => { active = false; };
  }, [known, key, value, language]);

  if (known) return <span data-no-translate>{translateText(value, language)}</span>;
  if (!result || result.key !== key) {
    return (
      <span data-no-translate aria-busy="true">
        {value}
        <small> ({t("Traduction en cours…", "Translating…")})</small>
      </span>
    );
  }
  return (
    <span data-no-translate>
      {result.translated}
      {result.error && <small> ({t("traduction indisponible", "translation unavailable")})</small>}
    </span>
  );
}
