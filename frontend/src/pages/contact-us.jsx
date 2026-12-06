import { lazy, Suspense } from "react";
import SiteLayout from "../components/site/site-layout.jsx";
import { useTranslation } from "../lib/translate.js";
import { usePage } from "../hooks/use-page.js";

const ContactForm = lazy(() => import("../components/site/contact-form.jsx"));

export default function ContactUsPage() {
	const t = useTranslation();
	usePage(t("site.contactSupcarsEMailAndContactForm"), "site-body--soft-glow");

	return (
		<SiteLayout page="contact">
			<main id="main">
				<section className="site-hero site-hero--content site-hero--align-left site-contact-hero">
					<span className="site-hero__edge" aria-hidden="true" />
					<div className="site-conteneur site-hero__container">
						<div className="site-hero__inner">
							<span className="site-eyebrow site-hero__eyebrow">{t("site.weReHereForYou")}</span>
							<h1 className="site-hero__title">
								<em>{t("site.contact")}</em> {t("common.brand")}
							</h1>
							<p className="site-hero__lead">{t("site.sendUsAnEMailOrUseTheContactFormWeUsuallyReplyWithinOne")}</p>
						</div>
					</div>
				</section>
				<section className="site-section site-contact-section">
					<span className="site-section__edge" aria-hidden="true" />
					<div className="site-conteneur">
						<div className="site-contact">
							<div className="site-contact__form-wrap">
								<h2 className="site-h3 site-contact__h">{t("site.sendUsAMessage")}</h2>
								<p className="site-contact__sub">{t("site.fillInTheFormAndWeWillGetBackToYouUsingTheContactDetail")}</p>
								<Suspense fallback={<p role="status">{t("site.loadingForm")}</p>}>
									<ContactForm />
								</Suspense>
							</div>
							<aside className="site-contact__sidebar">
								<div className="site-contact__card">
									<h3 className="site-contact__card-h">{t("site.openingHours")}</h3>
									<ul className="site-hours">
										<li>
											<span>{t("site.mondayFriday")}</span>
											<strong>09:00-20:00</strong>
										</li>
										<li>
											<span>{t("site.saturdaySunday")}</span>
											<strong>10:00-18:00</strong>
										</li>
									</ul>
									<p className="site-contact__hint">{t("site.outsideOpeningHoursByAppointment")}</p>
								</div>
							</aside>
						</div>
					</div>
				</section>
			</main>
		</SiteLayout>
	);
}
