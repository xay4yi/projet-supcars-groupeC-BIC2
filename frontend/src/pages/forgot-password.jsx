import { useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/app-header.jsx";
import Notice from "../components/notice.jsx";
import { useTranslation } from "../lib/translate.js";
import { useFields } from "../hooks/use-fields.js";
import { useNotice } from "../hooks/use-notice.js";
import { usePage } from "../hooks/use-page.js";
import { sendJson } from "../lib/api.js";

export default function ForgotPasswordPage() {
	const t = useTranslation();
	usePage(t("site.forgotPasswordSupcars"), "");

	const [values, field, setValues] = useFields({ email: "" });
	const [busy, setBusy] = useState(false);
	const [notice, showNotice] = useNotice();

	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		try {
			await sendJson("POST", "/api/auth/forgot-password", values);
			setValues({ email: "" });
			showNotice(t("site.ifAnAccountExistsForThisEmailAddressALinkHasBeenSent"));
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
				<h1>{t("site.forgotYourPassword")}</h1>
				<p className="app-muted">
					{t("site.enterYourAccountEmailAddressIfAnAccountExistsYouWillRec")}
				</p>
				<form className="app-form app-section" onSubmit={submit}>
					<div className="app-field">
						<label htmlFor="forgot-email">{t("common.email")}</label>
						<input id="forgot-email" type="email" autoComplete="email" maxLength="254" required {...field("email")} />
					</div>
					<button className="app-button" type="submit" disabled={busy}>
						{t("site.sendLink")}
					</button>
				</form>
				<Notice notice={notice} />
				<div className="app-section">
					<Link to="/account">{t("site.backToSignIn")}</Link>
				</div>
			</section>
		</main>
	);
}
