import CatalogueBrowser from "../components/catalogue/catalogue-browser.jsx";
import { Endnote, FleetCount } from "../components/catalogue/fleet-facts.jsx";
import SiteLayout from "../components/site/site-layout.jsx";
import { useCatalogue } from "../hooks/use-catalogue.js";
import { usePage } from "../hooks/use-page.js";

export default function CataloguePage() {
  const { cars, catalogue, error } = useCatalogue();
  usePage("Rent a Luxury Car in Paris - from €61/day (30+ days)", "site-body--soft-glow");

  return (
    <SiteLayout page="catalogue">
      <main id="main">
        <section className="site-catalogue" aria-labelledby="catalogue-title">
          <div className="site-conteneur site-catalogue__inner">
            <h1 id="catalogue-title" className="site-catalogue__title">
              Luxury car rental in Paris: all cars
            </h1>
            <CatalogueBrowser cars={cars} error={error} />
          </div>
        </section>
        <section className="site-section site-section--tight" id="fleet-overview">
          <span className="site-section__edge" aria-hidden="true" />
          <div className="site-conteneur">
            <header className="site-section__head">
              <div className="site-section__head-text">
                <h2 className="site-h2">
                  {"Luxury & exotic car rental in Paris: what is in the fleet"}
                </h2>
              </div>
            </header>
            <div style={{ maxWidth: "72ch" }}>
              <p>
                {"SupCars rents luxury and sports cars in Paris. The catalogue currently holds "}
                <FleetCount catalogue={catalogue} />
                {
                  " cars - from a weekend convertible and SUVs to a mid-engined supercar. Every car is rented out in Paris, and each one shows its daily rate, deposit and included kilometres."
                }
              </p>
              <p>
                Daily rates are shown on each car card.
              </p>
              <p>
                The price includes 110 km a day, third-party liability and comprehensive insurance
                with a deductible; the deductible can be reduced and the limit raised up to 500
                km/day for an extra fee. The refundable deposit depends on the car (€1,025-€5,740
                across the catalogue); the exact amount is on each car 's page. Drivers must be at
                least 21 and have held a licence for 2 years; the most powerful cars have stricter
                limits - see the{" "}
                <a href="/information.html?doc=conditions-location">rental conditions</a>
                {" ."}
              </p>
              <h3>Frequently asked questions</h3>
              <div className="site-faq">
                <details className="site-faq__item">
                  <summary className="site-faq__summary">
                    How big is the deposit on a luxury car?
                    <span className="site-faq__icon" aria-hidden="true" />
                  </summary>
                  <div className="site-faq__answer">
                    <p>
                      It depends on the car: across our catalogue the refundable deposit is
                      €8,000 - €15,000. The exact amount is on each car 's page. The deposit is
                      returned once the car comes back undamaged.
                    </p>
                  </div>
                </details>
                <details className="site-faq__item">
                  <summary className="site-faq__summary">
                    Is insurance included in the rental price?
                    <span className="site-faq__icon" aria-hidden="true" />
                  </summary>
                  <div className="site-faq__answer">
                    <p>
                      Yes. Every car 's price includes third-party liability and comprehensive
                      insurance with a deductible. The deductible can be reduced for an extra fee.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>
        <section className="site-action site-action--framer-home" id="contact">
          <div className="site-conteneur site-action__container">
            <p className="site-action__title">
              Send a{" "}
              <em>request</em>
            </p>
            <p className="site-action__text">Book your vehicle today.</p>
            <div className="site-action__actions">
              <a className="site-bouton-principal" href="./catalogue.html">
                Book now
              </a>
            </div>
          </div>
        </section>
      </main>
      <Endnote catalogue={catalogue}>
        {"SupCars rents luxury cars in Paris. The fleet is "}
        <FleetCount catalogue={catalogue} />
        {
          " premium cars - BMW M, Porsche, Corvette and Mercedes-AMG. Insurance is included, we serve customers across Paris, and confirm your booking within one hour."
        }
      </Endnote>
    </SiteLayout>
  );
}
