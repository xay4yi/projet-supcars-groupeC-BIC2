import { Link } from "react-router-dom";
import { useTranslation } from "../lib/translate.js";
import Logo from "./logo.jsx";

const customerLinks = [
	["/", "navigation.home"],
	["/catalogue", "navigation.cars"],
	["/booking", "navigation.book"],
];

export default function AppHeader({ links = customerLinks }) {
	const t = useTranslation();

	return (
		<header className="app-header">
			<Link className="app-brand" to="/" aria-label={t("common.brand")}>
				<Logo />
			</Link>
			<nav className="app-nav" aria-label={t("site.navigation")}>
				{links.map(([href, label]) => (
					<Link key={href} to={href}>
						{t(label)}
					</Link>
				))}
			</nav>
		</header>
	);
}
