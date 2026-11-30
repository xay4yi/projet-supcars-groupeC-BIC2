import { useState } from "react";
import { useCurrency } from "../../context/currency.jsx";
import { useTranslation } from "../../context/language.jsx";
import { request, sendJson } from "../../lib/api.js";

export default function CarList({ cars, onEdit, onChange, showNotice }) {
  const t = useTranslation();
  const { money } = useCurrency();
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const wanted = search.trim().toLowerCase();
  const visibleCars = cars.filter((car) =>
    `${car.name} ${car.make} ${car.model} ${car.year}`.toLowerCase().includes(wanted),
  );

  // Sends a change to the server, then asks the page to load the cars again.
  async function run(action, message) {
    setBusy(true);
    try {
      await action();
      onChange();
      showNotice(message);
    } catch (error) {
      showNotice(error.message, true);
    }
    setBusy(false);
  }

  function toggleVisibility(car) {
    run(
      () => sendJson("PATCH", `/api/admin/cars/${car.id}/availability`, { active: !car.active }),
      car.active ? t("Voiture masquée.", "Car hidden.") : t("Voiture disponible.", "Car available."),
    );
  }

  function remove(car) {
    if (!window.confirm(t(`Supprimer définitivement ${car.name} ?`, `Permanently delete ${car.name}?`))) return;
    run(() => request(`/api/admin/cars/${car.id}`, { method: "DELETE" }), t("Voiture supprimée.", "Car deleted."));
  }

  function move(index, direction) {
    const carIds = cars.map((car) => car.id);
    const moved = carIds[index];
    carIds[index] = carIds[index + direction];
    carIds[index + direction] = moved;
    run(
      () => sendJson("PATCH", "/api/admin/cars/order", { carIds: carIds }),
      t("Ordre du catalogue enregistré.", "Catalogue order saved."),
    );
  }

  return (
    <div>
      <div className="app-form-grid app-admin-filters">
        <div className="app-field">
          <label htmlFor="car-search">{t("Rechercher une voiture", "Search cars")}</label>
          <input
            id="car-search"
            type="search"
            placeholder={t("Nom, marque, modèle...", "Name, make, model...")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      <p className="app-muted">
        {t("Les flèches changent l'ordre des voitures dans le catalogue.", "The arrows change the order of cars in the catalogue.")}
      </p>
      <div className="app-list">
        {visibleCars.map((car, index) => (
          <article className={wanted === "" ? "app-card app-card--reorder" : "app-card"} key={car.id}>
            <img src={car.imagePath || undefined} alt="" />
            <div>
              <h3>
                {car.name} ({car.year})
              </h3>
              <p>
                {money(car.dailyPriceCents)} / {t("jour", "day")} - {car.active ? t("Disponible", "Available") : t("Masquée", "Hidden")}
              </p>
              <div className="app-actions">
                <a className="app-button app-button-secondary" href={`./car.html?id=${car.id}`}>
                  {t("Voir la fiche", "View details")}
                </a>
                <button
                  className="app-button app-button-secondary"
                  type="button"
                  onClick={() => onEdit(car)}
                >
                  {t("Modifier", "Edit")}
                </button>
                <button
                  className="app-button app-button-secondary"
                  type="button"
                  disabled={busy}
                  onClick={() => toggleVisibility(car)}
                >
                  {car.active ? t("Masquer", "Hide") : t("Rendre disponible", "Make available")}
                </button>
                <button
                  className="app-button app-button-danger"
                  type="button"
                  disabled={busy}
                  onClick={() => remove(car)}
                >
                  {t("Supprimer", "Delete")}
                </button>
              </div>
            </div>
            {wanted === "" && (
              <div className="app-card-reorder">
                <button
                  className="app-button app-button-secondary"
                  type="button"
                  aria-label={t(`Monter ${car.name}`, `Move ${car.name} up`)}
                  title={t("Monter", "Move up")}
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                >
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 15 6-6 6 6" />
                  </svg>
                </button>
                <button
                  className="app-button app-button-secondary"
                  type="button"
                  aria-label={t(`Descendre ${car.name}`, `Move ${car.name} down`)}
                  title={t("Descendre", "Move down")}
                  disabled={busy || index === cars.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {visibleCars.length === 0 && (
        <p className="app-muted">
          {cars.length > 0
            ? t("Aucune voiture ne correspond à cette recherche.", "No cars match your search.")
            : t("Aucune voiture enregistrée. Clique sur Ajouter une voiture pour commencer.", "No cars saved. Select Add a car to get started.")}
        </p>
      )}
    </div>
  );
}
