import { useState } from "react";
import { useFields } from "../../hooks/use-fields.js";
import { sendJson } from "../../lib/api.js";
import { useTranslation } from "../../context/language.jsx";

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
      showNotice(t("Profil mis à jour.", "Profile updated."));
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="app-form app-box" onSubmit={submit}>
      <h2>{t("Mon profil", "My profile")}</h2>
      <div className="app-form-grid">
        <div className="app-field">
          <label htmlFor="profile-name">{t("Nom complet", "Full name")}</label>
          <input
            id="profile-name"
            autoComplete="name"
            minLength="2"
            maxLength="100"
            required
            {...field("name")}
          />
        </div>
        <div className="app-field">
          <label htmlFor="profile-phone">{t("Téléphone (facultatif)", "Phone (optional)")}</label>
          <input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            maxLength="40"
            {...field("phone")}
          />
        </div>
      </div>
      <button className="app-button" type="submit" disabled={busy}>
        {t("Enregistrer le profil", "Save profile")}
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
          ? t("Un code de confirmation a été envoyé à la nouvelle adresse.", "A confirmation code has been sent to the new address.")
          : t("La nouvelle adresse est en attente, mais le service d'e-mail n'est pas configuré.", "The new address is pending, but the email service is not configured."),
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
        <h2>{t("Modifier mon e-mail", "Change my email")}</h2>
        <p className="app-muted">
          {t(`Saisissez le code à 6 chiffres envoyé à ${pendingEmail}. Ce code est valable 15 minutes.`, `Enter the 6-digit code sent to ${pendingEmail}. It is valid for 15 minutes.`)}
        </p>
        <div className="app-field">
          <label htmlFor="email-change-code">{t("Code de confirmation", "Confirmation code")}</label>
          <input
            id="email-change-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength="6"
            required
            {...field("code")}
          />
        </div>
        <div className="app-actions">
          <button className="app-button" type="submit" disabled={busy}>
            {t("Confirmer la nouvelle adresse", "Confirm new address")}
          </button>
          <button
            className="app-button app-button-secondary"
            type="button"
            onClick={() => setPendingEmail(null)}
          >
            {t("Annuler", "Cancel")}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form className="app-form app-box" onSubmit={submit}>
      <h2>{t("Modifier mon e-mail", "Change my email")}</h2>
      <p className="app-muted">
        {t("La nouvelle adresse ne sera activée qu'après la saisie du code de confirmation envoyé.", "The new address will only be activated after you enter the confirmation code.")}
      </p>
      <div className="app-field">
        <label htmlFor="new-email">{t("Nouvel e-mail", "New email address")}</label>
        <input
          id="new-email"
          type="email"
          autoComplete="email"
          maxLength="254"
          required
          {...field("email")}
        />
      </div>
      <div className="app-field">
        <label htmlFor="email-change-password">{t("Mot de passe actuel", "Current password")}</label>
        <input
          id="email-change-password"
          type="password"
          autoComplete="current-password"
          required
          {...field("password")}
        />
      </div>
      <button className="app-button" type="submit" disabled={busy}>
        {t("Envoyer le code de confirmation", "Send confirmation code")}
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
    if (
      !window.confirm(t("Supprimer définitivement ton compte et toutes tes demandes de réservation ?", "Permanently delete your account and all your booking requests?"))
    ) {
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
      <h2>{t("Supprimer mon compte", "Delete my account")}</h2>
      <p className="app-muted">
        {t("Cette action supprime définitivement ton compte et toutes les demandes de réservation associées.", "This permanently deletes your account and all associated booking requests.")}
      </p>
      <div className="app-field">
        <label htmlFor="delete-account-password">{t("Mot de passe actuel", "Current password")}</label>
        <input
          id="delete-account-password"
          type="password"
          autoComplete="current-password"
          required
          {...field("password")}
        />
      </div>
      <button className="app-button app-button-danger" type="submit" disabled={busy}>
        {t("Supprimer définitivement mon compte", "Permanently delete my account")}
      </button>
    </form>
  );
}
