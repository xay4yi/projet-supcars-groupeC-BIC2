import { sendJson } from "../../lib/api.js";
import { getBookingStatusLabels, formatDay } from "../../lib/format.js";
import { useLanguage, useTranslation } from "../../context/language.jsx";

export default function BookingList({ title, bookings, emptyText, onChange, showNotice }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const statusLabels = getBookingStatusLabels(language);
  async function cancel(booking) {
    try {
      await sendJson("PATCH", `/api/bookings/${booking.id}`, { status: "cancelled" });
      onChange();
      showNotice(t("Demande annulée. Tu la retrouves dans l'historique.", "Request cancelled. You can find it in your history."));
    } catch (error) {
      showNotice(error.message, true);
    }
  }

  return (
    <div>
      <div className="app-head">
        <h2>{title}</h2>
        <a className="app-button" href="./booking.html">
          {t("Demander une réservation", "Request a booking")}
        </a>
      </div>
      {bookings.length === 0 && <p className="app-muted">{emptyText}</p>}
      <div className="app-grid">
        {bookings.map((booking) => (
          <article className="app-card" key={booking.id}>
            <img src={booking.car_image_path || undefined} alt="" />
            <div>
              <h3>{booking.car_name}</h3>
              <p className="app-muted">
                {t(`Du ${formatDay(booking.start_date)} au ${formatDay(booking.end_date)} (retour non inclus)`, `From ${formatDay(booking.start_date, "medium", language)} to ${formatDay(booking.end_date, "medium", language)} (return date not included)`)}
              </p>
              <div className="app-actions">
                <span className="app-badge" data-status={booking.status}>
                  {statusLabels[booking.status]}
                </span>
                {booking.status === "pending" && (
                  <button
                    className="app-button app-button-secondary"
                    type="button"
                    onClick={() => cancel(booking)}
                  >
                    {t("Annuler la demande", "Cancel request")}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
