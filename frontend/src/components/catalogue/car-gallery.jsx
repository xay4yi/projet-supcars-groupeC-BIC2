import { lazy, Suspense, useState } from "react";
import { useTranslation } from "../../context/language.jsx";

const CarGalleryViewer = lazy(() => import("./car-gallery-viewer.jsx"));

export default function CarGallery({ car }) {
  const t = useTranslation();
  const [selectedSlide, setSelectedSlide] = useState(null);

  return (
    <>
      <div className="app-vehicle-gallery">
        {car.galleryImages.map((image, index) => (
          <button
            className="app-vehicle-gallery__item"
            type="button"
            key={image.id}
            aria-label={t(`Ouvrir la photo ${index + 1} de ${car.name}`, `Open photo ${index + 1} of ${car.name}`)}
            onClick={() => setSelectedSlide(index)}
          >
            <img src={image.imagePath} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {selectedSlide !== null && (
        <Suspense fallback={<p role="status">{t("Chargement de la galerie…", "Loading gallery…")}</p>}>
          <CarGalleryViewer car={car} initialSlide={selectedSlide} onClose={() => setSelectedSlide(null)} />
        </Suspense>
      )}
    </>
  );
}
