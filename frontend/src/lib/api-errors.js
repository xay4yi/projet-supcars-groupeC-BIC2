import fr from "../data/locales/fr.json";
import { translate } from "./translate.js";

// The API currently sends French messages rather than stable error codes.
const errorKeys = new Map(Object.entries(fr).filter(([key]) => key.startsWith("api.")).map(([key, message]) => [message, key]));

export function translateApiError(message, language) {
	const key = errorKeys.get(message);
	return key ? translate(language, key) : message;
}
