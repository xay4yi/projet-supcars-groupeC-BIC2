import { useState } from "react";
import AppHeader from "../components/app-header.jsx";
import Notice from "../components/notice.jsx";
import { useTranslation } from "../context/language.jsx";
import { useFields } from "../hooks/use-fields.js";
import { useNotice } from "../hooks/use-notice.js";
import { sendJson } from "../lib/api.js";
import { usePage } from "../hooks/use-page.js";

export default function ForgotPasswordPage() {
  const t = useTranslation();
  usePage(t("Mot de passe oublié - SupCars", "Forgot password - SupCars"), "");

  const [values, field, setValues] = useFields({ email: "" });
  const [busy, setBusy] = useState(false);
  const [notice, showNotice] = useNotice();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await sendJson("POST", "/api/auth/forgot-password", values);
      setValues({ email: "" });
      showNotice(t("Si un compte existe pour cet e-mail, un lien vient d'être envoyé.", "If an account exists for this email address, a link has been sent."));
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
        <span className="app-eyebrow">{t("Espace client", "Customer area")}</span>
        <h1>{t("Mot de passe oublié", "Forgot your password?")}</h1>
        <p className="app-muted">
          {t("Indiquez l'e-mail de votre compte : s'il existe, vous recevrez un lien valable 1 heure pour modifier un nouveau mot de passe.", "Enter your account email address. If an account exists, you will receive a link valid for one hour to set a new password.")}
        </p>
        <form className="app-form app-section" onSubmit={submit}>
          <div className="app-field">
            <label htmlFor="forgot-email">E-mail</label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              maxLength="254"
              required
              {...field("email")}
            />
          </div>
          <button className="app-button" type="submit" disabled={busy}>
            {t("Envoyer le lien", "Send link")}
          </button>
        </form>
        <Notice notice={notice} />
        <div className="app-section">
          <a href="./account.html">{t("Retour à la connexion", "Back to sign in")}</a>
        </div>
      </section>
    </main>
  );
}
