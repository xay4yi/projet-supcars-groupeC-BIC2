import { useEffect, useState } from "react";
import AdminDashboard from "../components/admin/admin-dashboard.jsx";
import AppHeader from "../components/app-header.jsx";
import { useNotice } from "../hooks/use-notice.js";
import { adminFlagKey, fetchSession, sendJson } from "../lib/api.js";
import { usePage } from "../hooks/use-page.js";

const headerLinks = [
  ["./index.html", "Voir le site", "View site"],
  ["./catalogue.html", "Catalogue", "Catalogue"],
];

export default function AdminPage() {
  usePage("Administration - SupCars", "");

  const [admin, setAdmin] = useState(null);
  const [notice, showNotice] = useNotice();

  function leave() {
    localStorage.removeItem(adminFlagKey);
    window.location.href = "./account.html";
  }

  useEffect(() => {
    fetchSession()
      .then((session) => {
        if (!session || session.user.role !== "admin") return leave();
        localStorage.setItem(adminFlagKey, "1");
        setAdmin(session.user);
      })
      .catch(leave);
  }, []);

  async function logout() {
    try {
      await sendJson("POST", "/api/auth/logout");
      leave();
    } catch (error) {
      showNotice(error.message, true);
    }
  }

  return (
    <main className="app-shell">
      <AppHeader links={headerLinks} />
      {admin && (
        <AdminDashboard admin={admin} notice={notice} showNotice={showNotice} onLogout={logout} />
      )}
    </main>
  );
}
