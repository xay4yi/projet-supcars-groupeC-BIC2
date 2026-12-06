import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/app-header.jsx";
import BookingCalendar from "../components/booking-calendar.jsx";
import Notice from "../components/notice.jsx";
import { useCurrency } from "../context/currency.jsx";
import { useLanguage, useTranslation } from "../lib/translate.js";
import { useNotice } from "../hooks/use-notice.js";
import { usePage } from "../hooks/use-page.js";
import { fetchSession, request, sendJson } from "../lib/api.js";
import { formatDay } from "../lib/format.js";

const headerLinks = [
	["/", "navigation.home"],
	["/catalogue", "navigation.cars"],
	["/account", "navigation.account"],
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
	usePage(t("site.requestABookingSupcars"), "");
	const steps = [t("booking.dates"), t("booking.options"), t("site.contactDetails"), t("site.review")];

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
				showNotice(t("site.noCarsAreCurrentlyAvailable"), true);
				return;
			}
			const requestedCar = new URLSearchParams(window.location.search).get("car");
			setUser(session.user);
			setCars(result.cars);
			setCarId(result.cars.some((item) => item.id === requestedCar) ? requestedCar : result.cars[0].id);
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
					throw new Error(t("site.invalidAvailabilityResponse"));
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
			showNotice(t("site.selectAPickupDateAndAReturnDate"), true);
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

	let periodText = t("site.selectThePickupDateThenTheReturnDateNotIncluded");
	if (period.end) {
		periodText = t("booking.periodLong", { value1: formatDay(period.start, "long", language), value2: formatDay(period.end, "long", language) });
	} else if (period.start) {
		periodText = t("site.pickupOnValue1NowChooseAReturnDate", { value1: formatDay(period.start, "long", language) });
	}

	return (
		<main className="app-shell">
			<AppHeader links={headerLinks} />
			<section className="app-panel booking-panel">
				<span className="app-eyebrow">{t("site.booking")}</span>
				<h1>{view === "sent" ? t("site.requestSent") : t("site.chooseYourDates")}</h1>
				<p className="app-muted">
					{t("site.greenDatesAreAvailableAndRedDatesAreUnavailableOurTeamW")}
				</p>

				{view === "visitor" && (
					<div>
						<p>{t("site.signInOrCreateAnAccountToContinue")}</p>
						<Link className="app-button" to="/account">
							{t("site.goToMyAccount")}
						</Link>
					</div>
				)}

				{view === "form" && (
					<form className="app-form booking-form" onSubmit={submit}>
						<ol className="booking-steps" aria-label={t("site.steps")}>
							{steps.map((label, index) => {
								const number = index + 1;
								return (
									<li key={label} className={number === step ? "is-current" : number < step ? "is-done" : undefined}>
										{`${number}. ${label}`}
									</li>
								);
							})}
						</ol>

						{step === 1 && (
							<div className="booking-step">
								<div className="app-field">
									<label htmlFor="booking-car">{t("site.car")}</label>
									<select id="booking-car" required value={carId} onChange={(event) => setCarId(event.target.value)}>
										{cars.map((item) => (
											<option key={item.id} value={item.id}>
												{`${item.name} - ${money(item.dailyPriceCents)} / ${t("site.day")}`}
											</option>
										))}
									</select>
								</div>
								<div className="booking-legend">
									<span>
										<i className="is-available" />
										{t("site.available")}
									</span>
									<span>
										<i className="is-unavailable" />
										{t("site.unavailable")}
									</span>
									<span>
										<i className="is-selected" />
										{t("site.selected")}
									</span>
								</div>
								{availabilityReady ? (
									<>
										<BookingCalendar unavailable={availability.unavailable} period={period} onChange={setPeriod} showNotice={showNotice} />
										<p className="app-muted">{periodText}</p>
									</>
								) : availability && availability.carId === carId && availability.error ? (
									<div>
										<p>{t("site.unableToCheckAvailability")}</p>
										<button
											className="app-button app-button-secondary"
											type="button"
											onClick={() => {
												showNotice("");
												setAvailabilityAttempt((attempt) => attempt + 1);
											}}>
											{t("site.tryAgain")}
										</button>
									</div>
								) : (
									<p role="status">{t("site.checkingAvailability")}</p>
								)}
							</div>
						)}

						{step === 2 && (
							<div className="booking-step">
								<div className="app-field">
									<label htmlFor="booking-note">{t("site.additionalInformationOptional")}</label>
									<textarea
										id="booking-note"
										maxLength="2000"
										placeholder={t("site.pickupTimeSpecialRequest")}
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
										[t("site.name"), user.name],
										[t("common.email"), user.email],
										[t("site.phone"), user.phone],
									]}
								/>
								<p className="app-muted">
									{t("site.thisInformationComesFromYourAccount")}{" "}
									<Link to="/account">{t("site.manageMyAccount")}</Link>
								</p>
							</div>
						)}

						{step === 4 && (
							<div className="booking-step">
								<Summary
									rows={[
										[t("site.car"), car.name],
										[t("site.pickup"), formatDay(period.start, "long", language)],
										[t("site.return"), formatDay(period.end, "long", language)],
										[t("site.indicativeRate"), `${money(car.dailyPriceCents)} / ${t("site.day")}`],
										[t("site.additionalInformation"), note.trim()],
										[t("site.customer"), `${user.name} - ${user.email}`],
									]}
								/>
							</div>
						)}

						<div className="app-actions">
							{step > 1 && (
								<button className="app-button app-button-secondary" type="button" onClick={() => setStep(step - 1)}>
									{t("site.back")}
								</button>
							)}
							{/* Distinct keys: React must not turn the clicked "Continuer" button into the submit button. */}
							{step < 4 ? (
								<button key="next" className="app-button" type="button" disabled={step === 1 && !availabilityReady} onClick={goToNextStep}>
									{t("site.continue")}
								</button>
							) : (
								<button key="submit" className="app-button" type="submit" disabled={busy}>
									{t("site.sendRequest")}
								</button>
							)}
						</div>
					</form>
				)}

				{view === "sent" && (
					<div>
						<h2>{t("site.yourRequestHasBeenReceived")}</h2>
						<p className="app-muted">
							{t("site.thankYouOurTeamWillConfirmItShortlyYouCanTrackItsStatus")}
						</p>
						<Link className="app-button" to="/account">
							{t("site.viewMyRequests")}
						</Link>
					</div>
				)}

				<Notice notice={notice} />
			</section>
		</main>
	);
}
