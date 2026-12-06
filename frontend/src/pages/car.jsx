import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CarDetails from "../components/catalogue/car-details.jsx";
import { Endnote } from "../components/catalogue/fleet-facts.jsx";
import VehicleText from "../components/catalogue/vehicle-text.jsx";
import SiteLayout from "../components/site/site-layout.jsx";
import { useCurrency } from "../context/currency.jsx";
import { useTranslation } from "../lib/translate.js";
import { useCatalogue } from "../hooks/use-catalogue.js";
import { usePage } from "../hooks/use-page.js";
import { request } from "../lib/api.js";
import { bookingUrl, categoryLabels } from "../lib/cars.js";

const fallbackDescription = "site.thisCarIsAvailableForRentInParisContactOurTeamToPlanYou";
const unavailableText = "site.thisCarIsNoLongerAvailablePleaseReturnToTheCatalogueToS";

export default function CarPage() {
	const [status, setStatus] = useState("loading");
	const [loadError, setLoadError] = useState("");
	const [car, setCar] = useState(null);
	const [similarCars, setSimilarCars] = useState([]);
	const { catalogue } = useCatalogue();
	const { money } = useCurrency();
	const t = useTranslation();

	useEffect(() => {
		const controller = new AbortController();
		async function loadCar() {
			const id = new URLSearchParams(window.location.search).get("id");
			if (!id) {
				setStatus("missing");
				return;
			}
			try {
				const result = await request("/api/cars/" + id, { signal: controller.signal, cache: "no-store" });
				setCar(result.car);
				setSimilarCars(result.similarCars);
				setStatus("found");
			} catch (error) {
				if (controller.signal.aborted) return;
				if (error.status === 400 || error.status === 404) {
					setStatus("missing");
				} else {
					setLoadError(error.message);
					setStatus("error");
				}
			}
		}
		loadCar();
		return () => controller.abort();
	}, [catalogue?.updatedAt]);

	let pageTitle = t("site.carRentalInParisSupcars");
	let eyebrow = t("common.brand");
	let heading = t("site.carRentalInParis");
	let description = "";
	if (status === "found") {
		pageTitle = car.name + " | SupCars";
		eyebrow = car.make + " - " + car.year;
		heading = <>{car.name} {t("car.rentalInParisSuffix")}</>;
		description = car.description ? <VehicleText text={car.description} /> : t(fallbackDescription);
	}
	if (status === "missing") {
		pageTitle = t("site.carUnavailableSupcars");
		eyebrow = t("site.supcarsFleet");
		heading = t("site.carUnavailable");
		description = t(unavailableText);
	}
	if (status === "error") {
		pageTitle = t("site.unableToLoadSupcars");
		heading = <span data-no-translate>{t("site.unableToLoad")}</span>;
		description = <span data-no-translate>{loadError}</span>;
	}
	usePage(pageTitle, "site-body--soft-glow");

	return (
		<SiteLayout section="catalogue">
			<main id="main">
				<section className="site-hero site-hero--content site-hero--align-left site-car-hero">
					<div className="site-conteneur site-hero__container">
						<div className="site-hero__inner">
							<span className="site-eyebrow site-hero__eyebrow">{eyebrow}</span>
							<p className="site-hero__lead">{status === "found" && <>{t(categoryLabels[car.category])} {t("car.availableForBookingSuffix")}</>}</p>
							<div className="site-hero__actions">
								<h1 className="site-car-hero__title">{heading}</h1>
								{status !== "loading" && <p className="site-car-hero__answer">{description}</p>}
								<div className="site-car-hero__booking">
									{status === "found" && (
										<div className="site-car-hero__price">
											<span className="site-car-hero__price-label">{t("site.pricePerDay")}</span>
											<span className="site-car-hero__price-value">
												<span className="site-car-hero__price-amount">{money(car.dailyPriceCents)}</span>
											</span>
										</div>
									)}
									<Link className="site-bouton-principal" to={status === "found" ? bookingUrl(car) : "/catalogue"}>
										{status === "found" ? t("site.bookNow") : t("site.viewCatalogue")}
									</Link>
									{status === "found" && car.galleryImages.length > 0 && (
										<a className="site-car-hero__photos" href="#gallery">
											{t("site.viewPhotos")}
										</a>
									)}
								</div>
								{status === "found" && (
									<figure className="site-car-hero__media">
										<img src={car.imagePath} alt={car.name} width="1600" height="900" />
									</figure>
								)}
							</div>
						</div>
					</div>
				</section>
				{status === "found" && <CarDetails car={car} similarCars={similarCars} />}
			</main>
			<Endnote catalogue={catalogue} />
		</SiteLayout>
	);
}
