import { useEffect, useState } from "react";
import AppHeader from "../components/app-header.jsx";
import Notice from "../components/notice.jsx";
import { useLanguage, useTranslation } from "../context/language.jsx";
import { useFields } from "../hooks/use-fields.js";
import { useNotice } from "../hooks/use-notice.js";
import { sendJson } from "../lib/api.js";
import { usePage } from "../hooks/use-page.js";

export default function ResetPasswordPage() {
  const { language } = useLanguage();
  const t = useTranslation();
  usePage(t("Nouveau mot de passe - SupCars", "New password - SupCars"), "");

  const [token, setToken] = useState(null);
  const [done, setDone] = useState(false);
  const [values, field] = useFields({ password: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [notice, showNotice] = useNotice();

  useEffect(() => {
    const linkToken = new URLSearchParams(window.location.search).get("token") || "";
    setToken(linkToken);
    if (!linkToken) showNotice(language === "en" ? "This link is invalid or has expired." : "Ce lien est invalide ou a expiré.", true);
  }, [showNotice, language]);

  async function submit(event) {
    event.preventDefault();
    if (values.password !== values.confirm) {
      showNotice(t("Mot de passe et confirmation ne correspondent pas.", "The passwords do not match."), true);
      return;
    }
    setBusy(true);
    try {
      await sendJson("POST", "/api/auth/reset-password", { token, password: values.password });
      setDone(true);
      showNotice(t("Votre mot de passe a été modifié avec succès.", "Your password has been changed successfully."));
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
        <h1>{t("Nouveau mot de passe", "New password")}</h1>
        {token && !done && (
          <form className="app-form app-section" onSubmit={submit}>
            <div className="app-field">
              <label htmlFor="reset-password">{t("Nouveau mot de passe (12 caractères minimum)", "New password (at least 12 characters)")}</label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                minLength="12"
                maxLength="200"
                required
                {...field("password")}
              />
            </div>
            <div className="app-field">
              <label htmlFor="reset-confirm">{t("Confirmer le mot de passe", "Confirm password")}</label>
              <input
                id="reset-confirm"
                type="password"
                autoComplete="new-password"
                minLength="12"
                maxLength="200"
                required
                {...field("confirm")}
              />
            </div>
            <button className="app-button" type="submit" disabled={busy}>
              {t("Enregistrer", "Save")}
            </button>
          </form>
        )}
        <Notice notice={notice} />
        <div className="app-section">
          <a href="./account.html">{t("Retour à la connexion", "Back to sign in")}</a>
        </div>
      </section>
    </main>
  );
}
