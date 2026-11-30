import { useState } from "react";
import { useCurrency } from "../../context/currency.jsx";
import { useDropdowns } from "../../hooks/use-dropdowns.js";
import { bookingUrl, carUrl, categoryLabels } from "../../lib/cars.js";
import VehicleText from "./vehicle-text.jsx";

const sortLabels = {
  default: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};
const dailyPrice = (car) => car.dailyPriceCents / 100;

function Chevron() {
  return (
    <svg
      className="site-catalogue__tool-chevron"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06L8.53 10.53a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
      />
    </svg>
  );
}

function CatalogueCard({ car }) {
  const { money } = useCurrency();
  return (
    <article className="site-catalogue-card">
      <div className="site-card-media site-catalogue-card__media">
        <a className="site-card-media__link" href={carUrl(car)}>
          <img src={car.imagePath || undefined} alt={car.name} loading="lazy" />
        </a>
      </div>
      <div className="site-catalogue-card__body">
        <h3 className="site-catalogue-card__title">
          <a href={carUrl(car)}>{car.name}</a>
        </h3>
        <hr className="site-catalogue-card__divider" />
        <ul className="site-catalogue-card__specs">
          {[car.year, car.specs.power, car.specs.transmission, car.specs.drivetrain]
            .filter(Boolean)
            .map((value, index) => (
              <li key={index}><VehicleText text={value} /></li>
            ))}
        </ul>
        <div className="site-catalogue-card__footer">
          <div className="site-catalogue-card__price">
            <span>Price per day</span>
            <strong>{money(car.dailyPriceCents)} / day</strong>
          </div>
          <a className="site-catalogue-card__cta" href={bookingUrl(car)}>
            Request this car
          </a>
        </div>
      </div>
    </article>
  );
}

export default function CatalogueBrowser({ cars, error }) {
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [range, setRange] = useState(null);
  const [pendingRange, setPendingRange] = useState(null);
  const [dropdown, closeDropdowns] = useDropdowns();

  const allCars = cars || [];
  const prices = allCars.map(dailyPrice);
  const lowestPrice = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const bounds = {
    min: lowestPrice,
    max: Math.max(lowestPrice + 1, Math.ceil(Math.max(lowestPrice, ...prices))),
  };
  const applied = range || bounds;
  const chosen = pendingRange || applied;
  const priceFiltered = applied.min > bounds.min || applied.max < bounds.max;

  const matches = (car, { min, max }) =>
    (category === "all" || car.category === category) &&
    dailyPrice(car) >= min &&
    dailyPrice(car) <= max;
  const visibleCars = allCars.filter((car) => matches(car, applied));
  if (sort === "price-asc")
    visibleCars.sort((first, second) => dailyPrice(first) - dailyPrice(second));
  if (sort === "price-desc")
    visibleCars.sort((first, second) => dailyPrice(second) - dailyPrice(first));

  const clamp = (value) =>
    Math.min(bounds.max, Math.max(bounds.min, Math.round(Number(value)) || bounds.min));
  const chooseMin = (event) =>
    setPendingRange({ min: Math.min(clamp(event.target.value), chosen.max), max: chosen.max });
  const chooseMax = (event) =>
    setPendingRange({ min: chosen.min, max: Math.max(clamp(event.target.value), chosen.min) });
  const percent = (value) => `${((value - bounds.min) / (bounds.max - bounds.min)) * 100}%`;

  function applyRange(nextRange) {
    setRange(nextRange);
    setPendingRange(null);
    closeDropdowns();
  }

  if (error) return <p className="app-cars-notice">The catalogue is currently unavailable.</p>;
  return (
    <>
      <div className="site-catalogue__controls">
        <div
          className="site-catalogue__filters"
          role="group"
          aria-label="Filter cars by category"
        >
          {Object.entries({ all: "All", ...categoryLabels }).map(([name, label]) => (
            <button
              key={name}
              className="site-catalogue__filter"
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="site-catalogue__tools">
          <div className="site-catalogue__sort">
            <span className="site-catalogue__sort-label">Price</span>
            <details className="site-catalogue__tool" {...dropdown("price")}>
              <summary
                className="site-catalogue__tool-btn"
                aria-label="Filter by price per day"
              >
                <span>{priceFiltered ? `${applied.min}-${applied.max} EUR` : "Price"}</span>
                <Chevron />
              </summary>
              <div className="site-catalogue__tool-menu site-catalogue__price">
                <div className="site-catalogue__price-fields">
                  {[
                    ["From", chosen.min, chooseMin],
                    ["To", chosen.max, chooseMax],
                  ].map(([label, value, choose]) => (
                    <label className="site-catalogue__price-field" key={label}>
                      <span className="site-catalogue__price-field-label">{label}</span>
                      <span className="site-catalogue__price-input">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={bounds.min}
                          max={bounds.max}
                          step="1"
                          value={value}
                          onChange={choose}
                        />
                        <span aria-hidden="true">EUR</span>
                      </span>
                    </label>
                  ))}
                </div>
                <div className="site-catalogue__price-slider">
                  <span className="site-catalogue__price-track" aria-hidden="true" />
                  <span
                    className="site-catalogue__price-fill"
                    aria-hidden="true"
                    style={{ "--from": percent(chosen.min), "--to": percent(chosen.max) }}
                  />
                  {[
                    ["From", chosen.min, chooseMin],
                    ["To", chosen.max, chooseMax],
                  ].map(([label, value, choose]) => (
                    <input
                      key={label}
                      className="site-catalogue__price-range"
                      type="range"
                      min={bounds.min}
                      max={bounds.max}
                      step="1"
                      value={value}
                      aria-label={label}
                      onChange={choose}
                    />
                  ))}
                </div>
                <div className="site-catalogue__price-actions">
                  <p className="site-catalogue__price-count" aria-live="polite">
                    {allCars.filter((car) => matches(car, chosen)).length} / {allCars.length} cars
                  </p>
                  <button
                    type="button"
                    className="site-catalogue__price-reset"
                    onClick={() => applyRange(null)}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    className="site-catalogue__price-apply"
                    onClick={() => applyRange(chosen)}
                  >
                    Show
                  </button>
                </div>
              </div>
            </details>
          </div>
          <div className="site-catalogue__sort">
            <span className="site-catalogue__sort-label" id="catalogue-sort-label">
              Sort by
            </span>
            <details className="site-catalogue__tool" {...dropdown("sort")}>
              <summary
                className="site-catalogue__tool-btn"
                aria-labelledby="catalogue-sort-label"
              >
                <span>{sortLabels[sort]}</span>
                <Chevron />
              </summary>
              <div
                className="site-catalogue__tool-menu"
                role="listbox"
                aria-labelledby="catalogue-sort-label"
              >
                {Object.entries(sortLabels).map(([name, label]) => (
                  <button
                    key={name}
                    className={`site-catalogue__sort-item${name === sort ? " is-active" : ""}`}
                    type="button"
                    role="option"
                    aria-selected={name === sort}
                    onClick={() => {
                      setSort(name);
                      closeDropdowns();
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>
      {cars && visibleCars.length === 0 && (
        <p className="site-catalogue__empty">
          There are no cars in this category yet.{" "}
          {priceFiltered && (
            <button
              type="button"
              className="site-catalogue__empty-reset"
              onClick={() => applyRange(null)}
            >
              Clear the price filter
            </button>
          )}
        </p>
      )}
      <div className="site-catalogue__grid">
        {visibleCars.map((car) => (
          <CatalogueCard car={car} key={car.id} />
        ))}
      </div>
    </>
  );
}
