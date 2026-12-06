import { Link } from "react-router-dom";
import { useTranslation } from "../../lib/translate.js";
import SiteFooter from "./site-footer.jsx";
import SiteHeader from "./site-header.jsx";

function ContactButton() {
	const t = useTranslation();
	return (
		<div className="site-chatfab">
			<Link to="/contact-us" aria-label={t("site.openTheContactForm")} title={t("site.contact")}>
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
					<rect x="3" y="5" width="18" height="14" rx="3" />
					<path d="m4 7 8 6 8-6" />
				</svg>
			</Link>
		</div>
	);
}

export default function SiteLayout({ page, section, children }) {
	return (
		<>
			<SiteHeader page={page} section={section} />
			{children}
			<SiteFooter page={page} />
			<ContactButton />
		</>
	);
}
