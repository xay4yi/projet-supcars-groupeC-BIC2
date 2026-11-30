import Logo from "../logo.jsx";

const navigation = [
  { key: "home", href: "./index.html", label: "Home" },
  { key: "catalogue", href: "./catalogue.html", label: "Catalogue" },
  { key: "about", href: "./about-us.html", label: "About us" },
  { key: "contact", href: "./contact-us.html", label: "Contact" },
];
const documents = [
  ["conditions-location", "Rental terms"],
  ["conditions-generales", "Terms and Conditions"],
  ["frais-penalites", "Fees and penalties"],
  ["faq", "FAQ"],
  ["confidentialite", "Privacy Policy"],
  ["conditions-utilisation", "Terms of use"],
];

export default function SiteFooter({ page }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <a href="./index.html" className="site-footer__brand-link">
            <Logo />
            <span>SupCars</span>
          </a>
          <p className="site-footer__tagline">Luxury within reach</p>
        </div>
        <nav className="site-footer__nav" aria-label="Main footer navigation">
          <p className="site-footer__h">Navigation</p>
          <ul>
            {navigation.map(({ key, href, label }) => (
              <li key={key}>
                {key === page ? (
                  <span aria-current="page">{label}</span>
                ) : (
                  <a href={href}>{label}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <nav className="site-footer__nav" aria-label="Secondary footer navigation">
          <p className="site-footer__h">Information</p>
          <ul>
            {documents.map(([name, label]) => (
              <li key={name}>
                <a href={`/information.html?doc=${name}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="site-footer__bottom">
        <small>SupCars 2026 - All rights reserved.</small>
        <div className="site-footer__credits">Made with care in Paris.</div>
      </div>
    </footer>
  );
}
