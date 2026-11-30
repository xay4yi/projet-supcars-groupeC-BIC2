import React, { useEffect, useState } from "react";
import AppHeader from "../components/app-header.jsx";
import BookingCalendar from "../components/booking-calendar.jsx";
import Notice from "../components/notice.jsx";
import { useCurrency } from "../context/currency.jsx";
import { useLanguage, useTranslation } from "../context/language.jsx";
import { useNotice } from "../hooks/use-notice.js";
import { fetchSession, request, sendJson } from "../lib/api.js";
import { usePage } from "../hooks/use-page.js";
import { formatDay } from "../lib/format.js";

const headerLinks = [
  ["./index.html", "Accueil", "Home"],
  ["./catalogue.html", "Voitures", "Cars"],
  ["./account.html", "Mon compte", "My account"],
];
const noPeriod = { start: "", end: "" };

function Summary({ rows }) {
  return (
    <dl className="booking-summary">
      {rows.map(([label, value]) => (
        <React.Fragment key={label}>
          <dt>{label}</dt>
          <dd>{value || "-"}</dd>
        </React.Fragment>
      ))}
    </dl>
  );
}

export default function BookingPage() {
  const { language } = useLanguage();
  const t = useTranslation();
  usePage(t("Demander une réservation - SupCars", "Request a booking - SupCars"), "");
  const steps = ["Dates", "Options", t("Coordonnées", "Contact details"), t("Vérification", "Review")];

  const { money } = useCurrency();
  const [view, setView] = useState("loading");
  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);
  const [carId, setCarId] = useState("");
  const [availability, setAvailability] = useState(null);
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);
  const [period, setPeriod] = useState(noPeriod);
  const [note, setNote] = useState("");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notice, showNotice] = useNotice();
  const car = cars.find((item) => item.id === carId);
  const availabilityReady = availability && availability.carId === carId && !availability.error;

  useEffect(() => {
    let cancelled = false;

    async function start() {
      const session = await fetchSession();
      if (cancelled) return;
      if (!session) {
        setView("visitor");
        return;
      }
      const result = await request("/api/cars");
      if (cancelled) return;
      if (!result.cars.length) {
        showNotice(t("Aucune voiture disponible pour le moment.", "No cars are currently available."), true);
        return;
      }
      const requestedCar = new URLSearchParams(window.location.search).get("car");
      setUser(session.user);
      setCars(result.cars);
      setCarId(
        result.cars.some((item) => item.id === requestedCar) ? requestedCar : result.cars[0].id,
      );
      setView("form");
    }

    start().catch((error) => {
      if (!cancelled) showNotice(error.message, true);
    });
    return () => {
      cancelled = true;
    };
  }, [showNotice]);

  useEffect(() => {
    if (!carId) return undefined;
    let cancelled = false;
    setPeriod(noPeriod);
    setAvailability(null);
    request(`/api/cars/${carId}/availability`)
      .then((result) => {
        if (!Array.isArray(result.unavailable)) {
          throw new Error(t("Réponse de disponibilité invalide.", "Invalid availability response."));
        }
        if (!cancelled) setAvailability({ carId, unavailable: result.unavailable, error: false });
      })
      .catch((error) => {
        if (!cancelled) {
          setAvailability({ carId, error: true });
          showNotice(error.message, true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [carId, availabilityAttempt, showNotice]);

  function goToNextStep() {
    if (step === 1 && !availabilityReady) return;
    if (step === 1 && !period.end) {
      showNotice(t("Sélectionnez une date de prise en charge et une date de retour.", "Select a pickup date and a return date."), true);
      return;
    }
    showNotice("");
    setStep(step + 1);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await sendJson("POST", "/api/bookings", {
        carId,
        startDate: period.start,
        endDate: period.end,
        customerNote: note,
      });
      setView("sent");
      showNotice("");
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      setBusy(false);
    }
  }

  let periodText = t("Sélectionnez la date de prise en charge, puis la date de retour (non incluse).", "Select the pickup date, then the return date (not included).");
  if (period.end) {
    periodText = t(`Du ${formatDay(period.start, "long", language)} au ${formatDay(period.end, "long", language)} (retour non inclus).`, `From ${formatDay(period.start, "long", language)} to ${formatDay(period.end, "long", language)} (return date not included).`);
  } else if (period.start) {
    periodText = t(`Prise en charge le ${formatDay(period.start, "long", language)}. Choisissez maintenant la date de retour.`, `Pickup on ${formatDay(period.start, "long", language)}. Now choose a return date.`);
  }

  return (
    <main className="app-shell">
      <AppHeader links={headerLinks} />
      <section className="app-panel booking-panel">
        <span className="app-eyebrow">{t("Réservation", "Booking")}</span>
        <h1>{view === "sent" ? t("Demande envoyée", "Request sent") : t("Choisissez vos dates", "Choose your dates")}</h1>
        <p className="app-muted">
          {t("Les dates vertes sont disponibles, les rouges sont indisponibles. La demande est confirmée par notre équipe.", "Green dates are available and red dates are unavailable. Our team will confirm your request.")}
        </p>

        {view === "visitor" && (
          <div>
            <p>{t("Connectez-vous ou créez un compte pour continuer.", "Sign in or create an account to continue.")}</p>
            <a className="app-button" href="./account.html">
              {t("Accéder à mon compte", "Go to my account")}
            </a>
          </div>
        )}

        {view === "form" && (
          <form className="app-form booking-form" onSubmit={submit}>
            <ol className="booking-steps" aria-label={t("Étapes", "Steps")}>
              {steps.map((label, index) => {
                const number = index + 1;
                return (
                  <li
                    key={label}
                    className={
                      number === step ? "is-current" : number < step ? "is-done" : undefined
                    }
                  >
                    {`${number}. ${label}`}
                  </li>
                );
              })}
            </ol>

            {step === 1 && (
              <div className="booking-step">
                <div className="app-field">
                  <label htmlFor="booking-car">{t("Voiture", "Car")}</label>
                  <select
                    id="booking-car"
                    required
                    value={carId}
                    onChange={(event) => setCarId(event.target.value)}
                  >
                    {cars.map((item) => (
                      <option key={item.id} value={item.id}>
                        {`${item.name} - ${money(item.dailyPriceCents)} / ${t("jour", "day")}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="booking-legend">
                  <span>
                    <i className="is-available" />
                    {t("Disponible", "Available")}
                  </span>
                  <span>
                    <i className="is-unavailable" />
                    {t("Indisponible", "Unavailable")}
                  </span>
                  <span>
                    <i className="is-selected" />
                    {t("Sélectionné", "Selected")}
                  </span>
                </div>
                {availabilityReady ? (
                  <>
                    <BookingCalendar
                      unavailable={availability.unavailable}
                      period={period}
                      onChange={setPeriod}
                      showNotice={showNotice}
                    />
                    <p className="app-muted">{periodText}</p>
                  </>
                ) : availability && availability.carId === carId && availability.error ? (
                  <div>
                    <p>{t("Impossible de vérifier les disponibilités.", "Unable to check availability.")}</p>
                    <button className="app-button app-button-secondary" type="button" onClick={() => {
                      showNotice("");
                      setAvailabilityAttempt((attempt) => attempt + 1);
                    }}>
                      {t("Réessayer", "Try again")}
                    </button>
                  </div>
                ) : (
                  <p role="status">{t("Vérification des disponibilités…", "Checking availability…")}</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="booking-step">
                <div className="app-field">
                  <label htmlFor="booking-note">{t("Précisions (facultatif)", "Additional information (optional)")}</label>
                  <textarea
                    id="booking-note"
                    maxLength="2000"
                    placeholder={t("Heure de prise en charge, demande particulière...", "Pickup time, special request...")}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="booking-step">
                <Summary
                  rows={[
                    [t("Nom", "Name"), user.name],
                    ["E-mail", user.email],
                    [t("Téléphone", "Phone"), user.phone],
                  ]}
                />
                <p className="app-muted">
                  {t("Ces informations viennent de votre compte.", "This information comes from your account.")}{" "}
                  <a href="./account.html">{t("Gérer mon compte", "Manage my account")}</a>
                </p>
              </div>
            )}

            {step === 4 && (
              <div className="booking-step">
                <Summary
                  rows={[
                    [t("Voiture", "Car"), car.name],
                    [t("Prise en charge", "Pickup"), formatDay(period.start, "long", language)],
                    [t("Retour", "Return"), formatDay(period.end, "long", language)],
                    [t("Tarif indicatif", "Indicative rate"), `${money(car.dailyPriceCents)} / ${t("jour", "day")}`],
                    [t("Précisions", "Additional information"), note.trim()],
                    [t("Client", "Customer"), `${user.name} - ${user.email}`],
                  ]}
                />
              </div>
            )}

            <div className="app-actions">
              {step > 1 && (
                <button
                  className="app-button app-button-secondary"
                  type="button"
                  onClick={() => setStep(step - 1)}
                >
                  {t("Retour", "Back")}
                </button>
              )}
              {/* Distinct keys: React must not turn the clicked "Continuer" button into the submit button. */}
              {step < 4 ? (
                <button key="next" className="app-button" type="button" disabled={step === 1 && !availabilityReady} onClick={goToNextStep}>
                  {t("Continuer", "Continue")}
                </button>
              ) : (
                <button key="submit" className="app-button" type="submit" disabled={busy}>
                  {t("Envoyer ma demande", "Send request")}
                </button>
              )}
            </div>
          </form>
        )}

        {view === "sent" && (
          <div>
            <h2>{t("Votre demande a bien été reçue", "Your request has been received")}</h2>
            <p className="app-muted">
              {t("Merci. Notre équipe la confirmera prochainement ; vous pouvez suivre son statut dans votre compte.", "Thank you. Our team will confirm it shortly; you can track its status in your account.")}
            </p>
            <a className="app-button" href="./account.html">
              {t("Voir mes demandes", "View my requests")}
            </a>
          </div>
        )}

        <Notice notice={notice} />
      </section>
    </main>
  );
}
