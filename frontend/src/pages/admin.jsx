import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import AdminDashboard from "../components/admin/admin-dashboard.jsx";
import AppHeader from "../components/app-header.jsx";
import { useTranslation } from "../lib/translate.js";
import { useNotice } from "../hooks/use-notice.js";
import { usePage } from "../hooks/use-page.js";
import { adminFlagKey, fetchSession, sendJson } from "../lib/api.js";

const headerLinks = [
	["/", "navigation.viewSite"],
	["/catalogue", "navigation.catalogue"],
];

export default function AdminPage() {
	const t = useTranslation();
	usePage(t("site.administrationTitle"), "");

	const [admin, setAdmin] = useState(null);
	const [notice, showNotice] = useNotice();

	function leave() {
		localStorage.removeItem(adminFlagKey);
		setAdmin(false);
	}

	useEffect(() => {
		let active = true;
		fetchSession()
			.then((session) => {
				if (!active) return;
				if (!session || session.user.role !== "admin") return leave();
				localStorage.setItem(adminFlagKey, "1");
				setAdmin(session.user);
			})
			.catch(() => {
				if (active) leave();
			});
		return () => {
			active = false;
		};
	}, []);

	async function logout() {
		try {
			await sendJson("POST", "/api/auth/logout");
			leave();
		} catch (error) {
			showNotice(error.message, true);
		}
	}

	if (admin === false) return <Navigate to="/account" replace />;

	return (
		<main className="app-shell">
			<AppHeader links={headerLinks} />
			{admin && <AdminDashboard admin={admin} notice={notice} showNotice={showNotice} onLogout={logout} />}
		</main>
	);
}
