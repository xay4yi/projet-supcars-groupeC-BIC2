import { useState } from "react";
import { useLanguage, useTranslation } from "../../context/language.jsx";
import { useNotice } from "../../hooks/use-notice.js";
import { useResource } from "../../hooks/use-resource.js";
import {
  getBookingStatusLabels,
  formatMonth,
  mondayOffset,
  monthStart,
  toDay,
  weekdays,
} from "../../lib/format.js";
import Notice from "../notice.jsx";

const gridDayCount = 42;

export default function AdminCalendar({ version }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const statusLabels = getBookingStatusLabels(language);
  const [month, setMonth] = useState(() => monthStart());
  const [notice, showNotice] = useNotice();
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstGridDay = 1 - mondayOffset(month);
  const days = Array.from(
    { length: gridDayCount },
    (_unused, index) => new Date(year, monthIndex, firstGridDay + index),
  );
  const from = toDay(days[0]);
  const to = toDay(new Date(year, monthIndex, firstGridDay + gridDayCount));
  const result = useResource(`/api/admin/calendar?from=${from}&to=${to}`, version, showNotice);
  const bookings = result ? result.bookings : [];

  function showMonth(offset) {
    showNotice("");
    setMonth(monthStart(month, offset));
  }

  return (
    <section className="app-section">
      <div className="app-head">
        <h2>{t("Calendrier des réservations", "Booking calendar")}</h2>
        <div className="app-actions">
          <button
            className="app-button app-button-secondary"
            type="button"
            aria-label={t("Mois précédent", "Previous month")}
            onClick={() => showMonth(-1)}
          >
            &larr;
          </button>
          <strong aria-live="polite">{formatMonth(month, language)}</strong>
          <button
            className="app-button app-button-secondary"
            type="button"
            aria-label={t("Mois suivant", "Next month")}
            onClick={() => showMonth(1)}
          >
            &rarr;
          </button>
        </div>
      </div>
      <Notice notice={notice} />
      <div className="app-calendar" aria-label={t("Calendrier mensuel", "Monthly calendar")}>
        {(language === "en" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : weekdays).map((weekday) => (
          <strong className="app-calendar-weekday" key={weekday}>
            {weekday}
          </strong>
        ))}
        {days.map((date) => {
          const day = toDay(date);
          return (
            <section
              className={`app-calendar-day${date.getMonth() === monthIndex ? "" : " is-outside-month"}`}
              key={day}
            >
              <strong>{date.getDate()}</strong>
              {bookings
                .filter((booking) => booking.start_date <= day && day < booking.end_date)
                .map((booking) => (
                  <div
                    className={`app-calendar-event is-${booking.status}`}
                    key={booking.id}
                    title={`${booking.car_name} - ${booking.customer_name} (${statusLabels[booking.status]})`}
                  >
                    {`${booking.car_name} - ${booking.customer_name}`}
                  </div>
                ))}
            </section>
          );
        })}
      </div>
    </section>
  );
}
