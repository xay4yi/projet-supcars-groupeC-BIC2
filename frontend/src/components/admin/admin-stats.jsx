import { useTranslation } from "../../lib/translate.js";
const statLabels = [
	["activeCars", "stats.activeCars"],
	["totalCars", "stats.totalCars"],
	["totalCustomers", "stats.totalCustomers"],
	["pendingBookings", "stats.pendingBookings"],
	["upcomingBookings", "stats.upcomingBookings"],
	["totalBookings", "stats.totalBookings"],
];

export default function AdminStats({ stats }) {
	const t = useTranslation();
	return (
		<section>
			<h2>{t("site.overview")}</h2>
			<div className="app-stats" aria-live="polite">
				{stats &&
					statLabels.map(([name, label]) => (
						<article className="app-stat" key={name}>
							<strong>{stats[name]}</strong>
							<span>{t(label)}</span>
						</article>
					))}
			</div>
		</section>
	);
}
