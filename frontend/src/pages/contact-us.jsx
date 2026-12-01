import { lazy, Suspense } from "react";
import SiteLayout from "../components/site/site-layout.jsx";
import { useTranslation } from "../context/language.jsx";
import { usePage } from "../hooks/use-page.js";

const ContactForm = lazy(() => import("../components/site/contact-form.jsx"));

export default function ContactUsPage() {
  usePage("Contact SupCars: E-mail and contact form", "site-body--soft-glow");
  const t = useTranslation();

  return (
    <SiteLayout page="contact">
      <main id="main">
        <section className="site-hero site-hero--content site-hero--align-left site-contact-hero">
          <span className="site-hero__edge" aria-hidden="true" />
          <div className="site-conteneur site-hero__container">
            <div className="site-hero__inner">
              <span className="site-eyebrow site-hero__eyebrow">We're here for you</span>
              <h1 className="site-hero__title">
                <em>Contact</em>{" "}SupCars
              </h1>
              <p className="site-hero__lead">
                Send us an e-mail or use the contact form. We usually reply within one hour.
              </p>
            </div>
          </div>
        </section>
        <section className="site-section site-contact-section">
          <span className="site-section__edge" aria-hidden="true" />
          <div className="site-conteneur">
            <div className="site-contact">
              <div className="site-contact__form-wrap">
                <h2 className="site-h3 site-contact__h">Send us a message</h2>
                <p className="site-contact__sub">
                  Fill in the form and we will get back to you using the contact details you
                  provide.
                </p>
                <Suspense fallback={<p role="status">{t("Chargement du formulaire…", "Loading form…")}</p>}>
                  <ContactForm />
                </Suspense>
              </div>
              <aside className="site-contact__sidebar">
                <div className="site-contact__card">
                  <h3 className="site-contact__card-h">Opening hours</h3>
                  <ul className="site-hours">
                    <li>
                      <span>Monday - Friday</span>
                      <strong>09:00-20:00</strong>
                    </li>
                    <li>
                      <span>Saturday - Sunday</span>
                      <strong>10:00-18:00</strong>
                    </li>
                  </ul>
                  <p className="site-contact__hint">Outside opening hours by appointment.</p>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
