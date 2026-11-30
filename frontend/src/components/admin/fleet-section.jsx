import { useState } from "react";
import { useTranslation } from "../../context/language.jsx";
import { useNotice } from "../../hooks/use-notice.js";
import { useResource } from "../../hooks/use-resource.js";
import Notice from "../notice.jsx";
import CarForm from "./car-form.jsx";
import CarList from "./car-list.jsx";

export default function FleetSection({ version, onChange }) {
  const t = useTranslation();
  const [notice, showNotice] = useNotice();
  const result = useResource("/api/admin/cars", version, showNotice);
  const [formOpen, setFormOpen] = useState(false);
  const [editedCar, setEditedCar] = useState(null);

  function openForm(car) {
    setEditedCar(car);
    setFormOpen(true);
  }

  function finishSaving() {
    setFormOpen(false);
    showNotice(t("Voiture enregistrée. Sa fiche est disponible dans le catalogue.", "Car saved. Its details are available in the catalogue."));
    onChange();
  }

  return (
    <section>
      <div className="app-head">
        <h2>{t("Voitures", "Cars")}</h2>
        {!formOpen && (
          <button className="app-button" type="button" onClick={() => openForm(null)}>
            {t("Ajouter une voiture", "Add a car")}
          </button>
        )}
      </div>
      {formOpen && (
        <CarForm
          key={editedCar ? editedCar.id : "new"}
          car={editedCar}
          onSaved={finishSaving}
          onCancel={() => setFormOpen(false)}
          showNotice={showNotice}
        />
      )}
      <Notice notice={notice} />
      {result && (
        <CarList cars={result.cars} onEdit={openForm} onChange={onChange} showNotice={showNotice} />
      )}
    </section>
  );
}
