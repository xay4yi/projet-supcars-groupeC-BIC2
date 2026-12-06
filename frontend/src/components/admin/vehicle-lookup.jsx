import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../lib/translate.js";
import { catalogNames, catalogPower } from "../../lib/vehicle-catalog.mjs";
import { translate } from "../../lib/translate.js";

const baseUrl = "https://fleetcatalog.disturbingbyte.pt";
const fuelLabels = { Petrol: "vehicle.petrol", Diesel: "vehicle.diesel", Electric: "vehicle.electric", PlugInHybrid: "vehicle.plugInHybrid", Hybrid: "vehicle.hybrid", Lpg: "vehicle.lpg", Hydrogen: "vehicle.hydrogen" };
const gearboxLabels = { Manual: "vehicle.manual", Automatic: "vehicle.automatic", Cvt: "vehicle.cvt", Dct: "vehicle.dct" };
const driveLabels = { Fwd: "vehicle.fwd", Rwd: "vehicle.rwd", Awd: "vehicle.awd" };

function prefill(make, model, variant, year) {
	const result = {
		...catalogNames(make.name, model.name),
		year,
	};
	const engine = [
		variant.engineDisplacementCc != null ? `${(variant.engineDisplacementCc / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 3 })} L` : "",
		variant.engineCylinders != null ? translate("fr", "vehicle.cylinders", { count: variant.engineCylinders }) : "",
		fuelLabels[variant.fuelType] ? translate("fr", fuelLabels[variant.fuelType]) : "",
	]
		.filter(Boolean)
		.join(" ");
	if (engine) result.engine = engine;
	const power = catalogPower(variant);
	if (power !== null) result.power = power;
	if (variant.acceleration0100Kph != null) result.acceleration = `${variant.acceleration0100Kph} s`;
	if (variant.topSpeedKph != null) result.topSpeed = `${variant.topSpeedKph} km/h`;
	if (driveLabels[variant.driveType]) result.drivetrain = translate("fr", driveLabels[variant.driveType]);
	if (gearboxLabels[variant.gearboxType]) result.transmission = translate("fr", gearboxLabels[variant.gearboxType]) + (variant.gears != null ? ` ${translate("fr", "vehicle.gears", { count: variant.gears })}` : "");
	if (variant.numberOfSeats != null) result.seats = String(variant.numberOfSeats);
	return result;
}

export default function VehicleLookup({ onClose, onApply }) {
	const t = useTranslation();
	const dialog = useRef(null);
	const controller = useRef(null);
	const [stage, setStage] = useState("name");
	const [name, setName] = useState("");
	const [search, setSearch] = useState("");
	const [list, setList] = useState(null);
	const [make, setMake] = useState(null);
	const [model, setModel] = useState(null);
	const [variant, setVariant] = useState(null);
	const [year, setYear] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		dialog.current.showModal();
		return () => controller.current?.abort();
	}, []);

	useEffect(() => {
		const target = busy ? dialog.current : dialog.current.querySelector("input, button:not([disabled])");
		target?.focus();
	}, [stage, busy]);

	async function load(path, nextStage, query = "", page = 1) {
		controller.current?.abort();
		const request = new AbortController();
		controller.current = request;
		setBusy(true);
		setError("");
		try {
			const params = new URLSearchParams({ page: String(page), pageSize: "100" });
			if (query.trim()) params.set("search", query.trim());
			const response = await fetch(`${baseUrl}${path}?${params}`, { signal: request.signal });
			if (!response.ok)
				throw new Error(
					response.status === 429
						? t("site.tooManySearchesTryAgainInAMinute")
						: t("site.theCatalogueIsUnavailableHttpValue1", { value1: response.status })
				);
			const data = await response.json();
			if (!Array.isArray(data.items) || !Number.isFinite(data.total)) throw new Error(t("site.theCatalogueResponseIsInvalid"));
			setList(data);
			setSearch(query);
			setStage(nextStage);
		} catch (failure) {
			if (failure.name !== "AbortError") setError(failure.message || t("site.unableToReachTheCatalogue"));
		} finally {
			if (controller.current === request) setBusy(false);
		}
	}

	async function apply() {
		const request = new AbortController();
		controller.current = request;
		setBusy(true);
		setError("");
		try {
			const response = await fetch(`${baseUrl}/v1/variants/${encodeURIComponent(variant.id)}`, { signal: request.signal });
			if (!response.ok)
				throw new Error(
					response.status === 429
						? t("site.tooManySearchesTryAgainInAMinute")
						: t("site.unableToLoadTheDetailsHttpValue1", { value1: response.status })
				);
			const details = await response.json();
			if (details.id !== variant.id) throw new Error(t("site.theReceivedDetailsAreInvalid"));
			onApply(prefill(make, model, details, year));
		} catch (failure) {
			if (failure.name !== "AbortError") setError(failure.message || t("site.unableToReachTheCatalogue"));
		} finally {
			if (controller.current === request) setBusy(false);
		}
	}

	const path =
		stage === "makes" ? "/v1/makes" : stage === "models" ? `/v1/makes/${encodeURIComponent(make.id)}/models` : `/v1/models/${encodeURIComponent(model?.id || "")}/variants`;
	const yearNumber = Number(year);
	const yearValid =
		/^\d{4}$/.test(year) &&
		yearNumber >= 1950 &&
		yearNumber <= 2100 &&
		(variant?.yearFrom == null || yearNumber >= variant.yearFrom) &&
		(variant?.yearTo == null || yearNumber <= variant.yearTo);

	return (
		<dialog
			ref={dialog}
			tabIndex="-1"
			className="vehicle-lookup"
			aria-labelledby="vehicle-lookup-title"
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					onClose();
					return;
				}
				if (event.key !== "Enter" || event.target.tagName !== "INPUT") return;
				event.preventDefault();
				if (busy) return;
				if (stage === "name" && name.trim()) load("/v1/makes", "makes", name.trim().split(/\s+/)[0]);
				else if (["makes", "models", "variants"].includes(stage)) load(path, stage, search);
				else if (stage === "year" && yearValid) apply();
			}}>
			<h3 id="vehicle-lookup-title">{t("site.lookUpAVehicle")}</h3>
			<p className="app-muted">
				{t("site.chooseTheExactVariantAndCheckTheInformationBeforeSaving")}
			</p>
			{stage === "name" && (
				<div className="app-field">
					<label htmlFor="lookup-name">{t("site.vehicleName")}</label>
					<input id="lookup-name" autoFocus placeholder={t("site.eGBmw3Series")} value={name} onChange={(event) => setName(event.target.value)} />
					<button className="app-button" type="button" disabled={busy || !name.trim()} onClick={() => load("/v1/makes", "makes", name.trim().split(/\s+/)[0])}>
						{t("site.search")}
					</button>
				</div>
			)}
			{["makes", "models", "variants"].includes(stage) && (
				<>
					<p>
						{stage === "makes"
							? t("site.chooseTheMake")
							: stage === "models"
								? t("site.chooseTheModelValue1", { value1: make.name })
								: t("site.chooseTheVariantValue1Value2", { value1: make.name, value2: model.name })}
					</p>
					<div className="app-field">
						<label htmlFor="lookup-filter">{t("site.filterResults")}</label>
						<input id="lookup-filter" value={search} onChange={(event) => setSearch(event.target.value)} />
						<button className="app-button app-button-secondary" type="button" disabled={busy} onClick={() => load(path, stage, search)}>
							{t("site.filter")}
						</button>
					</div>
					{list && (
						<>
							<div className="vehicle-lookup__results" aria-label={t("site.results")}>
								{list.items.map((item) => (
									<button
										key={item.id}
										type="button"
										className="app-button app-button-secondary"
										disabled={busy}
										onClick={() => {
											if (stage === "makes") {
												setMake(item);
												const remainder = name.toLocaleLowerCase().startsWith(item.name.toLocaleLowerCase())
													? name
															.slice(item.name.length)
															.trim()
															.replace(/\s+\d{4}$/, "")
													: "";
												load(`/v1/makes/${encodeURIComponent(item.id)}/models`, "models", remainder);
											} else if (stage === "models") {
												setModel(item);
												load(`/v1/models/${encodeURIComponent(item.id)}/variants`, "variants");
											} else {
												setVariant(item);
												setYear("");
												setStage("year");
											}
										}}>
										{item.name}
										{stage === "variants" &&
											` (${item.yearFrom ?? "?"} – ${item.yearTo ?? "…"})${item.fuelType ? ` · ${fuelLabels[item.fuelType] ? t(fuelLabels[item.fuelType]) : item.fuelType}` : ""}${item.gearboxType ? ` · ${gearboxLabels[item.gearboxType] ? t(gearboxLabels[item.gearboxType]) : item.gearboxType}` : ""}${catalogPower(item) !== null ? ` · ${catalogPower(item)}` : ""}`}
									</button>
								))}
								{list.items.length === 0 && (
									<p>
										{t("site.noResultsChangeOrClearTheFilterToBroadenTheSearch")}
									</p>
								)}
							</div>
							<div className="app-actions">
								<button
									className="app-button app-button-secondary"
									type="button"
									disabled={busy || list.page <= 1}
									onClick={() => load(path, stage, search, list.page - 1)}>
									{t("site.previous")}
								</button>
								<span>
									{t("site.page")} {list.page} · {list.total} {t("site.resultS")}
								</span>
								<button
									className="app-button app-button-secondary"
									type="button"
									disabled={busy || list.page * list.pageSize >= list.total}
									onClick={() => load(path, stage, search, list.page + 1)}>
									{t("site.next")}
								</button>
							</div>
						</>
					)}
				</>
			)}
			{stage === "year" && (
				<>
					<p>
						{make.name} {model.name} — {variant.name} ({variant.yearFrom ?? "?"} – {variant.yearTo ?? "…"})
					</p>
					<div className="app-field">
						<label htmlFor="lookup-year">{t("site.vehicleYear")}</label>
						<input
							id="lookup-year"
							type="number"
							min={Math.max(1950, variant.yearFrom || 1950)}
							max={Math.min(2100, variant.yearTo || 2100)}
							value={year}
							onChange={(event) => setYear(event.target.value)}
						/>
						<span className="app-muted">
							{t("site.enterTheExactYearWithinTheDisplayedProductionPeriodIfKn")}
						</span>
					</div>
					<button className="app-button" type="button" disabled={busy || !yearValid} onClick={apply}>
						{t("site.fillInTheForm")}
					</button>
				</>
			)}
			{busy && <p role="status">{t("site.searching")}</p>}
			{error && <p role="alert">{error}</p>}
			<div className="app-actions">
				{stage !== "name" && (
					<button
						className="app-button app-button-secondary"
						type="button"
						disabled={busy}
						onClick={() => {
							if (stage === "year") load(`/v1/models/${encodeURIComponent(model.id)}/variants`, "variants");
							else if (stage === "variants") load(`/v1/makes/${encodeURIComponent(make.id)}/models`, "models");
							else if (stage === "models") load("/v1/makes", "makes");
							else setStage("name");
						}}>
						{t("site.back")}
					</button>
				)}
				<button className="app-button app-button-secondary" type="button" onClick={onClose}>
					{t("site.close")}
				</button>
			</div>
		</dialog>
	);
}
