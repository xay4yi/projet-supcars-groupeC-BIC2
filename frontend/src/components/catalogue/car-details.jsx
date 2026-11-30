import { useCurrency } from "../../context/currency.jsx";
import { carUrl, specFields } from "../../lib/cars.js";
import VehicleText from "./vehicle-text.jsx";

const comparedKeys = ["power", "acceleration", "drivetrain", "transmission", "seats"];
const highlightKeys = ["power", "acceleration", "topSpeed", "drivetrain"];
const highlightCount = 3;

function Section({ id, eyebrow, title, children }) {
  return (
    <section className="site-section site-section--tight app-vehicle-section" id={id}>
      <div className="site-conteneur">
        <header className="site-section__head">
          <span className="site-eyebrow">{eyebrow}</span>
          <h2 className="site-h2">{title}</h2>
        </header>
        {children}
      </div>
    </section>
  );
}

function FactTable({ label, rows }) {
  return (
    <dl className="site-spec-table site-spec-table--cols-2" aria-label={label}>
      {rows.map(([name, value]) => (
        <div className="site-spec-table__row" key={name}>
          <dt className="site-spec-table__label">{name}</dt>
          <dd className="site-spec-table__value">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Comparison({ cars }) {
  const { money } = useCurrency();
  const rows = specFields.filter(
    ({ key }) => comparedKeys.includes(key) && cars.some((car) => car.specs[key]),
  );
  return (
    <div className="app-vehicle-compare">
      <table>
        <thead>
          <tr>
            <td />
            {cars.map((car, index) => (
              <th scope="col" key={car.id}>
                {car.imagePath && <img src={car.imagePath} alt="" loading="lazy" />}
                {index === 0 ? car.name : <a href={carUrl(car)}>{car.name}</a>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, label }) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              {cars.map((car) => (
                <td key={car.id}>{car.specs[key] ? <VehicleText text={car.specs[key]} /> : "-"}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Price per day</th>
            {cars.map((car) => (
              <td key={car.id}>{money(car.dailyPriceCents)}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function CarDetails({ car, similarCars }) {
  const { money } = useCurrency();
  const filledSpecs = specFields.filter(({ key }) => car.specs[key]);
  const highlights = filledSpecs
    .filter(({ key }) => highlightKeys.includes(key))
    .slice(0, highlightCount);
  const included = [
    ["Rental price", <>{money(car.dailyPriceCents)} / day</>],
    ["Refundable deposit", money(car.depositCents)],
    ["Mileage included", "110 km/day"],
    ["Minimum age", "21 years, licence held for 2+ years"],
    ["Insurance", "Included in the price"],
    ["Deposit refund", "Within 72 hours of return"],
  ];
  const specifications = [
    ...filledSpecs.map(({ key, label }) => [label, <VehicleText text={car.specs[key]} />]),
    ["Year", car.year],
  ];

  return (
    <>
      <Section eyebrow="Rental" title="What's included">
        <FactTable label="What's included" rows={included} />
      </Section>
      <Section eyebrow="Technical data" title={<>{car.name} - Specifications</>}>
        <FactTable label="Vehicle specifications" rows={specifications} />
      </Section>
      {similarCars.length > 0 && (
        <Section eyebrow="Comparison" title="Compare with similar cars">
          <Comparison cars={[car, ...similarCars]} />
        </Section>
      )}
      {car.galleryImages.length > 0 && (
        <Section id="gallery" eyebrow="Gallery" title={<>{car.name} - Photos</>}>
          <div className="app-vehicle-gallery">
            {car.galleryImages.map((image, index) => (
              <figure className="app-vehicle-gallery__item" key={image.id}>
                <img
                  src={image.imagePath}
                  alt={`${car.name} - photo ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ))}
          </div>
        </Section>
      )}
      {highlights.length > 0 && (
        <Section
          eyebrow="Highlights"
          title={
            <>
              Why choose <em>{car.name}</em>
            </>
          }
        >
          <ul className="app-vehicle-highlights">
            {highlights.map(({ key, label }) => (
              <li key={key}>
                <strong><VehicleText text={car.specs[key]} /></strong>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {car.equipment.length > 0 && (
        <Section eyebrow="Equipment" title="What's inside">
          <ul className="app-vehicle-equipment">
            {car.equipment.map((item, index) => (
              <li key={index}><VehicleText text={item} /></li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
