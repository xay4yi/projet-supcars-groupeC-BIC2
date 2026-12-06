import { useState } from "react";
import { useTranslation } from "../../lib/translate.js";
import { useFields } from "../../hooks/use-fields.js";
import { sendJson } from "../../lib/api.js";

export function ProfileForm({ user, onSaved, showNotice }) {
	const t = useTranslation();
	const [values, field] = useFields({ name: user.name, phone: user.phone || "" });
	const [busy, setBusy] = useState(false);

	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		try {
			const result = await sendJson("PATCH", "/api/users/me", {
				name: values.name,
				phone: values.phone.trim() || null,
			});
			onSaved(result.user);
			showNotice(t("site.profileUpdated"));
		} catch (error) {
			showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	return (
		<form className="app-form app-box" onSubmit={submit}>
			<h2>{t("site.myProfile")}</h2>
			<div className="app-form-grid">
				<div className="app-field">
					<label htmlFor="profile-name">{t("site.fullName")}</label>
					<input id="profile-name" autoComplete="name" minLength="2" maxLength="100" required {...field("name")} />
				</div>
				<div className="app-field">
					<label htmlFor="profile-phone">{t("site.phoneOptional")}</label>
					<input id="profile-phone" type="tel" autoComplete="tel" maxLength="40" {...field("phone")} />
				</div>
			</div>
			<button className="app-button" type="submit" disabled={busy}>
				{t("site.saveProfile")}
			</button>
		</form>
	);
}

export function EmailChangeForm({ user, onChanged, showNotice }) {
	const t = useTranslation();
	const [values, field, setValues] = useFields({ email: user.email, password: "", code: "" });
	const [pendingEmail, setPendingEmail] = useState(null);
	const [busy, setBusy] = useState(false);

	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		try {
			if (pendingEmail) {
				const result = await sendJson("POST", "/api/auth/verify-email", {
					email: pendingEmail,
					code: values.code,
				});
				onChanged(result.email);
				return;
			}
			const result = await sendJson("PATCH", "/api/users/me/email", {
				email: values.email,
				password: values.password,
			});
			setValues((current) => ({ ...current, password: "" }));
			setPendingEmail(values.email);
			showNotice(
				result.emailSent
					? t("site.aConfirmationCodeHasBeenSentToTheNewAddress")
					: t("site.theNewAddressIsPendingButTheEmailServiceIsNotConfigured")
			);
		} catch (error) {
			showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	if (pendingEmail) {
		return (
			<form className="app-form app-box" onSubmit={submit}>
				<h2>{t("site.changeMyEmail")}</h2>
				<p className="app-muted">
					{t("site.enterThe6DigitCodeSentToValue1ItIsValidFor15Minutes2", { value1: pendingEmail })}
				</p>
				<div className="app-field">
					<label htmlFor="email-change-code">{t("site.confirmationCode")}</label>
					<input id="email-change-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required {...field("code")} />
				</div>
				<div className="app-actions">
					<button className="app-button" type="submit" disabled={busy}>
						{t("site.confirmNewAddress")}
					</button>
					<button className="app-button app-button-secondary" type="button" onClick={() => setPendingEmail(null)}>
						{t("site.cancel")}
					</button>
				</div>
			</form>
		);
	}

	return (
		<form className="app-form app-box" onSubmit={submit}>
			<h2>{t("site.changeMyEmail")}</h2>
			<p className="app-muted">
				{t("site.theNewAddressWillOnlyBeActivatedAfterYouEnterTheConfirm")}
			</p>
			<div className="app-field">
				<label htmlFor="new-email">{t("site.newEmailAddress")}</label>
				<input id="new-email" type="email" autoComplete="email" maxLength="254" required {...field("email")} />
			</div>
			<div className="app-field">
				<label htmlFor="email-change-password">{t("site.currentPassword")}</label>
				<input id="email-change-password" type="password" autoComplete="current-password" required {...field("password")} />
			</div>
			<button className="app-button" type="submit" disabled={busy}>
				{t("site.sendConfirmationCode")}
			</button>
		</form>
	);
}

export function DeleteAccountForm({ onDeleted, showNotice }) {
	const t = useTranslation();
	const [values, field] = useFields({ password: "" });
	const [busy, setBusy] = useState(false);

	async function submit(event) {
		event.preventDefault();
		if (!window.confirm(t("site.permanentlyDeleteYourAccountAndAllYourBookingRequests"))) {
			return;
		}
		setBusy(true);
		try {
			const result = await sendJson("DELETE", "/api/users/me", values);
			onDeleted(result.deletedBookings);
		} catch (error) {
			showNotice(error.message, true);
			setBusy(false);
		}
	}

	return (
		<form className="app-form app-box" onSubmit={submit}>
			<h2>{t("site.deleteMyAccount")}</h2>
			<p className="app-muted">
				{t("site.thisPermanentlyDeletesYourAccountAndAllAssociatedBookin")}
			</p>
			<div className="app-field">
				<label htmlFor="delete-account-password">{t("site.currentPassword")}</label>
				<input id="delete-account-password" type="password" autoComplete="current-password" required {...field("password")} />
			</div>
			<button className="app-button app-button-danger" type="submit" disabled={busy}>
				{t("site.permanentlyDeleteMyAccount")}
			</button>
		</form>
	);
}
