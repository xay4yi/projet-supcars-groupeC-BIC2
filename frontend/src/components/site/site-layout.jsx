import { useLayoutEffect } from "react";
import { useLanguage } from "../../context/language.jsx";
import { translatePage } from "../../lib/translate.js";
import SiteFooter from "./site-footer.jsx";
import SiteHeader from "./site-header.jsx";

function ContactButton() {
  return (
    <div className="site-chatfab">
      <a href="./contact-us.html" aria-label="Open the contact form" title="Contact">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      </a>
    </div>
  );
}

export default function SiteLayout({ page, section, children }) {
  const { language } = useLanguage();

  // useLayoutEffect runs before the browser paints, so visitors never see the English text first.
  useLayoutEffect(() => {
    translatePage(language);
  }, [language]);

  return (
    <>
      <SiteHeader page={page} section={section} />
      {children}
      <SiteFooter page={page} />
      <ContactButton />
    </>
  );
}
