import { useTranslation } from "../../context/language.jsx";
const statLabels = [
  ["activeCars", "Voitures visibles", "Visible cars"],
  ["totalCars", "Voitures au total", "Total cars"],
  ["totalCustomers", "Clients", "Customers"],
  ["pendingBookings", "Réservations en attente", "Pending bookings"],
  ["upcomingBookings", "Locations confirmées à venir", "Upcoming confirmed rentals"],
  ["totalBookings", "Réservations au total", "Total bookings"],
];

export default function AdminStats({ stats }) {
  const t = useTranslation();
  return (
    <section>
      <h2>{t("Vue d'ensemble", "Overview")}</h2>
      <div className="app-stats" aria-live="polite">
        {stats &&
          statLabels.map(([name, label, english]) => (
            <article className="app-stat" key={name}>
              <strong>{stats[name]}</strong>
              <span>{t(label, english)}</span>
            </article>
          ))}
      </div>
    </section>
  );
}
