import FleetPreview from "../components/catalogue/fleet-preview.jsx";
import SiteLayout from "../components/site/site-layout.jsx";
import { usePage } from "../hooks/use-page.js";

export default function IndexPage() {
  usePage("Luxury car rental in Paris - from €61/day", "site-accueil");

  return (
    <SiteLayout page="home">
      <main id="main">
        <section className="banniere-accueil" aria-label="Introduction">
          <div className="banniere-accueil__glow" aria-hidden="true" />
          <div className="site-conteneur banniere-accueil__inner">
            <span className="banniere-accueil__eyebrow">S U P C A R S</span>
            <p className="banniere-accueil__slogan">Luxury within reach</p>
            <h1 className="banniere-accueil__title">
              <span className="banniere-accueil__title-grad">Luxury and fast car rental in Paris</span>
            </h1>
            <p className="banniere-accueil__lead">
              Enjoy a top-tier drive with style, performance and comfort. Rent a premium vehicle and
              elevate your journey. Our office is in Paris 16.
            </p>
            <div className="banniere-accueil__actions">
              <a
                className="banniere-accueil__cta"
                aria-label="Choose your car - open catalogue"
                href="./catalogue.html"
              >
                <span>Choose your car</span>
              </a>
            </div>
          </div>
          <img className="banniere-accueil__car" src="/bmw-location.avif" alt="" aria-hidden="true" />
        </section>
        <section className="site-section site-accueil__catalog" id="catalog">
          <span className="site-section__edge" aria-hidden="true" />
          <div className="site-conteneur">
            <header className="site-section__head site-section__head--row">
              <div className="site-section__head-text">
                <span className="site-eyebrow">Catalogue</span>
                <h2 className="site-h2">Luxury and sports cars for rent</h2>
              </div>
              <div className="site-section__head-actions">
                <a className="site-link-arrow" href="./catalogue.html">
                  Full catalogue
                </a>
              </div>
            </header>
            <FleetPreview />
            <div className="site-accueil__more">
              <a href="./catalogue.html" className="site-accueil__more-link">
                <span>Show more</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>
        </section>
        <section className="site-section" id="prices">
          <span className="site-section__edge" aria-hidden="true" />
          <div className="site-conteneur">
            <header className="site-section__head site-section__head--row">
              <div className="site-section__head-text">
                <span className="site-eyebrow">Prices</span>
                <h2 className="site-h2">Rental prices from €450/day (30+ days)</h2>
              </div>
            </header>
            <div className="site-grid site-grid--5">
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/01</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Lux</h3>
                  <p>from €750/day for 30+ days</p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/02</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Sport +</h3>
                  <p>from €750/day for 30+ days</p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/03</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Sport</h3>
                  <p>from €545/day for 30+ days</p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/04</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>SUV</h3>
                  <p>from €780/day for 30+ days</p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/05</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Basic</h3>
                  <p>from €450/day for 30+ days</p>
                </div>
              </article>
            </div>
          </div>
        </section>
        <section
          className="site-avantages"
          id="advantages"
          aria-labelledby="advantages-title"
        >
          <div className="site-conteneur">
            <h2 className="site-avantages__title" id="advantages-title">
              <span>Our</span>{" "}advantages
            </h2>
            <div className="site-avantages__grid">
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/01</span>
                  <span className="site-avantages__icon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 36l5-10h24l5 10"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13 36h38v10H13z"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20 46v3M44 46v3"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M24 30h16"
                      />
                    </svg>
                  </span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Premium fleet</h3>
                  <p>
                    BMW M models, Chevrolet Corvette C8 and more icons. Regularly serviced and
                    always in top condition.
                  </p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/02</span>
                  <span className="site-avantages__icon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <rect
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        x="16"
                        y="15"
                        width="32"
                        height="34"
                        rx="5"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M24 11v8M40 11v8M16 27h32"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M24 39l5 5 11-12"
                      />
                    </svg>
                  </span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Simple booking</h3>
                  <p>
                    Fast and easy process - choose your car and hit the road in just a few minutes.
                  </p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/03</span>
                  <span className="site-avantages__icon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <circle
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        cx="32"
                        cy="24"
                        r="8"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M18 49c3-8 7.8-12 14-12s11 4 14 12"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M46 18l4 4 7-9"
                      />
                    </svg>
                  </span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Tailored service</h3>
                  <p>
                    We adapt every rental experience to your needs and focus on complete
                    satisfaction.
                  </p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/04</span>
                  <span className="site-avantages__icon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 22h30M17 32h30M17 42h30"
                      />
                      <circle
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        cx="25"
                        cy="22"
                        r="4"
                      />
                      <circle
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        cx="39"
                        cy="32"
                        r="4"
                      />
                      <circle
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        cx="30"
                        cy="42"
                        r="4"
                      />
                    </svg>
                  </span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Flexible terms</h3>
                  <p>Short-term and long-term rentals with flexible terms for your schedule.</p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/05</span>
                  <span className="site-avantages__icon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 35v-5a15 15 0 0 1 30 0v5"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 35h6v10h-3a3 3 0 0 1-3-3zM47 35h-6v10h3a3 3 0 0 0 3-3z"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M41 45c-2 4-5 6-10 6h-4"
                      />
                    </svg>
                  </span>
                </div>
                <div className="site-avantages__copy">
                  <h3>24/7 support</h3>
                  <p>
                    Our team is available non-stop - from last-minute booking to on-road assistance.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
        <section className="site-etapes-location" id="how" aria-labelledby="rental-process-title">
          <div className="site-conteneur">
            <h2 className="site-etapes-location__title" id="rental-process-title">
              <span>How</span>{" "}the rental works
            </h2>
            <div className="site-etapes-location__stage">
              <img
                className="site-etapes-location__image"
                src="/bmw-location.avif"
                alt=""
                aria-hidden="true"
                loading="lazy"
              />
              <article className="site-etapes-location__card">
                <span className="site-etapes-location__num">(01)</span>
                <p>Browse the catalogue and choose the perfect car for your trip.</p>
              </article>
              <article className="site-etapes-location__card">
                <span className="site-etapes-location__num">(02)</span>
                <p>Fill in your rental details and let us handle the rest.</p>
              </article>
              <article className="site-etapes-location__card">
                <span className="site-etapes-location__num">(03)</span>
                <p>Get your booking confirmation and pick up the car hassle-free.</p>
              </article>
              <article className="site-etapes-location__card site-etapes-location__card--cta">
                <span className="site-etapes-location__num">(+)</span>
                <div className="site-etapes-location__cta-copy">
                  <h3>Enjoy the drive</h3>
                  <p>Hit the road in style and experience unique luxury.</p>
                </div>
                <a className="site-etapes-location__button" href="./catalogue.html">
                  <span>Book a car</span>
                </a>
              </article>
            </div>
          </div>
        </section>
        <section className="site-section" id="deposit">
          <span className="site-section__edge" aria-hidden="true" />
          <div className="site-conteneur">
            <header className="site-section__head site-section__head--row">
              <div className="site-section__head-text">
                <span className="site-eyebrow">Terms</span>
                <h2 className="site-h2">Deposit, insurance and mileage</h2>
              </div>
              <div className="site-section__head-actions">
                <a href="/information.html?doc=conditions-location" className="site-link-arrow">
                  Rental terms
                </a>
              </div>
            </header>
            <div className="site-grid site-grid--4">
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/01</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Deposit</h3>
                  <p>
                    The deposit depends on the car and is shown on its page (€1,025-€5,740 across
                    the catalogue). We return it within 72 hours after the car is back. €82 stays
                    blocked for 30 days for fines.
                  </p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/02</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Insurance</h3>
                  <p>
                    Choose the Basic, Comfort or Premium protection package. With Basic you pay the
                    full deposit, with Comfort 50%, with Premium 25%.
                  </p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/03</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Mileage: 110 km/day</h3>
                  <p>
                    110 km/day is included. For a surcharge the limit can be raised, up to 500
                    km/day. Kilometres over the limit are charged per the car 's price list.
                  </p>
                </div>
              </article>
              <article className="site-avantages__card">
                <div className="site-avantages__top">
                  <span className="site-avantages__num">/04</span>
                </div>
                <div className="site-avantages__copy">
                  <h3>Driver 21+</h3>
                  <p>
                    Drivers must be 21 or older with a licence held for at least 2 years. You can
                    drive to EU countries by agreement at no extra charge, but not outside the EU.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
        <section className="site-action site-action--framer-home" id="booking">
          <div className="site-conteneur site-action__container">
            <p className="site-action__title">
              Send a{" "}
              <em>request</em>
            </p>
            <p className="site-action__text">Book your vehicle today.</p>
            <div className="site-action__actions">
              <a className="site-bouton-principal" href="./contact-us.html">
                Book now
              </a>
            </div>
          </div>
        </section>
        <section className="site-section site-accueil__faq" id="faq">
          <span className="site-section__edge" aria-hidden="true" />
          <div className="site-conteneur">
            <header className="site-section__head site-section__head--center">
              <div className="site-section__head-text">
                <span className="site-eyebrow">FAQ</span>
                <h2 className="site-h2">
                  Car rental{" "}
                  <em>FAQ</em>
                </h2>
              </div>
            </header>
            <div className="site-accueil__faq-wrap">
              <div className="site-faq">
                <details className="site-faq__item" open>
                  <summary className="site-faq__summary">
                    Who can drive the rental car?
                    <span className="site-faq__icon" aria-hidden="true" />
                  </summary>
                  <div className="site-faq__answer">
                    <p>
                      Only drivers listed in the rental agreement can drive. Minimum age is 21 and a
                      driving licence held for at least 2 years is required.
                    </p>
                  </div>
                </details>
                <details className="site-faq__item">
                  <summary className="site-faq__summary">
                    How does booking and deposit work?
                    <span className="site-faq__icon" aria-hidden="true" />
                  </summary>
                  <div className="site-faq__answer">
                    <p>
                      We confirm booking by phone or email. The refundable deposit is paid at
                      handover and returned after the car is returned without damage.
                    </p>
                  </div>
                </details>
                <details className="site-faq__item">
                  <summary className="site-faq__summary">
                    What insurance is included?
                    <span className="site-faq__icon" aria-hidden="true" />
                  </summary>
                  <div className="site-faq__answer">
                    <p>
                      The price includes liability and comprehensive insurance with deductible. The
                      deductible can be reduced for an extra fee.
                    </p>
                  </div>
                </details>
                <details className="site-faq__item">
                  <summary className="site-faq__summary">
                    Is there a mileage limit?
                    <span className="site-faq__icon" aria-hidden="true" />
                  </summary>
                  <div className="site-faq__answer">
                    <p>
                      110 km/day is included. For a surcharge the limit can be raised, up to 500
                      km/day. Kilometres over the limit are charged per the car 's price list.
                    </p>
                  </div>
                </details>
              </div>
              <p className="site-accueil__faq-more">
                Didn 't find your answer? See the{" "}
                <a href="/information.html?doc=faq">full FAQ</a>
              </p>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
