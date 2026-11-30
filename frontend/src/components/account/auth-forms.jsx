import { useState } from "react";
import { useFields } from "../../hooks/use-fields.js";
import { sendJson } from "../../lib/api.js";
import { useTranslation } from "../../context/language.jsx";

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
        <label htmlFor="login-email">E-mail</label>
        <input id="login-email" type="email" autoComplete="email" required {...field("email")} />
      </div>
      <div className="app-field">
        <label htmlFor="login-password">{t("Mot de passe", "Password")}</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          {...field("password")}
        />
      </div>
      <button className="app-button" type="submit" disabled={busy}>
        {t("Se connecter", "Sign in")}
      </button>
      <a href="./forgot-password.html">{t("Mot de passe oublié ?", "Forgot your password?")}</a>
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
          ? t(`Compte créé. Un code de confirmation a été envoyé à ${result.email}.`, `Account created. A confirmation code was sent to ${result.email}.`)
          : t("Compte créé, mais le service d'envoi d'e-mails n'est pas configuré. En développement, le code de confirmation s'affiche dans la console du serveur si DEV_PRINT_EMAIL_LINKS=true.", "Account created, but the email service is not configured. In development, the confirmation code is displayed in the server console if DEV_PRINT_EMAIL_LINKS=true."),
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
        <label htmlFor="register-name">{t("Nom complet", "Full name")}</label>
        <input
          id="register-name"
          autoComplete="name"
          minLength="2"
          maxLength="100"
          required
          {...field("name")}
        />
      </div>
      <div className="app-field">
        <label htmlFor="register-email">E-mail</label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          maxLength="254"
          required
          {...field("email")}
        />
      </div>
      <div className="app-field">
        <label htmlFor="register-phone">{t("Téléphone (facultatif)", "Phone (optional)")}</label>
        <input
          id="register-phone"
          type="tel"
          autoComplete="tel"
          maxLength="40"
          {...field("phone")}
        />
      </div>
      <div className="app-field">
        <label htmlFor="register-password">{t("Mot de passe (12 caractères minimum)", "Password (at least 12 characters)")}</label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          minLength="12"
          maxLength="200"
          required
          {...field("password")}
        />
      </div>
      <button className="app-button" type="submit" disabled={busy}>
        {t("Créer mon compte", "Create my account")}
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
      showNotice(t("Si cette adresse attend une confirmation, un nouveau code vient d'être envoyé.", "If this address is awaiting confirmation, a new code has been sent."));
    });
  }

  return (
    <section>
      <h2>{t("Confirme ton adresse e-mail", "Confirm your email address")}</h2>
      <p className="app-muted">
        {t(`Saisis le code à 6 chiffres envoyé à ${email}. Il est valable 15 minutes.`, `Enter the 6-digit code sent to ${email}. It is valid for 15 minutes.`)}
      </p>
      <form className="app-form" onSubmit={confirm}>
        <div className="app-field">
          <label htmlFor="verification-code">{t("Code de confirmation", "Confirmation code")}</label>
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
            {t("Confirmer mon compte", "Confirm my account")}
          </button>
          <button
            className="app-button app-button-secondary"
            type="button"
            disabled={busy}
            onClick={resend}
          >
            {t("Renvoyer un code", "Resend code")}
          </button>
          <button className="app-button app-button-secondary" type="button" onClick={onBack}>
            {t("Retour à la connexion", "Back to sign in")}
          </button>
        </div>
      </form>
    </section>
  );
}
