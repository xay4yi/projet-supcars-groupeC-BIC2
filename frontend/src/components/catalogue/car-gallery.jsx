import { lazy, Suspense, useState } from "react";
import { useTranslation } from "../../lib/translate.js";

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
						aria-label={t("site.openPhotoValue1OfValue2", { value1: index + 1, value2: car.name })}
						onClick={() => setSelectedSlide(index)}>
						<img src={image.imagePath} alt="" loading="lazy" decoding="async" />
					</button>
				))}
			</div>
			{selectedSlide !== null && (
				<Suspense fallback={<p role="status">{t("site.loadingGallery")}</p>}>
					<CarGalleryViewer car={car} initialSlide={selectedSlide} onClose={() => setSelectedSlide(null)} />
				</Suspense>
			)}
		</>
	);
}
