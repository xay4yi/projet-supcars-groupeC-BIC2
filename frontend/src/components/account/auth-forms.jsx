import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../lib/translate.js";
import { useFields } from "../../hooks/use-fields.js";
import { sendJson } from "../../lib/api.js";

export function LoginForm({ initialEmail, onSignedIn, onUnverified, showNotice }) {
	const t = useTranslation();
	const [values, field] = useFields({ email: initialEmail, password: "" });
	const [busy, setBusy] = useState(false);

	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		try {
			const { user } = await sendJson("POST", "/api/auth/login", values);
			onSignedIn(user);
		} catch (error) {
			if (error.status === 403) onUnverified(values.email, values.password);
			else showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	return (
		<form className="app-form" onSubmit={submit}>
			<div className="app-field">
				<label htmlFor="login-email">{t("common.email")}</label>
				<input id="login-email" type="email" autoComplete="email" required {...field("email")} />
			</div>
			<div className="app-field">
				<label htmlFor="login-password">{t("site.password")}</label>
				<input id="login-password" type="password" autoComplete="current-password" required {...field("password")} />
			</div>
			<button className="app-button" type="submit" disabled={busy}>
				{t("site.signIn2")}
			</button>
			<Link to="/forgot-password">{t("site.forgotYourPassword2")}</Link>
		</form>
	);
}

export function RegisterForm({ onRegistered, showNotice }) {
	const t = useTranslation();
	const [values, field] = useFields({ name: "", email: "", phone: "", password: "" });
	const [busy, setBusy] = useState(false);

	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		try {
			const result = await sendJson("POST", "/api/auth/register", values);
			onRegistered(
				result.email,
				values.password,
				result.emailSent
					? t("site.accountCreatedAConfirmationCodeWasSentToValue1", { value1: result.email })
					: t("site.accountCreatedButTheEmailServiceIsNotConfiguredInDevelo")
			);
		} catch (error) {
			if (error.status === 503) onRegistered(values.email, values.password, error.message);
			else showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	return (
		<form className="app-form" onSubmit={submit}>
			<div className="app-field">
				<label htmlFor="register-name">{t("site.fullName")}</label>
				<input id="register-name" autoComplete="name" minLength="2" maxLength="100" required {...field("name")} />
			</div>
			<div className="app-field">
				<label htmlFor="register-email">{t("common.email")}</label>
				<input id="register-email" type="email" autoComplete="email" maxLength="254" required {...field("email")} />
			</div>
			<div className="app-field">
				<label htmlFor="register-phone">{t("site.phoneOptional")}</label>
				<input id="register-phone" type="tel" autoComplete="tel" maxLength="40" {...field("phone")} />
			</div>
			<div className="app-field">
				<label htmlFor="register-password">{t("site.passwordAtLeast12Characters")}</label>
				<input id="register-password" type="password" autoComplete="new-password" minLength="12" maxLength="200" required {...field("password")} />
			</div>
			<button className="app-button" type="submit" disabled={busy}>
				{t("site.createMyAccount")}
			</button>
		</form>
	);
}

export function VerificationPanel({ email, password, onVerified, onBack, showNotice }) {
	const t = useTranslation();
	const [code, setCode] = useState("");
	const [busy, setBusy] = useState(false);

	async function send(action) {
		setBusy(true);
		try {
			await action();
		} catch (error) {
			showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	function confirm(event) {
		event.preventDefault();
		send(async () => {
			await sendJson("POST", "/api/auth/verify-email", { email, password, code });
			onVerified(email);
		});
	}

	function resend() {
		send(async () => {
			await sendJson("POST", "/api/auth/resend-verification", { email });
			showNotice(t("site.ifThisAddressIsAwaitingConfirmationANewCodeHasBeenSent"));
		});
	}

	return (
		<section>
			<h2>{t("site.confirmYourEmailAddress")}</h2>
			<p className="app-muted">
				{t("site.enterThe6DigitCodeSentToValue1ItIsValidFor15Minutes", { value1: email })}
			</p>
			<form className="app-form" onSubmit={confirm}>
				<div className="app-field">
					<label htmlFor="verification-code">{t("site.confirmationCode")}</label>
					<input
						id="verification-code"
						inputMode="numeric"
						autoComplete="one-time-code"
						pattern="[0-9]{6}"
						maxLength="6"
						required
						value={code}
						onChange={(event) => setCode(event.target.value)}
					/>
				</div>
				<div className="app-actions">
					<button className="app-button" type="submit" disabled={busy}>
						{t("site.confirmMyAccount")}
					</button>
					<button className="app-button app-button-secondary" type="button" disabled={busy} onClick={resend}>
						{t("site.resendCode")}
					</button>
					<button className="app-button app-button-secondary" type="button" onClick={onBack}>
						{t("site.backToSignIn")}
					</button>
				</div>
			</form>
		</section>
	);
}
