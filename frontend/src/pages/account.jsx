import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { LoginForm, RegisterForm, VerificationPanel } from "../components/account/auth-forms.jsx";
import CustomerDashboard from "../components/account/customer-dashboard.jsx";
import AppHeader from "../components/app-header.jsx";
import Notice from "../components/notice.jsx";
import Tabs from "../components/tabs.jsx";
import { useTranslation } from "../lib/translate.js";
import { useNotice } from "../hooks/use-notice.js";
import { usePage } from "../hooks/use-page.js";
import { fetchSession, sendJson } from "../lib/api.js";

export default function AccountPage() {
	const t = useTranslation();
	usePage(t("site.myAccountSupcars"), "");
	const visitorTabs = [
		["login", t("site.signIn")],
		["register", t("site.createAnAccount")],
	];

	const [view, setView] = useState("loading");
	const [user, setUser] = useState(null);
	const [tab, setTab] = useState("login");
	const [loginEmail, setLoginEmail] = useState("");
	const [pending, setPending] = useState(null);
	const [notice, showNotice] = useNotice();

	function showAccount(signedInUser) {
		setUser(signedInUser);
		setView("customer");
		showNotice("");
	}

	function showLogin(message = "", email = "") {
		setUser(null);
		setView("visitor");
		setTab("login");
		setLoginEmail(email);
		setPending(null);
		showNotice(message);
	}

	function showPendingVerification(email, password, message) {
		setPending({ email, password });
		showNotice(message);
	}

	useEffect(() => {
		fetchSession()
			.then((session) => {
				if (session) showAccount(session.user);
				else setView("visitor");
			})
			.catch((error) => {
				setView("visitor");
				showNotice(error.message, true);
			});
	}, []);

	async function logout() {
		try {
			await sendJson("POST", "/api/auth/logout");
			showLogin(t("site.youHaveSignedOut"));
		} catch (error) {
			showNotice(error.message, true);
		}
	}

	if (user?.role === "admin") return <Navigate to="/admin" replace />;

	return (
		<main className="app-shell">
			<AppHeader />
			<section className={view === "customer" ? "app-panel" : "app-panel app-narrow"}>
				<span className="app-eyebrow">{t("site.customerArea")}</span>
				<h1>{t("site.myAccount")}</h1>
				<p className="app-muted">
					{view === "customer"
						? t("site.trackYourBookingsAndManageYourPersonalInformation")
						: t("site.signInToRequestABookingAndTrackItsStatus")}
				</p>

				{view === "visitor" && (
					<div className="app-section">
						{pending === null ? (
							<>
								<Tabs
									label={t("site.chooseAnAction")}
									tabs={visitorTabs}
									active={tab}
									onChange={(name) => {
										setTab(name);
										showNotice("");
									}}
								/>
								{tab === "login" ? (
									<LoginForm
										key={loginEmail}
										initialEmail={loginEmail}
										onSignedIn={showAccount}
										onUnverified={(email, password) =>
											showPendingVerification(
												email,
												password,
												t("site.confirmYourEmailAddressBeforeSigningInEnterTheCodeYouRe")
											)
										}
										showNotice={showNotice}
									/>
								) : (
									<RegisterForm onRegistered={showPendingVerification} showNotice={showNotice} />
								)}
							</>
						) : (
							<VerificationPanel
								email={pending.email}
								password={pending.password}
								onVerified={(email) =>
									showLogin(t("site.emailAddressConfirmedYouCanNowSignIn"), email)
								}
								onBack={() => showLogin()}
								showNotice={showNotice}
							/>
						)}
						<Notice notice={notice} />
					</div>
				)}

				{view === "customer" && (
					<CustomerDashboard
						user={user}
						notice={notice}
						showNotice={showNotice}
						onUserSaved={setUser}
						onEmailChanged={(email) =>
							showLogin(t("site.emailAddressChangedSignInWithYourNewAddress"), email)
						}
						onDeleted={(count) =>
							showLogin(t("site.accountDeletedValue1BookingRequestSDeleted", { value1: count }))
						}
						onLogout={logout}
					/>
				)}
			</section>
		</main>
	);
}
