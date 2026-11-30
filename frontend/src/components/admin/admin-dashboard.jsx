import { useState } from "react";
import { useTranslation } from "../../context/language.jsx";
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
  const pending = stats && stats.pendingBookings ? ` (${stats.pendingBookings} ${t("en attente", "pending")})` : "";
  const tabs = [
    ["overview", t("Tableau de bord", "Dashboard")],
    ["cars", t("Voitures", "Cars") + (stats ? ` (${stats.totalCars})` : "")],
    ["bookings", t("Réservations", "Bookings") + pending],
    ["users", t("Utilisateurs", "Users")],
    ["messages", "Messages" + (stats ? ` (${stats.totalMessages})` : "")],
  ];

  return (
    <section className="app-panel">
      <span className="app-eyebrow">Administration</span>
      <h1>{t("Espace admin", "Admin area")}</h1>
      <p className="app-muted">
        {t("Gère les voitures, les réservations, les utilisateurs et les messages.", "Manage cars, bookings, users and messages.")}
      </p>
      <div className="app-section">
        <div className="app-head">
          <div>
            <h2>{t("Bonjour", "Hello")} {admin.name}</h2>
            <p className="app-muted">{admin.email}</p>
          </div>
          <button className="app-button app-button-secondary" type="button" onClick={onLogout}>
            {t("Se déconnecter", "Sign out")}
          </button>
        </div>
        <Tabs label={t("Sections de l'administration", "Administration sections")} tabs={tabs} active={tab} onChange={setTab} />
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
