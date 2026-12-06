import { useTranslation } from "../../lib/translate.js";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCurrency } from "../../context/currency.jsx";
import { useDropdowns } from "../../hooks/use-dropdowns.js";
import { bookingUrl, carUrl, categoryLabels } from "../../lib/cars.js";
import VehicleText from "./vehicle-text.jsx";

const sortLabels = {
	default: "site.recommended",
	"price-asc": "site.priceLowToHigh",
	"price-desc": "site.priceHighToLow",
};
const dailyPrice = (car) => car.dailyPriceCents / 100;

function Chevron() {
	return (
		<svg className="site-catalogue__tool-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path fill="currentColor" d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06L8.53 10.53a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
		</svg>
	);
}

function CatalogueCard({ car }) {
	const t = useTranslation();
	const { money } = useCurrency();
	return (
		<article className="site-catalogue-card">
			<div className="site-card-media site-catalogue-card__media">
				<Link className="site-card-media__link" to={carUrl(car)}>
					<img src={car.imagePath || undefined} alt={car.name} loading="lazy" />
				</Link>
			</div>
			<div className="site-catalogue-card__body">
				<h3 className="site-catalogue-card__title">
					<Link to={carUrl(car)}>{car.name}</Link>
				</h3>
				<hr className="site-catalogue-card__divider" />
				<ul className="site-catalogue-card__specs">
					{[car.year, car.specs.power, car.specs.transmission, car.specs.drivetrain].filter(Boolean).map((value, index) => (
						<li key={index}>
							<VehicleText text={value} />
						</li>
					))}
				</ul>
				<div className="site-catalogue-card__footer">
					<div className="site-catalogue-card__price">
						<span>{t("site.pricePerDay")}</span>
						<strong>{money(car.dailyPriceCents)} {t("price.perDaySuffix")}</strong>
					</div>
					<Link className="site-catalogue-card__cta" to={bookingUrl(car)}>
						{t("site.requestThisCar")}
					</Link>
				</div>
			</div>
		</article>
	);
}

export default function CatalogueBrowser({ cars, error }) {
	const t = useTranslation();
	const [category, setCategory] = useState("all");
	const [sort, setSort] = useState("default");
	const [range, setRange] = useState(null);
	const [pendingRange, setPendingRange] = useState(null);
	const [dropdown, closeDropdowns] = useDropdowns();

	const allCars = cars || [];
	const prices = allCars.map(dailyPrice);
	const lowestPrice = prices.length ? Math.floor(Math.min(...prices)) : 0;
	const bounds = {
		min: lowestPrice,
		max: Math.max(lowestPrice + 1, Math.ceil(Math.max(lowestPrice, ...prices))),
	};
	const applied = range || bounds;
	const chosen = pendingRange || applied;
	const priceFiltered = applied.min > bounds.min || applied.max < bounds.max;

	const matches = (car, { min, max }) => (category === "all" || car.category === category) && dailyPrice(car) >= min && dailyPrice(car) <= max;
	const visibleCars = allCars.filter((car) => matches(car, applied));
	if (sort === "price-asc") visibleCars.sort((first, second) => dailyPrice(first) - dailyPrice(second));
	if (sort === "price-desc") visibleCars.sort((first, second) => dailyPrice(second) - dailyPrice(first));

	const clamp = (value) => Math.min(bounds.max, Math.max(bounds.min, Math.round(Number(value)) || bounds.min));
	const chooseMin = (event) => setPendingRange({ min: Math.min(clamp(event.target.value), chosen.max), max: chosen.max });
	const chooseMax = (event) => setPendingRange({ min: chosen.min, max: Math.max(clamp(event.target.value), chosen.min) });
	const percent = (value) => `${((value - bounds.min) / (bounds.max - bounds.min)) * 100}%`;

	function applyRange(nextRange) {
		setRange(nextRange);
		setPendingRange(null);
		closeDropdowns();
	}

	if (error) return <p className="app-cars-notice">{t("site.theCatalogueIsCurrentlyUnavailable")}</p>;
	return (
		<>
			<div className="site-catalogue__controls">
				<div className="site-catalogue__filters" role="group" aria-label={t("site.filterCarsByCategory")}>
					{Object.entries({ all: "site.all", ...categoryLabels }).map(([name, label]) => (
						<button key={name} className="site-catalogue__filter" type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
							{t(label)}
						</button>
					))}
				</div>
				<div className="site-catalogue__tools">
					<div className="site-catalogue__sort">
						<span className="site-catalogue__sort-label">{t("site.price")}</span>
						<details className="site-catalogue__tool" {...dropdown("price")}>
							<summary className="site-catalogue__tool-btn" aria-label={t("site.filterByPricePerDay")}>
								<span>{priceFiltered ? `${applied.min}-${applied.max} EUR` : t("site.price")}</span>
								<Chevron />
							</summary>
							<div className="site-catalogue__tool-menu site-catalogue__price">
								<div className="site-catalogue__price-fields">
									{[
										[t("filter.from"), chosen.min, chooseMin],
										[t("filter.to"), chosen.max, chooseMax],
									].map(([label, value, choose]) => (
										<label className="site-catalogue__price-field" key={label}>
											<span className="site-catalogue__price-field-label">{label}</span>
											<span className="site-catalogue__price-input">
												<input type="number" inputMode="numeric" min={bounds.min} max={bounds.max} step="1" value={value} onChange={choose} />
												<span aria-hidden="true">{t("common.eur")}</span>
											</span>
										</label>
									))}
								</div>
								<div className="site-catalogue__price-slider">
									<span className="site-catalogue__price-track" aria-hidden="true" />
									<span className="site-catalogue__price-fill" aria-hidden="true" style={{ "--from": percent(chosen.min), "--to": percent(chosen.max) }} />
									{[
										[t("filter.from"), chosen.min, chooseMin],
										[t("filter.to"), chosen.max, chooseMax],
									].map(([label, value, choose]) => (
										<input
											key={label}
											className="site-catalogue__price-range"
											type="range"
											min={bounds.min}
											max={bounds.max}
											step="1"
											value={value}
											aria-label={label}
											onChange={choose}
										/>
									))}
								</div>
								<div className="site-catalogue__price-actions">
									<p className="site-catalogue__price-count" aria-live="polite">
										{allCars.filter((car) => matches(car, chosen)).length} / {allCars.length} {t("site.cars")}
									</p>
									<button type="button" className="site-catalogue__price-reset" onClick={() => applyRange(null)}>
										{t("site.reset")}
									</button>
									<button type="button" className="site-catalogue__price-apply" onClick={() => applyRange(chosen)}>
										{t("site.show")}
									</button>
								</div>
							</div>
						</details>
					</div>
					<div className="site-catalogue__sort">
						<span className="site-catalogue__sort-label" id="catalogue-sort-label">
							{t("site.sortBy")}
						</span>
						<details className="site-catalogue__tool" {...dropdown("sort")}>
							<summary className="site-catalogue__tool-btn" aria-labelledby="catalogue-sort-label">
								<span>{t(sortLabels[sort])}</span>
								<Chevron />
							</summary>
							<div className="site-catalogue__tool-menu" role="listbox" aria-labelledby="catalogue-sort-label">
								{Object.entries(sortLabels).map(([name, label]) => (
									<button
										key={name}
										className={`site-catalogue__sort-item${name === sort ? " is-active" : ""}`}
										type="button"
										role="option"
										aria-selected={name === sort}
										onClick={() => {
											setSort(name);
											closeDropdowns();
										}}>
										{t(label)}
									</button>
								))}
							</div>
						</details>
					</div>
				</div>
			</div>
			{cars && visibleCars.length === 0 && (
				<p className="site-catalogue__empty">
					{t("site.thereAreNoCarsInThisCategoryYet")}{" "}
					{priceFiltered && (
						<button type="button" className="site-catalogue__empty-reset" onClick={() => applyRange(null)}>
							{t("site.clearThePriceFilter")}
						</button>
					)}
				</p>
			)}
			<div className="site-catalogue__grid">
				{visibleCars.map((car) => (
					<CatalogueCard car={car} key={car.id} />
				))}
			</div>
		</>
	);
}
