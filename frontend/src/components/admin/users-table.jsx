import { useState } from "react";
import { useLanguage, useTranslation } from "../../context/language.jsx";
import { useNotice } from "../../hooks/use-notice.js";
import { useResource } from "../../hooks/use-resource.js";
import { request, sendJson } from "../../lib/api.js";
import Notice from "../notice.jsx";

const registeredOn = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
const englishRegisteredOn = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function accountStatus(user, t) {
  if (user.disabled_at) return t("Désactivé", "Disabled");
  return user.email_verified_at ? t("Actif", "Active") : t("E-mail non confirmé", "Email not confirmed");
}

function UserRow({ user, own, onChange, showNotice }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const [busy, setBusy] = useState(false);

  async function run(action, message) {
    setBusy(true);
    try {
      await action();
      onChange();
      showNotice(message);
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      setBusy(false);
    }
  }

  const update = (changes, message) =>
    run(() => sendJson("PATCH", `/api/admin/users/${user.id}`, changes), message);

  function remove() {
    const question = t(`Supprimer définitivement le compte de ${user.name} et ses ${user.booking_count} réservation(s) ?`, `Permanently delete ${user.name}'s account and ${user.booking_count} booking(s)?`);
    if (!window.confirm(question)) return;
    run(() => request(`/api/admin/users/${user.id}`, { method: "DELETE" }), t("Compte supprimé.", "Account deleted."));
  }

  return (
    <tr>
      <td>
        {user.name}
        <br />
        <small className="app-muted">{[user.email, user.phone].filter(Boolean).join(" - ")}</small>
      </td>
      <td>{(language === "en" ? englishRegisteredOn : registeredOn).format(new Date(user.created_at))}</td>
      <td>{user.booking_count}</td>
      <td>
        <select
          aria-label={t(`Rôle de ${user.name}`, `Role of ${user.name}`)}
          value={user.role}
          disabled={own || busy}
          onChange={(event) => update({ role: event.target.value }, t("Rôle mis à jour.", "Role updated."))}
        >
          <option value="customer">{t("Client", "Customer")}</option>
          <option value="admin">{t("Administrateur", "Administrator")}</option>
        </select>
      </td>
      <td>
        <span className="app-badge">{accountStatus(user, t)}</span>
      </td>
      <td>
        {own ? (
          <small className="app-muted">{t("Ton compte", "Your account")}</small>
        ) : (
          <>
            <button
              className="app-button app-button-secondary"
              type="button"
              disabled={busy}
              onClick={() =>
                update(
                  { active: Boolean(user.disabled_at) },
                  user.disabled_at ? t("Compte réactivé.", "Account reactivated.") : t("Compte désactivé.", "Account disabled."),
                )
              }
            >
              {user.disabled_at ? t("Réactiver", "Reactivate") : t("Désactiver", "Disable")}
            </button>
            <button
              className="app-button app-button-danger"
              type="button"
              disabled={busy}
              onClick={remove}
            >
              {t("Supprimer", "Delete")}
            </button>
          </>
        )}
      </td>
    </tr>
  );
}

export default function UsersTable({ version, onChange, currentUserId }) {
  const t = useTranslation();
  const [notice, showNotice] = useNotice();
  const [search, setSearch] = useState("");
  const result = useResource("/api/admin/users", version, showNotice);

  const wanted = search.trim().toLowerCase();
  const allUsers = result ? result.users : [];
  const users = allUsers.filter((user) =>
    `${user.name} ${user.email} ${user.phone || ""}`.toLowerCase().includes(wanted),
  );

  return (
    <section>
      <h2>{t("Utilisateurs enregistrés", "Registered users")}</h2>
      <div className="app-form-grid app-admin-filters">
        <div className="app-field">
          <label htmlFor="user-search">{t("Rechercher un utilisateur", "Search users")}</label>
          <input
            id="user-search"
            type="search"
            maxLength="100"
            placeholder={t("Nom, e-mail ou téléphone...", "Name, email or phone...")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      <Notice notice={notice} />
      <div className="app-table-wrap">
        <table className="app-table">
          <thead>
            <tr>
              <th>{t("Utilisateur", "User")}</th>
              <th>{t("Inscription", "Registered")}</th>
              <th>{t("Réservations", "Bookings")}</th>
              <th>{t("Rôle", "Role")}</th>
              <th>{t("Compte", "Account")}</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                own={user.id === currentUserId}
                onChange={onChange}
                showNotice={showNotice}
              />
            ))}
            {result && users.length === 0 && (
              <tr>
                <td colSpan="6">{t("Aucun utilisateur.", "No users.")}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
