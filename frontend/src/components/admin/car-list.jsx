import { useState } from "react";
import { Link } from "react-router-dom";
import { useCurrency } from "../../context/currency.jsx";
import { useTranslation } from "../../lib/translate.js";
import { request, sendJson } from "../../lib/api.js";
import { carUrl } from "../../lib/cars.js";

export default function CarList({ cars, onEdit, onChange, showNotice }) {
	const t = useTranslation();
	const { money } = useCurrency();
	const [search, setSearch] = useState("");
	const [busy, setBusy] = useState(false);

	const wanted = search.trim().toLowerCase();
	const visibleCars = cars.filter((car) => `${car.name} ${car.make} ${car.model} ${car.year}`.toLowerCase().includes(wanted));

	// Sends a change to the server, then asks the page to load the cars again.
	async function run(action, message) {
		setBusy(true);
		try {
			await action();
			onChange();
			showNotice(message);
		} catch (error) {
			showNotice(error.message, true);
		}
		setBusy(false);
	}

	function toggleVisibility(car) {
		run(
			() => sendJson("PATCH", `/api/admin/cars/${car.id}/availability`, { active: !car.active }),
			car.active ? t("site.carHidden") : t("site.carAvailable")
		);
	}

	function remove(car) {
		if (!window.confirm(t("site.permanentlyDeleteValue1", { value1: car.name }))) return;
		run(() => request(`/api/admin/cars/${car.id}`, { method: "DELETE" }), t("site.carDeleted"));
	}

	function move(index, direction) {
		const carIds = cars.map((car) => car.id);
		const moved = carIds[index];
		carIds[index] = carIds[index + direction];
		carIds[index + direction] = moved;
		run(() => sendJson("PATCH", "/api/admin/cars/order", { carIds: carIds }), t("site.catalogueOrderSaved"));
	}

	return (
		<div>
			<div className="app-form-grid app-admin-filters">
				<div className="app-field">
					<label htmlFor="car-search">{t("site.searchCars")}</label>
					<input
						id="car-search"
						type="search"
						placeholder={t("site.nameMakeModel")}
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</div>
			</div>
			<p className="app-muted">{t("site.theArrowsChangeTheOrderOfCarsInTheCatalogue")}</p>
			<div className="app-list">
				{visibleCars.map((car, index) => (
					<article className={wanted === "" ? "app-card app-card--reorder" : "app-card"} key={car.id}>
						<img src={car.imagePath || undefined} alt="" />
						<div>
							<h3>
								{car.name} ({car.year})
							</h3>
							<p>
								{money(car.dailyPriceCents)} / {t("site.day")} - {car.active ? t("site.available") : t("site.hidden")}
							</p>
							<div className="app-actions">
								<Link className="app-button app-button-secondary" to={carUrl(car)}>
									{t("site.viewDetails")}
								</Link>
								<button className="app-button app-button-secondary" type="button" onClick={() => onEdit(car)}>
									{t("site.edit")}
								</button>
								<button className="app-button app-button-secondary" type="button" disabled={busy} onClick={() => toggleVisibility(car)}>
									{car.active ? t("site.hide") : t("site.makeAvailable")}
								</button>
								<button className="app-button app-button-danger" type="button" disabled={busy} onClick={() => remove(car)}>
									{t("site.delete")}
								</button>
							</div>
						</div>
						{wanted === "" && (
							<div className="app-card-reorder">
								<button
									className="app-button app-button-secondary"
									type="button"
									aria-label={t("site.moveValue1Up", { value1: car.name })}
									title={t("site.moveUp")}
									disabled={busy || index === 0}
									onClick={() => move(index, -1)}>
									<svg
										aria-hidden="true"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round">
										<path d="m6 15 6-6 6 6" />
									</svg>
								</button>
								<button
									className="app-button app-button-secondary"
									type="button"
									aria-label={t("site.moveValue1Down", { value1: car.name })}
									title={t("site.moveDown")}
									disabled={busy || index === cars.length - 1}
									onClick={() => move(index, 1)}>
									<svg
										aria-hidden="true"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round">
										<path d="m6 9 6 6 6-6" />
									</svg>
								</button>
							</div>
						)}
					</article>
				))}
			</div>
			{visibleCars.length === 0 && (
				<p className="app-muted">
					{cars.length > 0
						? t("site.noCarsMatchYourSearch")
						: t("site.noCarsSavedSelectAddACarToGetStarted")}
				</p>
			)}
		</div>
	);
}
