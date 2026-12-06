import { useState } from "react";
import { useTranslation } from "../../lib/translate.js";
import { useResource } from "../../hooks/use-resource.js";
import Notice from "../notice.jsx";
import Tabs from "../tabs.jsx";
import { DeleteAccountForm, EmailChangeForm, ProfileForm } from "./account-settings.jsx";
import BookingList from "./booking-list.jsx";

const currentStatuses = ["pending", "confirmed"];

export default function CustomerDashboard({ user, notice, showNotice, onUserSaved, onEmailChanged, onDeleted, onLogout }) {
	const t = useTranslation();
	const [tab, setTab] = useState("current");
	const [version, setVersion] = useState(0);
	const result = useResource("/api/bookings", version, showNotice);
	const bookings = result ? result.bookings : [];
	const current = bookings.filter((booking) => currentStatuses.includes(booking.status));
	const past = bookings.filter((booking) => !currentStatuses.includes(booking.status));
	const count = (list) => (result ? ` (${list.length})` : "");
	const tabs = [
		["current", t("site.currentBookings") + count(current)],
		["history", t("site.history") + count(past)],
		["profile", t("site.myProfile")],
		["security", t("site.security")],
	];

	function changeTab(name) {
		setTab(name);
		showNotice("");
	}

	return (
		<section className="app-section">
			<div className="app-head">
				<div>
					<h2>
						{t("site.hello")} {user.name}
					</h2>
					<p className="app-muted">{user.email}</p>
				</div>
				<button className="app-button app-button-secondary" type="button" onClick={onLogout}>
					{t("site.signOut")}
				</button>
			</div>
			<Tabs label={t("site.accountSections")} tabs={tabs} active={tab} onChange={changeTab} />
			<Notice notice={notice} />
			{tab === "current" && result && (
				<BookingList
					title={t("site.currentBookings")}
					bookings={current}
					emptyText={t("site.youHaveNoCurrentBookings")}
					onChange={() => setVersion(version + 1)}
					showNotice={showNotice}
				/>
			)}
			{tab === "history" && result && (
				<BookingList
					title={t("site.history")}
					bookings={past}
					emptyText={t("site.thereAreNoCompletedCancelledOrRejectedBookingsYet")}
				/>
			)}
			{tab === "profile" && <ProfileForm user={user} onSaved={onUserSaved} showNotice={showNotice} />}
			{tab === "security" && (
				<div className="app-grid">
					<EmailChangeForm user={user} onChanged={onEmailChanged} showNotice={showNotice} />
					<DeleteAccountForm onDeleted={onDeleted} showNotice={showNotice} />
				</div>
			)}
		</section>
	);
}
