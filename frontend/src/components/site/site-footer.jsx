import { useTranslation } from "../../lib/translate.js";
import { Link } from "react-router-dom";
import Logo from "../logo.jsx";

const navigation = [
	{ key: "home", href: "/", label: "site.home" },
	{ key: "catalogue", href: "/catalogue", label: "site.catalogue" },
	{ key: "about", href: "/about-us", label: "site.aboutUs" },
	{ key: "contact", href: "/contact-us", label: "site.contact" },
];
const documents = [
	["conditions-location", "site.rentalTerms"],
	["conditions-generales", "site.termsAndConditions"],
	["frais-penalites", "site.feesAndPenalties"],
	["faq", "site.faq"],
	["confidentialite", "site.privacyPolicy"],
	["conditions-utilisation", "site.termsOfUse"],
];

export default function SiteFooter({ page }) {
	const t = useTranslation();
	return (
		<footer className="site-footer">
			<div className="site-footer__inner">
				<div className="site-footer__brand">
					<Link to="/" className="site-footer__brand-link">
						<Logo />
						<span>{t("common.brand")}</span>
					</Link>
					<p className="site-footer__tagline">{t("site.luxuryWithinReach")}</p>
				</div>
				<nav className="site-footer__nav" aria-label={t("site.mainFooterNavigation")}>
					<p className="site-footer__h">{t("site.navigation")}</p>
					<ul>
						{navigation.map(({ key, href, label }) => (
							<li key={key}>{key === page ? <span aria-current="page">{t(label)}</span> : <Link to={href}>{t(label)}</Link>}</li>
						))}
					</ul>
				</nav>
				<nav className="site-footer__nav" aria-label={t("site.secondaryFooterNavigation")}>
					<p className="site-footer__h">{t("site.information")}</p>
					<ul>
						{documents.map(([name, label]) => (
							<li key={name}>
								<Link to={`/information?doc=${name}`}>{t(label)}</Link>
							</li>
						))}
					</ul>
				</nav>
			</div>
			<div className="site-footer__bottom">
				<small>{t("site.supcars2026AllRightsReserved")}</small>
				<div className="site-footer__credits">{t("site.madeWithCareInParis")}</div>
			</div>
		</footer>
	);
}
