import Logo from "./logo.jsx";
import { useLanguage } from "../context/language.jsx";

const customerLinks = [
  ["./index.html", "Accueil", "Home"],
  ["./catalogue.html", "Voitures", "Cars"],
  ["./booking.html", "Réserver", "Book"],
];

export default function AppHeader({ links = customerLinks }) {
  const { language } = useLanguage();

  return (
    <header className="app-header">
      <a className="app-brand" href="./index.html" aria-label="SupCars">
        <Logo />
      </a>
      <nav className="app-nav" aria-label="Navigation">
        {links.map(([href, label, englishLabel]) => (
          <a key={href} href={href}>
            {language === "en" && englishLabel ? englishLabel : label}
          </a>
        ))}
      </nav>
    </header>
  );
}
