import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../context/language.jsx";
import { documents, labels } from "../data/information.js";
import { useDropdowns } from "../hooks/use-dropdowns.js";
import { usePage } from "../hooks/use-page.js";

const navigation = [
  ["./index.html", "home"],
  ["./catalogue.html", "catalogue"],
  ["./about-us.html", "about"],
  ["./contact-us.html", "contact"],
];
const languages = [
  ["fr", "FR - Français"],
  ["en", "EN - English"],
];

function DocumentLinks({ text, current }) {
  return Object.entries(documents).map(([name, { key }]) => (
    <a
      key={name}
      href={`./information.html?doc=${name}`}
      aria-current={name === current ? "page" : undefined}
    >
      {text[key]}
    </a>
  ));
}

export default function InformationPage() {
  const documentName = new URLSearchParams(useLocation().search).get("doc");
  const { language, setLanguage } = useLanguage();
  const [languageChanges, setLanguageChanges] = useState(0);
  const [dropdown, closeDropdowns] = useDropdowns();

  const text = labels[language];
  const selected = documents[documentName];
  const content = selected ? selected[language] : null;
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
        <a className="information-header__brand" href="./index.html" aria-label="SupCars">
          SupCars
        </a>
        <nav className="information-header__nav" aria-label={text.mainNavigation}>
          {navigation.map(([href, key]) => (
            <a key={key} href={href}>
              {text[key]}
            </a>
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
                onClick={() => chooseLanguage(code)}
              >
                {name}
              </button>
            ))}
          </div>
        </details>
      </header>
      <main
        id="main"
        key={languageChanges}
        className={`information-main${languageChanges ? " is-entering" : ""}`}
      >
        <section className="information-hero">
          <p className="information-hero__eyebrow">{text.eyebrow}</p>
          <h1>{title}</h1>
          <p>{content && content.intro}</p>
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
                    <h3>{heading}</h3>
                    <p>{body}</p>
                  </section>
                ))}
            </div>
          </article>
        </div>
      </main>
      <footer className="information-footer">
        <a className="information-footer__brand" href="./index.html">
          SupCars
        </a>
        <p>{text.tagline}</p>
        <nav aria-label={text.eyebrow}>
          <DocumentLinks text={text} />
        </nav>
        <small>SupCars 2026</small>
      </footer>
    </>
  );
}
