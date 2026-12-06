import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import homeCarImage from "../assets/bmw-location.avif";
import SiteLayout from "../components/site/site-layout.jsx";
import { useTranslation } from "../lib/translate.js";
import { usePage } from "../hooks/use-page.js";
import { categoryLabels } from "../lib/cars.js";

const FleetPreview = lazy(() => import("../components/catalogue/fleet-preview.jsx"));
const rentalOffers = [
	["lux", 750],
	["sport-plus", 750],
	["sport", 545],
	["suv", 780],
	["basic", 450],
];

export default function IndexPage() {
	const t = useTranslation();
	usePage(t("site.luxuryCarRentalInParisFrom61Day"), "site-accueil");

	return (
		<SiteLayout page="home">
			<main id="main">
				<section className="banniere-accueil" aria-label={t("site.introduction")}>
					<div className="banniere-accueil__glow" aria-hidden="true" />
					<div className="site-conteneur banniere-accueil__inner">
						<span className="banniere-accueil__eyebrow">{t("common.brandSpaced")}</span>
						<p className="banniere-accueil__slogan">{t("site.luxuryWithinReach")}</p>
						<h1 className="banniere-accueil__title">
							<span className="banniere-accueil__title-grad">{t("site.luxuryAndFastCarRentalInParis")}</span>
						</h1>
						<p className="banniere-accueil__lead">
							{t("site.enjoyATopTierDriveWithStylePerformanceAndComfortRentAPr")}
						</p>
						<div className="banniere-accueil__actions">
							<Link className="banniere-accueil__cta" aria-label={t("site.chooseYourCarOpenCatalogue")} to="/catalogue">
								<span>{t("site.chooseYourCar")}</span>
							</Link>
						</div>
					</div>
					<img className="banniere-accueil__car" src={homeCarImage} alt="" aria-hidden="true" />
				</section>
				<section className="site-section site-accueil__catalog" id="catalog">
					<span className="site-section__edge" aria-hidden="true" />
					<div className="site-conteneur">
						<header className="site-section__head site-section__head--row">
							<div className="site-section__head-text">
								<span className="site-eyebrow">{t("site.catalogue")}</span>
								<h2 className="site-h2">{t("site.luxuryAndSportsCarsForRent")}</h2>
							</div>
							<div className="site-section__head-actions">
								<Link className="site-link-arrow" to="/catalogue">
									{t("site.fullCatalogue")}
								</Link>
							</div>
						</header>
						<Suspense fallback={<p role="status">{t("site.loadingCarListings")}</p>}>
							<FleetPreview />
						</Suspense>
						<div className="site-accueil__more">
							<Link to="/catalogue" className="site-accueil__more-link">
								<span>{t("site.showMore")}</span>
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
									<path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
								</svg>
							</Link>
						</div>
					</div>
				</section>
				<section className="site-section" id="prices">
					<span className="site-section__edge" aria-hidden="true" />
					<div className="site-conteneur">
						<header className="site-section__head site-section__head--row">
							<div className="site-section__head-text">
								<span className="site-eyebrow">{t("site.prices")}</span>
								<h2 className="site-h2">{t("site.rentalPricesFrom450Day30Days")}</h2>
							</div>
						</header>
						<div className="site-grid site-grid--5">
							{rentalOffers.map(([category, price], index) => (
								<article className="site-avantages__card" key={category}>
									<div className="site-avantages__top">
										<span className="site-avantages__num">{`/0${index + 1}`}</span>
									</div>
									<div className="site-avantages__copy">
										<h3>{t(categoryLabels[category])}</h3>
										<p>{t("home.priceFrom", { price })}</p>
									</div>
								</article>
							))}
						</div>
					</div>
				</section>
				<section className="site-avantages" id="advantages" aria-labelledby="advantages-title">
					<div className="site-conteneur">
						<h2 className="site-avantages__title" id="advantages-title">
							<span>{t("site.our")}</span> {t("site.advantages")}
						</h2>
						<div className="site-avantages__grid">
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/01</span>
									<span className="site-avantages__icon" aria-hidden="true">
										<svg viewBox="0 0 64 64" fill="none">
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 36l5-10h24l5 10" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M13 36h38v10H13z" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M20 46v3M44 46v3" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M24 30h16" />
										</svg>
									</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.premiumFleet")}</h3>
									<p>{t("site.bmwMModelsChevroletCorvetteC8AndMoreIconsRegularlyServi")}</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/02</span>
									<span className="site-avantages__icon" aria-hidden="true">
										<svg viewBox="0 0 64 64" fill="none">
											<rect stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" x="16" y="15" width="32" height="34" rx="5" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M24 11v8M40 11v8M16 27h32" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M24 39l5 5 11-12" />
										</svg>
									</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.simpleBooking")}</h3>
									<p>{t("site.fastAndEasyProcessChooseYourCarAndHitTheRoadInJustAFewM")}</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/03</span>
									<span className="site-avantages__icon" aria-hidden="true">
										<svg viewBox="0 0 64 64" fill="none">
											<circle stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" cx="32" cy="24" r="8" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M18 49c3-8 7.8-12 14-12s11 4 14 12" />
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M46 18l4 4 7-9" />
										</svg>
									</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.tailoredService")}</h3>
									<p>{t("site.weAdaptEveryRentalExperienceToYourNeedsAndFocusOnComple")}</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/04</span>
									<span className="site-avantages__icon" aria-hidden="true">
										<svg viewBox="0 0 64 64" fill="none">
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M17 22h30M17 32h30M17 42h30" />
											<circle stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" cx="25" cy="22" r="4" />
											<circle stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" cx="39" cy="32" r="4" />
											<circle stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" cx="30" cy="42" r="4" />
										</svg>
									</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.flexibleTerms")}</h3>
									<p>{t("site.shortTermAndLongTermRentalsWithFlexibleTermsForYourSche")}</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/05</span>
									<span className="site-avantages__icon" aria-hidden="true">
										<svg viewBox="0 0 64 64" fill="none">
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M17 35v-5a15 15 0 0 1 30 0v5" />
											<path
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
												d="M17 35h6v10h-3a3 3 0 0 1-3-3zM47 35h-6v10h3a3 3 0 0 0 3-3z"
											/>
											<path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M41 45c-2 4-5 6-10 6h-4" />
										</svg>
									</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.upport")}</h3>
									<p>{t("site.ourTeamIsAvailableNonStopFromLastMinuteBookingToOnRoadA")}</p>
								</div>
							</article>
						</div>
					</div>
				</section>
				<section className="site-etapes-location" id="how" aria-labelledby="rental-process-title">
					<div className="site-conteneur">
						<h2 className="site-etapes-location__title" id="rental-process-title">
							<span>{t("site.how")}</span> {t("site.theRentalWorks")}
						</h2>
						<div className="site-etapes-location__stage">
							<img className="site-etapes-location__image" src={homeCarImage} alt="" aria-hidden="true" loading="lazy" />
							<article className="site-etapes-location__card">
								<span className="site-etapes-location__num">(01)</span>
								<p>{t("site.browseTheCatalogueAndChooseThePerfectCarForYourTrip")}</p>
							</article>
							<article className="site-etapes-location__card">
								<span className="site-etapes-location__num">(02)</span>
								<p>{t("site.fillInYourRentalDetailsAndLetUsHandleTheRest")}</p>
							</article>
							<article className="site-etapes-location__card">
								<span className="site-etapes-location__num">(03)</span>
								<p>{t("site.getYourBookingConfirmationAndPickUpTheCarHassleFree")}</p>
							</article>
							<article className="site-etapes-location__card site-etapes-location__card--cta">
								<span className="site-etapes-location__num">(+)</span>
								<div className="site-etapes-location__cta-copy">
									<h3>{t("site.enjoyTheDrive")}</h3>
									<p>{t("site.hitTheRoadInStyleAndExperienceUniqueLuxury")}</p>
								</div>
								<Link className="site-etapes-location__button" to="/catalogue">
									<span>{t("site.bookACar")}</span>
								</Link>
							</article>
						</div>
					</div>
				</section>
				<section className="site-section" id="deposit">
					<span className="site-section__edge" aria-hidden="true" />
					<div className="site-conteneur">
						<header className="site-section__head site-section__head--row">
							<div className="site-section__head-text">
								<span className="site-eyebrow">{t("site.terms")}</span>
								<h2 className="site-h2">{t("site.depositInsuranceAndMileage")}</h2>
							</div>
							<div className="site-section__head-actions">
								<Link to="/information?doc=conditions-location" className="site-link-arrow">
									{t("site.rentalTerms")}
								</Link>
							</div>
						</header>
						<div className="site-grid site-grid--4">
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/01</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.deposit")}</h3>
									<p>
										{t("site.theDepositDependsOnTheCarAndIsShownOnItsPage10255740Acr")}
									</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/02</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.insurance")}</h3>
									<p>{t("site.chooseTheBasicComfortOrPremiumProtectionPackageWithBasi")}</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/03</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.mileage110KmDay")}</h3>
									<p>
										{t("site.mDayIsIncludedForASurchargeTheLimitCanBeRaisedUpTo500Km")}
									</p>
								</div>
							</article>
							<article className="site-avantages__card">
								<div className="site-avantages__top">
									<span className="site-avantages__num">/04</span>
								</div>
								<div className="site-avantages__copy">
									<h3>{t("site.driver21")}</h3>
									<p>
										{t("site.driversMustBe21OrOlderWithALicenceHeldForAtLeast2YearsY")}
									</p>
								</div>
							</article>
						</div>
					</div>
				</section>
				<section className="site-action site-action--framer-home" id="booking">
					<div className="site-conteneur site-action__container">
						<p className="site-action__title">
							{t("site.sendA")} <em>{t("site.request")}</em>
						</p>
						<p className="site-action__text">{t("site.bookYourVehicleToday")}</p>
						<div className="site-action__actions">
							<Link className="site-bouton-principal" to="/contact-us">
								{t("site.bookNow")}
							</Link>
						</div>
					</div>
				</section>
				<section className="site-section site-accueil__faq" id="faq">
					<span className="site-section__edge" aria-hidden="true" />
					<div className="site-conteneur">
						<header className="site-section__head site-section__head--center">
							<div className="site-section__head-text">
								<span className="site-eyebrow">{t("site.faq")}</span>
								<h2 className="site-h2">
									{t("site.carRental")} <em>{t("site.faq")}</em>
								</h2>
							</div>
						</header>
						<div className="site-accueil__faq-wrap">
							<div className="site-faq">
								<details className="site-faq__item" open>
									<summary className="site-faq__summary">
										{t("site.whoCanDriveTheRentalCar")}
										<span className="site-faq__icon" aria-hidden="true" />
									</summary>
									<div className="site-faq__answer">
										<p>{t("site.onlyDriversListedInTheRentalAgreementCanDriveMinimumAge")}</p>
									</div>
								</details>
								<details className="site-faq__item">
									<summary className="site-faq__summary">
										{t("site.howDoesBookingAndDepositWork")}
										<span className="site-faq__icon" aria-hidden="true" />
									</summary>
									<div className="site-faq__answer">
										<p>
											{t("site.weConfirmBookingByPhoneOrEmailTheRefundableDepositIsPai")}
										</p>
									</div>
								</details>
								<details className="site-faq__item">
									<summary className="site-faq__summary">
										{t("site.whatInsuranceIsIncluded")}
										<span className="site-faq__icon" aria-hidden="true" />
									</summary>
									<div className="site-faq__answer">
										<p>{t("site.thePriceIncludesLiabilityAndComprehensiveInsuranceWithD")}</p>
									</div>
								</details>
								<details className="site-faq__item">
									<summary className="site-faq__summary">
										{t("site.isThereAMileageLimit")}
										<span className="site-faq__icon" aria-hidden="true" />
									</summary>
									<div className="site-faq__answer">
										<p>
											{t("site.mDayIsIncludedForASurchargeTheLimitCanBeRaisedUpTo500Km")}
										</p>
									</div>
								</details>
							</div>
							<p className="site-accueil__faq-more">
								{t("site.didnTFindYourAnswerSeeThe")} <Link to="/information?doc=faq">{t("site.fullFaq")}</Link>
							</p>
						</div>
					</div>
				</section>
			</main>
		</SiteLayout>
	);
}
