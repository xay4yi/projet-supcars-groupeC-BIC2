import { useEffect, useRef, useState } from "react";
import { useLanguage, useTranslation } from "../../context/language.jsx";
import { catalogNames, catalogPower } from "../../lib/vehicle-catalog.mjs";

const baseUrl = "https://fleetcatalog.disturbingbyte.pt";
const fuelLabels = { Petrol: "Essence", Diesel: "Diesel", Electric: "Électrique", PlugInHybrid: "Hybride rechargeable", Hybrid: "Hybride", Lpg: "GPL", Hydrogen: "Hydrogène" };
const gearboxLabels = { Manual: "Manuelle", Automatic: "Automatique", Cvt: "CVT", Dct: "Double embrayage" };
const driveLabels = { Fwd: "Traction", Rwd: "Propulsion", Awd: "Intégrale" };
const englishFuelLabels = { Petrol: "Petrol", Diesel: "Diesel", Electric: "Electric", PlugInHybrid: "Plug-in hybrid", Hybrid: "Hybrid", Lpg: "LPG", Hydrogen: "Hydrogen" };
const englishGearboxLabels = { Manual: "Manual", Automatic: "Automatic", Cvt: "CVT", Dct: "Dual clutch" };

function prefill(make, model, variant, year) {
  const result = {
    ...catalogNames(make.name, model.name),
    year,
  };
  const engine = [
    variant.engineDisplacementCc != null ? `${(variant.engineDisplacementCc / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 3 })} L` : "",
    variant.engineCylinders != null ? `${variant.engineCylinders} cylindres` : "",
    fuelLabels[variant.fuelType] || "",
  ].filter(Boolean).join(" ");
  if (engine) result.engine = engine;
  const power = catalogPower(variant);
  if (power !== null) result.power = power;
  if (variant.acceleration0100Kph != null) result.acceleration = `${variant.acceleration0100Kph} s`;
  if (variant.topSpeedKph != null) result.topSpeed = `${variant.topSpeedKph} km/h`;
  if (driveLabels[variant.driveType]) result.drivetrain = driveLabels[variant.driveType];
  if (gearboxLabels[variant.gearboxType]) result.transmission = gearboxLabels[variant.gearboxType] + (variant.gears != null ? ` ${variant.gears} rapports` : "");
  if (variant.numberOfSeats != null) result.seats = String(variant.numberOfSeats);
  return result;
}

export default function VehicleLookup({ onClose, onApply }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const shownFuelLabels = language === "en" ? englishFuelLabels : fuelLabels;
  const shownGearboxLabels = language === "en" ? englishGearboxLabels : gearboxLabels;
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
      if (!response.ok) throw new Error(response.status === 429 ? t("Trop de recherches. Réessaie dans une minute.", "Too many searches. Try again in a minute.") : t(`Le catalogue est indisponible (HTTP ${response.status}).`, `The catalogue is unavailable (HTTP ${response.status}).`));
      const data = await response.json();
      if (!Array.isArray(data.items) || !Number.isFinite(data.total)) throw new Error(t("La réponse du catalogue est invalide.", "The catalogue response is invalid."));
      setList(data);
      setSearch(query);
      setStage(nextStage);
    } catch (failure) {
      if (failure.name !== "AbortError") setError(failure.message || t("Impossible de joindre le catalogue.", "Unable to reach the catalogue."));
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
      if (!response.ok) throw new Error(response.status === 429 ? t("Trop de recherches. Réessaie dans une minute.", "Too many searches. Try again in a minute.") : t(`Impossible de charger la fiche (HTTP ${response.status}).`, `Unable to load the details (HTTP ${response.status}).`));
      const details = await response.json();
      if (details.id !== variant.id) throw new Error(t("La fiche reçue est invalide.", "The received details are invalid."));
      onApply(prefill(make, model, details, year));
    } catch (failure) {
      if (failure.name !== "AbortError") setError(failure.message || t("Impossible de joindre le catalogue.", "Unable to reach the catalogue."));
    } finally {
      if (controller.current === request) setBusy(false);
    }
  }

  const path = stage === "makes" ? "/v1/makes" : stage === "models" ? `/v1/makes/${encodeURIComponent(make.id)}/models` : `/v1/models/${encodeURIComponent(model?.id || "")}/variants`;
  const yearNumber = Number(year);
  const yearValid = /^\d{4}$/.test(year) && yearNumber >= 1950 && yearNumber <= 2100 &&
    (variant?.yearFrom == null || yearNumber >= variant.yearFrom) &&
    (variant?.yearTo == null || yearNumber <= variant.yearTo);

  return (
    <dialog ref={dialog} tabIndex="-1" className="vehicle-lookup" aria-labelledby="vehicle-lookup-title" onCancel={(event) => { event.preventDefault(); onClose(); }} onKeyDown={(event) => {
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
      <h3 id="vehicle-lookup-title">{t("Rechercher un véhicule", "Look up a vehicle")}</h3>
      <p className="app-muted">{t("Choisis la version exacte et vérifie les informations avant d’enregistrer la voiture. Les données trouvées remplacent les champs correspondants ; les autres restent inchangés.", "Choose the exact variant and check the information before saving the car. Found data replaces the corresponding fields; other fields remain unchanged.")}</p>
      {stage === "name" && <div className="app-field"><label htmlFor="lookup-name">{t("Nom du véhicule", "Vehicle name")}</label><input id="lookup-name" autoFocus placeholder={t("Ex. BMW 3 Series", "E.g. BMW 3 Series")} value={name} onChange={(event) => setName(event.target.value)} /><button className="app-button" type="button" disabled={busy || !name.trim()} onClick={() => load("/v1/makes", "makes", name.trim().split(/\s+/)[0])}>{t("Rechercher", "Search")}</button></div>}
      {["makes", "models", "variants"].includes(stage) && <>
        <p>{stage === "makes" ? t("Choisis la marque", "Choose the make") : stage === "models" ? t(`Choisis le modèle — ${make.name}`, `Choose the model — ${make.name}`) : t(`Choisis la version — ${make.name} ${model.name}`, `Choose the variant — ${make.name} ${model.name}`)}</p>
        <div className="app-field"><label htmlFor="lookup-filter">{t("Filtrer les résultats", "Filter results")}</label><input id="lookup-filter" value={search} onChange={(event) => setSearch(event.target.value)} /><button className="app-button app-button-secondary" type="button" disabled={busy} onClick={() => load(path, stage, search)}>{t("Filtrer", "Filter")}</button></div>
        {list && <><div className="vehicle-lookup__results" aria-label={t("Résultats", "Results")}>{list.items.map((item) => <button key={item.id} type="button" className="app-button app-button-secondary" disabled={busy} onClick={() => {
          if (stage === "makes") {
            setMake(item);
            const remainder = name.toLocaleLowerCase().startsWith(item.name.toLocaleLowerCase()) ? name.slice(item.name.length).trim().replace(/\s+\d{4}$/, "") : "";
            load(`/v1/makes/${encodeURIComponent(item.id)}/models`, "models", remainder);
          } else if (stage === "models") {
            setModel(item);
            load(`/v1/models/${encodeURIComponent(item.id)}/variants`, "variants");
          } else {
            setVariant(item);
            setYear("");
            setStage("year");
          }
        }}>{item.name}{stage === "variants" && ` (${item.yearFrom ?? "?"} – ${item.yearTo ?? "…"})${item.fuelType ? ` · ${shownFuelLabels[item.fuelType] || item.fuelType}` : ""}${item.gearboxType ? ` · ${shownGearboxLabels[item.gearboxType] || item.gearboxType}` : ""}${catalogPower(item) !== null ? ` · ${catalogPower(item)}` : ""}`}</button>)}{list.items.length === 0 && <p>{t("Aucun résultat. Modifie ou efface le filtre pour élargir la recherche.", "No results. Change or clear the filter to broaden the search.")}</p>}</div>
        <div className="app-actions"><button className="app-button app-button-secondary" type="button" disabled={busy || list.page <= 1} onClick={() => load(path, stage, search, list.page - 1)}>{t("Précédent", "Previous")}</button><span>{t("Page", "Page")} {list.page} · {list.total} {t("résultat(s)", "result(s)")}</span><button className="app-button app-button-secondary" type="button" disabled={busy || list.page * list.pageSize >= list.total} onClick={() => load(path, stage, search, list.page + 1)}>{t("Suivant", "Next")}</button></div></>}
      </>}
      {stage === "year" && <><p>{make.name} {model.name} — {variant.name} ({variant.yearFrom ?? "?"} – {variant.yearTo ?? "…"})</p><div className="app-field"><label htmlFor="lookup-year">{t("Année du véhicule", "Vehicle year")}</label><input id="lookup-year" type="number" min={Math.max(1950, variant.yearFrom || 1950)} max={Math.min(2100, variant.yearTo || 2100)} value={year} onChange={(event) => setYear(event.target.value)} /><span className="app-muted">{t("Indique l’année exacte, dans la période de production affichée si elle est connue.", "Enter the exact year, within the displayed production period if known.")}</span></div><button className="app-button" type="button" disabled={busy || !yearValid} onClick={apply}>{t("Préremplir le formulaire", "Fill in the form")}</button></>}
      {busy && <p role="status">{t("Recherche en cours…", "Searching…")}</p>}
      {error && <p role="alert">{error}</p>}
      <div className="app-actions">
        {stage !== "name" && <button className="app-button app-button-secondary" type="button" disabled={busy} onClick={() => {
          if (stage === "year") load(`/v1/models/${encodeURIComponent(model.id)}/variants`, "variants");
          else if (stage === "variants") load(`/v1/makes/${encodeURIComponent(make.id)}/models`, "models");
          else if (stage === "models") load("/v1/makes", "makes");
          else setStage("name");
        }}>{t("Retour", "Back")}</button>}
        <button className="app-button app-button-secondary" type="button" onClick={onClose}>{t("Fermer", "Close")}</button>
      </div>
    </dialog>
  );
}
