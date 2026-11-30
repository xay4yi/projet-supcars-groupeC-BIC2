import { useState } from "react";
import { useResource } from "../../hooks/use-resource.js";
import { useTranslation } from "../../context/language.jsx";
import Notice from "../notice.jsx";
import Tabs from "../tabs.jsx";
import { DeleteAccountForm, EmailChangeForm, ProfileForm } from "./account-settings.jsx";
import BookingList from "./booking-list.jsx";

const currentStatuses = ["pending", "confirmed"];

export default function CustomerDashboard({
  user,
  notice,
  showNotice,
  onUserSaved,
  onEmailChanged,
  onDeleted,
  onLogout,
}) {
  const t = useTranslation();
  const [tab, setTab] = useState("current");
  const [version, setVersion] = useState(0);
  const result = useResource("/api/bookings", version, showNotice);
  const bookings = result ? result.bookings : [];
  const current = bookings.filter((booking) => currentStatuses.includes(booking.status));
  const past = bookings.filter((booking) => !currentStatuses.includes(booking.status));
  const count = (list) => (result ? ` (${list.length})` : "");
  const tabs = [
    ["current", t("Réservations en cours", "Current bookings") + count(current)],
    ["history", t("Historique", "History") + count(past)],
    ["profile", t("Mon profil", "My profile")],
    ["security", t("Sécurité", "Security")],
  ];

  function changeTab(name) {
    setTab(name);
    showNotice("");
  }

  return (
    <section className="app-section">
      <div className="app-head">
        <div>
          <h2>{t("Bonjour", "Hello")} {user.name}</h2>
          <p className="app-muted">{user.email}</p>
        </div>
        <button className="app-button app-button-secondary" type="button" onClick={onLogout}>
          {t("Se déconnecter", "Sign out")}
        </button>
      </div>
      <Tabs label={t("Sections du compte", "Account sections")} tabs={tabs} active={tab} onChange={changeTab} />
      <Notice notice={notice} />
      {tab === "current" && result && (
        <BookingList
          title={t("Réservations en cours", "Current bookings")}
          bookings={current}
          emptyText={t("Tu n'as aucune réservation en cours.", "You have no current bookings.")}
          onChange={() => setVersion(version + 1)}
          showNotice={showNotice}
        />
      )}
      {tab === "history" && result && (
        <BookingList
          title={t("Historique", "History")}
          bookings={past}
          emptyText={t("Aucune réservation terminée, annulée ou refusée pour le moment.", "There are no completed, cancelled or rejected bookings yet.")}
        />
      )}
      {tab === "profile" && (
        <ProfileForm user={user} onSaved={onUserSaved} showNotice={showNotice} />
      )}
      {tab === "security" && (
        <div className="app-grid">
          <EmailChangeForm user={user} onChanged={onEmailChanged} showNotice={showNotice} />
          <DeleteAccountForm onDeleted={onDeleted} showNotice={showNotice} />
        </div>
      )}
    </section>
  );
}
