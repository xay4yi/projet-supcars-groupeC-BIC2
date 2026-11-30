

import { useState } from "react";
import { formatMonth, mondayOffset, monthStart, toDay, weekdays } from "../lib/format.js";
import { useLanguage, useTranslation } from "../context/language.jsx";

export default function BookingCalendar({ unavailable, period, onChange, showNotice }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const [month, setMonth] = useState(() => monthStart());
  const today = toDay(new Date());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const days = Array.from({ length: dayCount }, (_unused, index) =>
    toDay(new Date(year, monthIndex, index + 1)),
  );
  const choosingReturnDay = Boolean(period.start) && !period.end;
  const isBooked = (day) =>
    unavailable.some((range) => range.start_date <= day && day < range.end_date);

  function selectDay(day) {
    showNotice("");
    if (!choosingReturnDay || day <= period.start) {
      if (!isBooked(day)) onChange({ start: day, end: "" });
    } else if (
      unavailable.some((range) => range.start_date < day && range.end_date > period.start)
    ) {
      showNotice(t("Cette période contient des dates indisponibles.", "This period includes unavailable dates."), true);
    } else {
      onChange({ start: period.start, end: day });
    }
  }

  return (
    <div className="booking-calendar">
      <div className="booking-calendar-head">
        <button
          className="app-button app-button-secondary"
          type="button"
          aria-label={t("Mois précédent", "Previous month")}
          onClick={() => setMonth(monthStart(month, -1))}
        >
          &lsaquo;
        </button>
        <strong>{formatMonth(month, language)}</strong>
        <button
          className="app-button app-button-secondary"
          type="button"
          aria-label={t("Mois suivant", "Next month")}
          onClick={() => setMonth(monthStart(month, 1))}
        >
          &rsaquo;
        </button>
      </div>
      <div className="booking-weekdays" aria-hidden="true">
        {(language === "en" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : weekdays).map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <div className="booking-days">
        {Array.from({ length: mondayOffset(month) }, (_unused, index) => (
          <span key={index} />
        ))}
        {days.map((day, index) => {
          const past = day < today;
          const booked = isBooked(day);
          const selected = period.end
            ? day >= period.start && day < period.end
            : day === period.start;
          const classes = [past ? "is-past" : booked ? "is-unavailable" : "is-available"];
          if (selected) classes.push("is-selected");
          if (day === period.end) classes.push("is-return");
          return (
            <button
              key={day}
              type="button"
              className={classes.join(" ")}
              disabled={past || (booked && !(choosingReturnDay && day > period.start))}
              onClick={() => selectDay(day)}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
