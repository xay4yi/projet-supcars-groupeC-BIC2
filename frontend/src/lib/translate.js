import { useSyncExternalStore } from "react";
import fr from "../data/locales/fr.json";
import en from "../data/locales/en.json";

const storageKey = "supcars.language";
const listeners = new Set();
const getLanguage = () => typeof localStorage !== "undefined" && localStorage.getItem(storageKey) === "en" ? "en" : "fr";

function subscribe(listener) {
	listeners.add(listener);
	const onStorage = (event) => { if (event.key === storageKey || event.key === null) listener(); };
	window.addEventListener("storage", onStorage);
	return () => {
		listeners.delete(listener);
		window.removeEventListener("storage", onStorage);
	};
}

export function setLanguage(language) {
	if (language !== "fr" && language !== "en") throw new Error("Unsupported language: " + language);
	localStorage.setItem(storageKey, language);
	for (const listener of listeners) listener();
}

export function useLanguage() {
	const language = useSyncExternalStore(subscribe, getLanguage, () => "fr");
	return { language, setLanguage };
}

export function useTranslation() {
	const { language } = useLanguage();
	return (key, values) => translate(language, key, values);
}

const dictionaries = { fr, en };
const vehicleTerms = new Map();
for (const key of Object.keys(en)) {
	if (!vehicleTerms.has(en[key])) vehicleTerms.set(en[key], key);
	if (!vehicleTerms.has(fr[key])) vehicleTerms.set(fr[key], key);
}

export function translate(language, key, values = {}) {
	const text = dictionaries[language]?.[key] ?? fr[key] ?? key;
	return text.replace(/\{(\w+)\}/g, (match, name) => (Object.hasOwn(values, name) ? String(values[name]) : match));
}

export function hasTranslation(text) {
	return vehicleTerms.has(text);
}

export function translateText(text, language) {
	return hasTranslation(text) ? translate(language, vehicleTerms.get(text)) : text;
}
