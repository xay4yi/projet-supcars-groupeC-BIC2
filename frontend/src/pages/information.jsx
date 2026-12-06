import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage, useTranslation } from "../lib/translate.js";
import { documents, labels } from "../data/information.js";
import { useDropdowns } from "../hooks/use-dropdowns.js";
import { usePage } from "../hooks/use-page.js";

const navigation = [
	["/", "home"],
	["/catalogue", "catalogue"],
	["/about-us", "about"],
	["/contact-us", "contact"],
];
const languages = [
	["fr", "common.languageFrench"],
	["en", "common.languageEnglish"],
];

function DocumentLinks({ text, current }) {
	return Object.entries(documents).map(([name, { key }]) => (
		<Link key={name} to={`/information?doc=${name}`} aria-current={name === current ? "page" : undefined}>
			{text[key]}
		</Link>
	));
}

export default function InformationPage() {
	const documentName = new URLSearchParams(useLocation().search).get("doc");
	const { language, setLanguage } = useLanguage();
	const t = useTranslation();
	const [languageChanges, setLanguageChanges] = useState(0);
	const [dropdown, closeDropdowns] = useDropdowns();

	const text = Object.fromEntries(Object.entries(labels).map(([key, value]) => [key, t(value)]));
	const selected = documents[documentName];
	const content = selected;
	const title = content ? text[selected.key] : text.notFound;

	usePage(title + " - SupCars", "");

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	function chooseLanguage(code) {
		setLanguage(code);
		setLanguageChanges(languageChanges + 1);
		closeDropdowns();
	}

	return (
		<>
			<header className="information-header">
				<Link className="information-header__brand" to="/" aria-label={t("common.brand")}>
					{t("common.brand")}
				</Link>
				<nav className="information-header__nav" aria-label={text.mainNavigation}>
					{navigation.map(([href, key]) => (
						<Link key={key} to={href}>
							{text[key]}
						</Link>
					))}
				</nav>
				<details className="information-language" {...dropdown("language")}>
					<summary aria-label={text.chooseLanguage}>
						<span>{language.toUpperCase()}</span>
					</summary>
					<div className="information-language__menu">
						{languages.map(([code, name]) => (
							<button
								key={code}
								type="button"
								className={code === language ? "is-active" : undefined}
								aria-current={code === language ? "true" : undefined}
								onClick={() => chooseLanguage(code)}>
								{t(name)}
							</button>
						))}
					</div>
				</details>
			</header>
			<main id="main" key={languageChanges} className={`information-main${languageChanges ? " is-entering" : ""}`}>
				<section className="information-hero">
					<p className="information-hero__eyebrow">{text.eyebrow}</p>
					<h1>{title}</h1>
					<p>{content && t(content.intro)}</p>
				</section>
				<div className="information-layout">
					<nav className="information-nav" aria-label={text.documentNavigation}>
						<DocumentLinks text={text} current={documentName} />
					</nav>
					<article className="information-document" aria-labelledby="information-title">
						<h2 id="information-title">{title}</h2>
						<div className="information-document__sections">
							{content &&
								content.sections.map(({ heading, body }) => (
									<section className="information-document__section" key={heading}>
										<h3>{t(heading)}</h3>
										<p>{t(body)}</p>
									</section>
								))}
						</div>
					</article>
				</div>
			</main>
			<footer className="information-footer">
				<Link className="information-footer__brand" to="/">
					{t("common.brand")}
				</Link>
				<p>{text.tagline}</p>
				<nav aria-label={text.eyebrow}>
					<DocumentLinks text={text} />
				</nav>
				<small>{t("common.brandYear")}</small>
			</footer>
		</>
	);
}
