import { useCurrency } from "../../context/currency.jsx";
import { useCatalogue } from "../../hooks/use-catalogue.js";
import { bookingUrl, carUrl, categoryLabels } from "../../lib/cars.js";

const previewSize = 4;

export default function FleetPreview() {
  const { cars, error } = useCatalogue();
  const { money } = useCurrency();

  if (error) return <p className="app-cars-notice">The catalogue is currently unavailable.</p>;
  return (
    <div className="site-grid site-grid--2 site-car-grid">
      {(cars || []).slice(0, previewSize).map((car) => (
        <article className="app-car-card" key={car.id}>
          <img src={car.imagePath || undefined} alt={car.name} loading="lazy" />
          <div>
            <h3>
              <a href={carUrl(car)}>{car.name}</a>
            </h3>
            <p>
              {car.year} - {categoryLabels[car.category]}
            </p>
            <p>{money(car.dailyPriceCents)} / day</p>
            <a className="app-button app-button-secondary" href={carUrl(car)}>
              View details
            </a>
            <a className="app-button" href={bookingUrl(car)}>
              Request this car
            </a>
            {car.description && <p>{car.description}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
