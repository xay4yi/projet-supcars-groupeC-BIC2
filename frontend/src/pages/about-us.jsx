import { useTranslation } from "../lib/translate.js";
import { Link } from "react-router-dom";
import { Endnote, FleetCount } from "../components/catalogue/fleet-facts.jsx";
import SiteLayout from "../components/site/site-layout.jsx";
import { useCatalogue } from "../hooks/use-catalogue.js";
import { usePage } from "../hooks/use-page.js";

export default function AboutUsPage() {
	const t = useTranslation();
	const { catalogue } = useCatalogue();
	usePage(t("site.aboutSupcarsWhoWeAreAndHowWeRentLuxuryCars"), "site-body--about-source");

	return (
		<SiteLayout page="about">
			<main id="main">
				<article className="site-apropos">
					<section className="site-apropos__hero">
						<div className="site-apropos__hero-inner">
							<span className="site-apropos__ghost">{t("site.aboutUs")}</span>
							<h1>{t("site.aboutSupcars")}</h1>
							<p>
								{t("site.supcarsWasBornFromTheIdeaOfGivingPeopleEmotionsEveryone")}
							</p>
						</div>
					</section>
					<section className="site-apropos__story">
						<header className="site-apropos__story-head">
							<h2>
								<span>{t("site.our")}</span> {t("site.cars")}
							</h2>
						</header>
						<div className="site-apropos__story-copy">
							<p>
								{
									t("site.everyVehicleInOurFleetIsAToolToRealizeYourGoalsAndDesir")
								}
							</p>
							<p>
								{
									t("site.everyTripWithUsIsNotAboutKilometersItIsAboutEmotionsSty")
								}
							</p>
						</div>
					</section>
					<section className="site-apropos__cta">
						<div className="site-apropos__cta-copy">
							<p className="site-apropos__cta-title">{t("site.sendARequest")}</p>
							<p>{t("site.bookYourVehicleToday")}</p>
							<Link to="/catalogue" className="site-apropos__cta-btn">
								<span>{t("site.bookYourCar")}</span>
							</Link>
						</div>
					</section>
				</article>
			</main>
			<Endnote catalogue={catalogue}>
				{t("site.supcarsIsALuxuryCarRentalInParisWith")}{" "}
				<FleetCount catalogue={catalogue} />
				{" "}{t("site.premiumCarsBmwMPorscheAndMercedesAmgInsuranceIsIncluded")}
			</Endnote>
		</SiteLayout>
	);
}
