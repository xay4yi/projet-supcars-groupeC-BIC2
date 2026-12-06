import { Link } from "react-router-dom";
import { useLanguage, useTranslation } from "../../lib/translate.js";
import { sendJson } from "../../lib/api.js";
import { formatDay, getBookingStatusLabels } from "../../lib/format.js";

export default function BookingList({ title, bookings, emptyText, onChange, showNotice }) {
	const { language } = useLanguage();
	const t = useTranslation();
	const statusLabels = getBookingStatusLabels(language);
	async function cancel(booking) {
		try {
			await sendJson("PATCH", `/api/bookings/${booking.id}`, { status: "cancelled" });
			onChange();
			showNotice(t("site.requestCancelledYouCanFindItInYourHistory"));
		} catch (error) {
			showNotice(error.message, true);
		}
	}

	return (
		<div>
			<div className="app-head">
				<h2>{title}</h2>
				<Link className="app-button" to="/booking">
					{t("site.requestABooking")}
				</Link>
			</div>
			{bookings.length === 0 && <p className="app-muted">{emptyText}</p>}
			<div className="app-grid">
				{bookings.map((booking) => (
					<article className="app-card" key={booking.id}>
						<img src={booking.car_image_path || undefined} alt="" />
						<div>
							<h3>{booking.car_name}</h3>
							<p className="app-muted">
								{t("booking.periodShort", { value1: formatDay(booking.start_date, "medium", language), value2: formatDay(booking.end_date, "medium", language) })}
							</p>
							<div className="app-actions">
								<span className="app-badge" data-status={booking.status}>
									{statusLabels[booking.status]}
								</span>
								{booking.status === "pending" && (
									<button className="app-button app-button-secondary" type="button" onClick={() => cancel(booking)}>
										{t("site.cancelRequest")}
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
