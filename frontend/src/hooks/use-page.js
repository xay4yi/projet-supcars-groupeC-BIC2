import { useEffect } from "react";
import { useLanguage } from "../lib/translate.js";

export function usePage(title, bodyClass) {
	const { language } = useLanguage();

	useEffect(() => {
		document.title = title;
		document.documentElement.lang = language;
		document.body.className = bodyClass;
	}, [title, bodyClass, language]);
}
