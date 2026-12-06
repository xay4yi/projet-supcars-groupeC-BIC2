import { translate } from "./translate.js";

const mediumDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC",
});
const englishMediumDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const englishLongDate = new Intl.DateTimeFormat("en-US", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC",
});

const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });
const englishMonthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export function getWeekdays(language) {
	return Array.from({ length: 7 }, (_, index) => translate(language, `calendar.day${index + 1}`));
}

export function formatDay(day, style = "medium", language = "fr") {
	const formatter = language === "en" ? (style === "long" ? englishLongDate : englishMediumDate) : style === "long" ? longDate : mediumDate;
	return formatter.format(new Date(`${day}T00:00:00Z`));
}

export function formatMonth(date, language = "fr") {
	return (language === "en" ? englishMonthName : monthName).format(date);
}

export function monthStart(date = new Date(), offset = 0) {
	return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function mondayOffset(month) {
	return (month.getDay() + 6) % 7;
}

export function toDay(date) {
	const pad = (value) => String(value).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const bookingStatusLabels = {
	pending: "booking.statusPending",
	confirmed: "booking.statusConfirmed",
	rejected: "booking.statusRejected",
	cancelled: "booking.statusCancelled",
	completed: "booking.statusCompleted",
};

export function getBookingStatusLabels(language) {
	return Object.fromEntries(Object.entries(bookingStatusLabels).map(([status, key]) => [status, translate(language, key)]));
}
