import { Endnote, FleetCount } from "../components/catalogue/fleet-facts.jsx";
import SiteLayout from "../components/site/site-layout.jsx";
import { useCatalogue } from "../hooks/use-catalogue.js";
import { usePage } from "../hooks/use-page.js";

export default function AboutUsPage() {
  const { catalogue } = useCatalogue();
  usePage("About SupCars: Who We Are and How We Rent Luxury Cars", "site-body--about-source");

  return (
    <SiteLayout page="about">
      <main id="main">
        <article className="site-apropos">
          <section className="site-apropos__hero">
            <div className="site-apropos__hero-inner">
              <span className="site-apropos__ghost">About us</span>
              <h1>About SupCars</h1>
              <p>
                SUPCARS was born from the idea of giving people emotions everyone should experience
                at least once - sitting behind the wheel of a car that is not only impressive but
                unforgettable from the first turn of the key. Every car for us is energy, character
                and an extension of your temperament.
              </p>
            </div>
          </section>
          <section className="site-apropos__story">
            <header className="site-apropos__story-head">
              <h2>
                <span>Our</span>{" "}cars
              </h2>
            </header>
            <div className="site-apropos__story-copy">
              <p>
                {
                  "Every vehicle in our fleet is a tool to realize your goals and desires. It can become the key to an unforgettable journey, a bold date, or a quiet evening drive where the city goes silent and the engine sounds like your inner freedom.\n\nWe know a car can change not only your mood, but how you feel about yourself. That is why SUPCARS offers more than rental - we offer moments that stay with you for years."
                }
              </p>
              <p>
                {
                  "Every trip with us is not about kilometers. It is about emotions, style and the feeling that you are exactly where you belong - behind the wheel of your own story.\n\nSUPCARS is not just about cars. It is about feelings that can improve your day, and sometimes even your whole life."
                }
              </p>
            </div>
          </section>
          <section className="site-apropos__cta">
            <div className="site-apropos__cta-copy">
              <p className="site-apropos__cta-title">Send a request</p>
              <p>Book your vehicle today.</p>
              <a href="./catalogue.html" className="site-apropos__cta-btn">
                <span>Book your car</span>
              </a>
            </div>
          </section>
        </article>
      </main>
      <Endnote catalogue={catalogue}>
        {"SupCars is a luxury car rental in Paris with "}
        <FleetCount catalogue={catalogue} />
        {" premium cars - BMW M, Porsche and Mercedes-AMG. Insurance is included."}
      </Endnote>
    </SiteLayout>
  );
}
