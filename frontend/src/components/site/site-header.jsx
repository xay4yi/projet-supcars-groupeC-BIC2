import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCurrency } from "../../context/currency.jsx";
import { useLanguage, useTranslation } from "../../lib/translate.js";
import { useDropdowns } from "../../hooks/use-dropdowns.js";
import { adminFlagKey } from "../../lib/api.js";
import Logo from "../logo.jsx";

const navigation = [
	{ key: "home", href: "/", label: "site.home" },
	{ key: "catalogue", href: "/catalogue", label: "site.catalogue" },
	{ key: "about", href: "/about-us", label: "site.aboutUs" },
	{ key: "contact", href: "/contact-us", label: "site.contact" },
];
const accountLink = { key: "account", href: "/account", label: "site.myAccount" };
const adminLink = { key: "admin", href: "/admin", label: "site.administration" };
const languages = [
	["fr", "site.french"],
	["en", "site.english"],
];

function LanguageMenu({ mini, dropdown, onChosen }) {
	const t = useTranslation();
	const { language, setLanguage } = useLanguage();

	function choose(event, code) {
		event.preventDefault();
		setLanguage(code);
		onChosen();
	}

	return (
		<details className={mini ? "site-entete__langmini-wrap" : "site-entete__lang"} {...dropdown}>
			<summary className={mini ? "site-entete__chip site-entete__langmini" : "site-entete__langbtn"} aria-label={t("site.selectLanguage")}>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path
						d="M4 5h10M9 3v2m-4 0c0 4 3 8 5 10M13 5c-1 4-4 8-7 10m9 8 4-10 4 10m-7-3h6"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
				<span>{language.toUpperCase()}</span>
			</summary>
			<div className="site-entete__langmenu" role="listbox" aria-label={t("site.selectLanguage")}>
				{languages.map(([code, name]) => (
					<a
						key={code}
						className={`site-entete__langitem${code === language ? " is-active" : ""}`}
						href="#"
						aria-current={code === language ? "true" : undefined}
						onClick={(event) => choose(event, code)}>
						<span className="site-entete__langcode">{code.toUpperCase()}</span>
						<span className="site-entete__langname">{t(name)}</span>
					</a>
				))}
			</div>
		</details>
	);
}

function CurrencyMenu({ mini, dropdown, onChosen }) {
	const t = useTranslation();
	const { currencies, currency, setCurrency } = useCurrency();
	return (
		<details className={`site-currency ${mini ? "site-currency--mini" : "site-currency--nav"}`} {...dropdown}>
			<summary className={`site-currency__trigger${mini ? " site-currency__trigger--mini" : ""}`} aria-label={t("site.selectCurrency")}>
				<span>{currency}</span>
			</summary>
			<div className="site-currency__menu" role="listbox" aria-label={t("site.selectCurrency")}>
				{currencies.map((code) => (
					<button
						key={code}
						type="button"
						className={`site-currency__option${code === currency ? " is-active" : ""}`}
						aria-current={code === currency ? "true" : undefined}
						onClick={() => {
							setCurrency(code);
							onChosen();
						}}>
						<span>{code}</span>
					</button>
				))}
			</div>
		</details>
	);
}

export default function SiteHeader({ page, section }) {
	const t = useTranslation();
	const [dropdown, closeDropdowns] = useDropdowns();
	const isAdmin = localStorage.getItem(adminFlagKey) === "1";
	const links = navigation.concat(isAdmin ? adminLink : accountLink);

	useEffect(() => {
		function closeOnOutsideClick(event) {
			if (!event.target.closest("details")) closeDropdowns();
		}
		document.addEventListener("click", closeOnOutsideClick);
		return () => document.removeEventListener("click", closeOnOutsideClick);
	}, []);

	return (
		<header className="site-entete">
			<div className="site-entete__row">
				<Link className="site-entete__chip site-entete__brand" to="/" aria-label={t("common.brand")}>
					<Logo />
				</Link>
				<nav className="site-entete__pill site-entete__pill--nav" aria-label={t("site.mainNavigation")}>
					<ul className="site-entete__list">
						{links.map(({ key, href, label }, index) => {
							const active = key === page || key === section;
							const linkClass = `site-entete__link${active ? " is-active" : ""}`;
							const content = (
								<>
									{key === "home" && (
										<svg className="site-entete__home-ico" width="16" height="16" viewBox="0 0 20 21" fill="currentColor" aria-hidden="true">
											<path d="M10 2.8 2.5 8.7v8.5c0 .7.6 1.3 1.3 1.3h3.5v-6h5.4v6h3.5c.7 0 1.3-.6 1.3-1.3V8.7L10 2.8Z" />
										</svg>
									)}
									<span>{t(label)}</span>
								</>
							);
							return (
								<li key={key} className={`site-entete__li${active ? " is-active" : ""}${key === "home" ? " is-home" : ""}`}>
									{key === page ? (
										<span className={linkClass} aria-current="page">
											{content}
										</span>
									) : (
										<Link className={linkClass} to={href} aria-current={active ? "location" : undefined}>
											{content}
										</Link>
									)}
									{index < links.length - 1 && <span className="site-entete__sep" aria-hidden="true" />}
								</li>
							);
						})}
					</ul>
					<span className="site-entete__divider" aria-hidden="true" />
					<LanguageMenu dropdown={dropdown("language")} onChosen={closeDropdowns} />
					<span className="site-entete__divider" aria-hidden="true" />
					<CurrencyMenu dropdown={dropdown("currency")} onChosen={closeDropdowns} />
				</nav>
				<LanguageMenu mini dropdown={dropdown("language-mini")} onChosen={closeDropdowns} />
				<CurrencyMenu mini dropdown={dropdown("currency-mini")} onChosen={closeDropdowns} />
			</div>
		</header>
	);
}
