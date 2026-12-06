import { useState } from "react";
import { useTranslation } from "../../lib/translate.js";
import { useResource } from "../../hooks/use-resource.js";
import Notice from "../notice.jsx";
import Tabs from "../tabs.jsx";
import AdminCalendar from "./admin-calendar.jsx";
import AdminStats from "./admin-stats.jsx";
import BookingsList from "./bookings-list.jsx";
import FleetSection from "./fleet-section.jsx";
import MessagesTable from "./messages-table.jsx";
import UsersTable from "./users-table.jsx";

export default function AdminDashboard({ admin, notice, showNotice, onLogout }) {
	const t = useTranslation();
	const [tab, setTab] = useState("overview");
	const [version, setVersion] = useState(0);
	const reload = () => setVersion(version + 1);
	const result = useResource("/api/admin/dashboard", version, showNotice);
	const stats = result ? result.dashboard : null;
	const pending = stats && stats.pendingBookings ? ` (${stats.pendingBookings} ${t("site.pending")})` : "";
	const tabs = [
		["overview", t("site.dashboard")],
		["cars", t("site.cars2") + (stats ? ` (${stats.totalCars})` : "")],
		["bookings", t("site.bookings") + pending],
		["users", t("site.users")],
		["messages", t("common.messages") + (stats ? ` (${stats.totalMessages})` : "")],
	];

	return (
		<section className="app-panel">
			<span className="app-eyebrow">{t("common.administration")}</span>
			<h1>{t("site.adminArea")}</h1>
			<p className="app-muted">{t("site.manageCarsBookingsUsersAndMessages")}</p>
			<div className="app-section">
				<div className="app-head">
					<div>
						<h2>
							{t("site.hello")} {admin.name}
						</h2>
						<p className="app-muted">{admin.email}</p>
					</div>
					<button className="app-button app-button-secondary" type="button" onClick={onLogout}>
						{t("site.signOut")}
					</button>
				</div>
				<Tabs label={t("site.administrationSections")} tabs={tabs} active={tab} onChange={setTab} />
				<Notice notice={notice} />
				<div hidden={tab !== "overview"}>
					<AdminStats stats={stats} />
					<AdminCalendar version={version} />
				</div>
				<div hidden={tab !== "cars"}>
					<FleetSection version={version} onChange={reload} />
				</div>
				<div hidden={tab !== "bookings"}>
					<BookingsList version={version} onChange={reload} />
				</div>
				<div hidden={tab !== "users"}>
					<UsersTable version={version} onChange={reload} currentUserId={admin.id} />
				</div>
				<div hidden={tab !== "messages"}>
					<MessagesTable version={version} onChange={reload} />
				</div>
			</div>
		</section>
	);
}
