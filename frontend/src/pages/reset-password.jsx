import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/app-header.jsx";
import Notice from "../components/notice.jsx";
import { useLanguage, useTranslation } from "../lib/translate.js";
import { useFields } from "../hooks/use-fields.js";
import { useNotice } from "../hooks/use-notice.js";
import { usePage } from "../hooks/use-page.js";
import { sendJson } from "../lib/api.js";

export default function ResetPasswordPage() {
	const { language } = useLanguage();
	const t = useTranslation();
	usePage(t("site.newPasswordSupcars"), "");

	const [token, setToken] = useState(null);
	const [done, setDone] = useState(false);
	const [values, field] = useFields({ password: "", confirm: "" });
	const [busy, setBusy] = useState(false);
	const [notice, showNotice] = useNotice();

	useEffect(() => {
		const linkToken = new URLSearchParams(window.location.search).get("token") || "";
		setToken(linkToken);
		if (!linkToken) showNotice(t("api.thisLinkIsInvalidOrHasExpired"), true);
	}, [showNotice, language]);

	async function submit(event) {
		event.preventDefault();
		if (values.password !== values.confirm) {
			showNotice(t("site.thePasswordsDoNotMatch"), true);
			return;
		}
		setBusy(true);
		try {
			await sendJson("POST", "/api/auth/reset-password", { token, password: values.password });
			setDone(true);
			showNotice(t("site.yourPasswordHasBeenChangedSuccessfully"));
		} catch (error) {
			showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	return (
		<main className="app-shell">
			<AppHeader />
			<section className="app-panel app-narrow">
				<span className="app-eyebrow">{t("site.customerArea")}</span>
				<h1>{t("site.newPassword")}</h1>
				{token && !done && (
					<form className="app-form app-section" onSubmit={submit}>
						<div className="app-field">
							<label htmlFor="reset-password">{t("site.newPasswordAtLeast12Characters")}</label>
							<input id="reset-password" type="password" autoComplete="new-password" minLength="12" maxLength="200" required {...field("password")} />
						</div>
						<div className="app-field">
							<label htmlFor="reset-confirm">{t("site.confirmPassword")}</label>
							<input id="reset-confirm" type="password" autoComplete="new-password" minLength="12" maxLength="200" required {...field("confirm")} />
						</div>
						<button className="app-button" type="submit" disabled={busy}>
							{t("site.save")}
						</button>
					</form>
				)}
				<Notice notice={notice} />
				<div className="app-section">
					<Link to="/account">{t("site.backToSignIn")}</Link>
				</div>
			</section>
		</main>
	);
}
