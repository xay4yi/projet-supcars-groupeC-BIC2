import { useEffect, useState } from "react";
import { LoginForm, RegisterForm, VerificationPanel } from "../components/account/auth-forms.jsx";
import CustomerDashboard from "../components/account/customer-dashboard.jsx";
import AppHeader from "../components/app-header.jsx";
import Notice from "../components/notice.jsx";
import Tabs from "../components/tabs.jsx";
import { useTranslation } from "../context/language.jsx";
import { useNotice } from "../hooks/use-notice.js";
import { fetchSession, sendJson } from "../lib/api.js";
import { usePage } from "../hooks/use-page.js";

export default function AccountPage() {
  const t = useTranslation();
  usePage(t("Mon compte - SupCars", "My account - SupCars"), "");
  const visitorTabs = [
    ["login", t("Connexion", "Sign in")],
    ["register", t("Créer un compte", "Create an account")],
  ];

  const [view, setView] = useState("loading");
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [pending, setPending] = useState(null);
  const [notice, showNotice] = useNotice();

  function showAccount(signedInUser) {
    if (signedInUser.role === "admin") {
      window.location.href = "./admin.html";
      return;
    }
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
      showLogin(t("Vous êtes déconnecté.", "You have signed out."));
    } catch (error) {
      showNotice(error.message, true);
    }
  }

  return (
    <main className="app-shell">
      <AppHeader />
      <section className={view === "customer" ? "app-panel" : "app-panel app-narrow"}>
        <span className="app-eyebrow">{t("Espace client", "Customer area")}</span>
        <h1>{t("Mon compte", "My account")}</h1>
        <p className="app-muted">
          {view === "customer"
            ? t("Suivez vos réservations et gérez vos informations personnelles.", "Track your bookings and manage your personal information.")
            : t("Connectez-vous pour demander une réservation et suivre son statut.", "Sign in to request a booking and track its status.")}
        </p>

        {view === "visitor" && (
          <div className="app-section">
            {pending === null ? (
              <>
                <Tabs
                  label={t("Choisir une action", "Choose an action")}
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
                        t("Confirmez votre adresse e-mail avant de vous connecter : saisissez le code reçu ou demandez-en un nouveau.", "Confirm your email address before signing in: enter the code you received or request a new one."),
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
                  showLogin(t("Adresse e-mail confirmée. Vous pouvez vous connecter.", "Email address confirmed. You can now sign in."), email)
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
              showLogin(t("Adresse e-mail modifiée. Reconnectez-vous avec la nouvelle adresse.", "Email address changed. Sign in with your new address."), email)
            }
            onDeleted={(count) =>
              showLogin(t(`Compte supprimé. ${count} demande(s) de réservation supprimée(s).`, `Account deleted. ${count} booking request(s) deleted.`))
            }
            onLogout={logout}
          />
        )}
      </section>
    </main>
  );
}
