import { useState } from "react";
import { useLanguage, useTranslation } from "../../lib/translate.js";
import { useFields } from "../../hooks/use-fields.js";
import { useNotice } from "../../hooks/use-notice.js";
import { useResource } from "../../hooks/use-resource.js";
import { sendJson } from "../../lib/api.js";
import { bookingStatusLabels, getBookingStatusLabels } from "../../lib/format.js";
import Notice from "../notice.jsx";

const statuses = Object.keys(bookingStatusLabels);

function BookingCard({ booking, onChange, showNotice }) {
	const { language } = useLanguage();
	const t = useTranslation();
	const labels = getBookingStatusLabels(language);
	const [startDate, setStartDate] = useState(booking.start_date);
	const [endDate, setEndDate] = useState(booking.end_date);
	const [status, setStatus] = useState(booking.status);
	const [adminNote, setAdminNote] = useState(booking.admin_note || "");
	const [busy, setBusy] = useState(false);

	async function save(newStatus) {
		setBusy(true);
		try {
			await sendJson("PATCH", "/api/admin/bookings/" + booking.id, {
				startDate: startDate,
				endDate: endDate,
				status: newStatus,
				adminNote: adminNote,
			});
			setStatus(newStatus);
			onChange();
			showNotice(t("site.bookingUpdated"));
		} catch (error) {
			showNotice(error.message, true);
		}
		setBusy(false);
	}

	return (
		<article className="app-box app-booking">
			<div className="app-head">
				<div>
					<h3>{booking.car_name}</h3>
					<p className="app-muted">
						{booking.customer_name} - {booking.customer_email}
						{booking.customer_phone ? " - " + booking.customer_phone : ""}
					</p>
				</div>
				<span className="app-badge" data-status={booking.status}>
					{labels[booking.status]}
				</span>
			</div>
			<div className="app-booking-fields">
				<div className="app-field">
					<label htmlFor={"start-" + booking.id}>{t("site.pickup")}</label>
					<input id={"start-" + booking.id} type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
				</div>
				<div className="app-field">
					<label htmlFor={"end-" + booking.id}>{t("site.returnDateNotIncluded")}</label>
					<input id={"end-" + booking.id} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
				</div>
				<div className="app-field">
					<label htmlFor={"status-" + booking.id}>{t("site.status")}</label>
					<select id={"status-" + booking.id} value={status} onChange={(event) => setStatus(event.target.value)}>
						{statuses.map((name) => (
							<option key={name} value={name}>
								{labels[name]}
							</option>
						))}
					</select>
				</div>
				<div className="app-field app-booking-note">
					<label htmlFor={"note-" + booking.id}>{t("site.internalNoteVisibleToAdmins")}</label>
					<textarea id={"note-" + booking.id} maxLength="2000" value={adminNote} onChange={(event) => setAdminNote(event.target.value)} />
				</div>
			</div>
			<div className="app-actions">
				<button className="app-button app-button-secondary" type="button" disabled={busy} onClick={() => save(status)}>
					{t("site.save")}
				</button>
				{booking.status === "pending" && (
					<button className="app-button" type="button" disabled={busy} onClick={() => save("confirmed")}>
						{t("site.confirm")}
					</button>
				)}
				{booking.status === "pending" && (
					<button className="app-button app-button-danger" type="button" disabled={busy} onClick={() => save("rejected")}>
						{t("site.reject")}
					</button>
				)}
			</div>
		</article>
	);
}

export default function BookingsList({ version, onChange }) {
	const { language } = useLanguage();
	const t = useTranslation();
	const labels = getBookingStatusLabels(language);
	const [notice, showNotice] = useNotice();
	const [filters, field] = useFields({ search: "", status: "", from: "", to: "" });

	const query = new URLSearchParams();
	for (const name of ["search", "status", "from", "to"]) {
		if (filters[name]) query.set(name, filters[name]);
	}
	const result = useResource("/api/admin/bookings?" + query, version, showNotice);
	const bookings = result ? result.bookings : [];

	return (
		<section>
			<h2>{t("site.requestsAndRentals")}</h2>
			<div className="app-form-grid app-admin-filters">
				<div className="app-field">
					<label htmlFor="booking-search">{t("site.searchBookings")}</label>
					<input id="booking-search" type="search" maxLength="100" placeholder={t("site.customerEmailOrCar")} {...field("search")} />
				</div>
				<div className="app-field">
					<label htmlFor="booking-status-filter">{t("site.status")}</label>
					<select id="booking-status-filter" {...field("status")}>
						<option value="">{t("site.allStatuses")}</option>
						{statuses.map((name) => (
							<option key={name} value={name}>
								{labels[name]}
							</option>
						))}
					</select>
				</div>
				<div className="app-field">
					<label htmlFor="booking-from-filter">{t("site.startsOnOrAfter")}</label>
					<input id="booking-from-filter" type="date" {...field("from")} />
				</div>
				<div className="app-field">
					<label htmlFor="booking-to-filter">{t("site.startsOnOrBefore")}</label>
					<input id="booking-to-filter" type="date" {...field("to")} />
				</div>
			</div>
			<Notice notice={notice} />
			{result && bookings.length === 0 && <p className="app-muted">{t("site.noRequests")}</p>}
			<div className="app-list">
				{bookings.map((booking) => (
					<BookingCard key={booking.id} booking={booking} onChange={onChange} showNotice={showNotice} />
				))}
			</div>
		</section>
	);
}
