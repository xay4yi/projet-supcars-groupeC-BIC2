import { useTranslation } from "../../lib/translate.js";
import { Link } from "react-router-dom";
import { useCurrency } from "../../context/currency.jsx";
import { carUrl, specFields } from "../../lib/cars.js";
import CarGallery from "./car-gallery.jsx";
import VehicleText from "./vehicle-text.jsx";

const comparedKeys = ["power", "acceleration", "drivetrain", "transmission", "seats"];
const highlightKeys = ["power", "acceleration", "topSpeed", "drivetrain"];
const highlightCount = 3;

function Section({ id, eyebrow, title, children }) {
	return (
		<section className="site-section site-section--tight app-vehicle-section" id={id}>
			<div className="site-conteneur">
				<header className="site-section__head">
					<span className="site-eyebrow">{eyebrow}</span>
					<h2 className="site-h2">{title}</h2>
				</header>
				{children}
			</div>
		</section>
	);
}

function FactTable({ label, rows }) {
	return (
		<dl className="site-spec-table site-spec-table--cols-2" aria-label={label}>
			{rows.map(([name, value]) => (
				<div className="site-spec-table__row" key={name}>
					<dt className="site-spec-table__label">{name}</dt>
					<dd className="site-spec-table__value">{value}</dd>
				</div>
			))}
		</dl>
	);
}

function Comparison({ cars }) {
	const t = useTranslation();
	const { money } = useCurrency();
	const rows = specFields.filter(({ key }) => comparedKeys.includes(key) && cars.some((car) => car.specs[key]));
	return (
		<div className="app-vehicle-compare">
			<table>
				<thead>
					<tr>
						<td />
						{cars.map((car, index) => (
							<th scope="col" key={car.id}>
								{car.imagePath && <img src={car.imagePath} alt="" loading="lazy" />}
								{index === 0 ? car.name : <Link to={carUrl(car)}>{car.name}</Link>}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map(({ key, label }) => (
						<tr key={key}>
							<th scope="row">{t(label)}</th>
							{cars.map((car) => (
								<td key={car.id}>{car.specs[key] ? <VehicleText text={car.specs[key]} /> : "-"}</td>
							))}
						</tr>
					))}
					<tr>
						<th scope="row">{t("site.pricePerDay")}</th>
						{cars.map((car) => (
							<td key={car.id}>{money(car.dailyPriceCents)}</td>
						))}
					</tr>
				</tbody>
			</table>
		</div>
	);
}

export default function CarDetails({ car, similarCars }) {
	const t = useTranslation();
	const { money } = useCurrency();
	const filledSpecs = specFields.filter(({ key }) => car.specs[key]);
	const highlights = filledSpecs.filter(({ key }) => highlightKeys.includes(key)).slice(0, highlightCount);
	const included = [
		[t("site.rentalPrice"), <>{money(car.dailyPriceCents)} {t("price.perDaySuffix")}</>],
		[t("site.refundableDeposit"), money(car.depositCents)],
		[t("site.mileageIncluded"), t("site.mDay")],
		[t("site.minimumAge"), t("site.earsLicenceHeldFor2Years")],
		[t("site.insurance"), t("site.includedInThePrice")],
		[t("site.depositRefund"), t("site.within72HoursOfReturn")],
	];
	const specifications = [...filledSpecs.map(({ key, label }) => [t(label), <VehicleText text={car.specs[key]} />]), [t("site.year"), car.year]];

	return (
		<>
			<Section eyebrow={t("site.rental")} title={t("site.whatSIncluded")}>
				<FactTable label={t("site.whatSIncluded")} rows={included} />
			</Section>
			<Section eyebrow={t("site.technicalData")} title={<>{car.name} {t("car.specificationsSuffix")}</>}>
				<FactTable label={t("site.vehicleSpecifications")} rows={specifications} />
			</Section>
			{similarCars.length > 0 && (
				<Section eyebrow={t("site.comparison")} title={t("site.compareWithSimilarCars")}>
					<Comparison cars={[car, ...similarCars]} />
				</Section>
			)}
			{car.galleryImages.length > 0 && (
				<Section id="gallery" eyebrow={t("site.gallery")} title={<>{car.name} {t("common.photosSuffix")}</>}>
					<CarGallery car={car} />
				</Section>
			)}
			{highlights.length > 0 && (
				<Section
					eyebrow={t("site.highlights")}
					title={
						<>
							{t("site.whyChoose")} <em>{car.name}</em>
						</>
					}>
					<ul className="app-vehicle-highlights">
						{highlights.map(({ key, label }) => (
							<li key={key}>
								<strong>
									<VehicleText text={car.specs[key]} />
								</strong>
								<span>{t(label)}</span>
							</li>
						))}
					</ul>
				</Section>
			)}
			{car.equipment.length > 0 && (
				<Section eyebrow={t("site.equipment")} title={t("site.whatSInside")}>
					<ul className="app-vehicle-equipment">
						{car.equipment.map((item, index) => (
							<li key={index}>
								<VehicleText text={item} />
							</li>
						))}
					</ul>
				</Section>
			)}
		</>
	);
}
