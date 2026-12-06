import { useTranslation } from "../lib/translate.js";
import { Link } from "react-router-dom";
import CatalogueBrowser from "../components/catalogue/catalogue-browser.jsx";
import { Endnote, FleetCount } from "../components/catalogue/fleet-facts.jsx";
import SiteLayout from "../components/site/site-layout.jsx";
import { useCatalogue } from "../hooks/use-catalogue.js";
import { usePage } from "../hooks/use-page.js";

export default function CataloguePage() {
	const t = useTranslation();
	const { cars, catalogue, error } = useCatalogue();
	usePage(t("site.rentALuxuryCarInParisFrom61Day30Days"), "site-body--soft-glow");

	return (
		<SiteLayout page="catalogue">
			<main id="main">
				<section className="site-catalogue" aria-labelledby="catalogue-title">
					<div className="site-conteneur site-catalogue__inner">
						<h1 id="catalogue-title" className="site-catalogue__title">
							{t("site.luxuryCarRentalInParisAllCars")}
						</h1>
						<CatalogueBrowser cars={cars} error={error} />
					</div>
				</section>
				<section className="site-section site-section--tight" id="fleet-overview">
					<span className="site-section__edge" aria-hidden="true" />
					<div className="site-conteneur">
						<header className="site-section__head">
							<div className="site-section__head-text">
								<h2 className="site-h2">{t("site.luxuryExoticCarRentalInParisWhatIsInTheFleet")}</h2>
							</div>
						</header>
						<div style={{ maxWidth: "72ch" }}>
							<p>
								{t("site.supcarsRentsLuxuryAndSportsCarsInParisTheCatalogueCurre")}{" "}
								<FleetCount catalogue={catalogue} />
								{" "}{t("site.carsFromAWeekendConvertibleAndSuvsToAMidEnginedSupercar")}
							</p>
							<p>{t("site.dailyRatesAreShownOnEachCarCard")}</p>
							<p>
								{t("site.thePriceIncludes110KmADayThirdPartyLiabilityAndComprehe")}{" "}
								<Link to="/information?doc=conditions-location">{t("site.rentalConditions")}</Link>
								{" ."}
							</p>
							<h3>{t("site.frequentlyAskedQuestions")}</h3>
							<div className="site-faq">
								<details className="site-faq__item">
									<summary className="site-faq__summary">
										{t("site.howBigIsTheDepositOnALuxuryCar")}
										<span className="site-faq__icon" aria-hidden="true" />
									</summary>
									<div className="site-faq__answer">
										<p>
											{t("site.itDependsOnTheCarAcrossOurCatalogueTheRefundableDeposit")}
										</p>
									</div>
								</details>
								<details className="site-faq__item">
									<summary className="site-faq__summary">
										{t("site.isInsuranceIncludedInTheRentalPrice")}
										<span className="site-faq__icon" aria-hidden="true" />
									</summary>
									<div className="site-faq__answer">
										<p>
											{t("site.yesEveryCarSPriceIncludesThirdPartyLiabilityAndComprehe")}
										</p>
									</div>
								</details>
							</div>
						</div>
					</div>
				</section>
				<section className="site-action site-action--framer-home" id="contact">
					<div className="site-conteneur site-action__container">
						<p className="site-action__title">
							{t("site.sendA")} <em>{t("site.request")}</em>
						</p>
						<p className="site-action__text">{t("site.bookYourVehicleToday")}</p>
						<div className="site-action__actions">
							<Link className="site-bouton-principal" to="/catalogue">
								{t("site.bookNow")}
							</Link>
						</div>
					</div>
				</section>
			</main>
			<Endnote catalogue={catalogue}>
				{t("site.supcarsRentsLuxuryCarsInParisTheFleetIs")}{" "}
				<FleetCount catalogue={catalogue} />
				{" "}{t("site.premiumCarsBmwMPorscheCorvetteAndMercedesAmgInsuranceIs")}
			</Endnote>
		</SiteLayout>
	);
}
