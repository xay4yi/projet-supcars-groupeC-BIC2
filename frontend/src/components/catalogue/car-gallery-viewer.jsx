import { useEffect, useRef, useState } from "react";
import { A11y, Keyboard, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { useTranslation } from "../../context/language.jsx";

export default function CarGalleryViewer({ car, initialSlide, onClose }) {
  const t = useTranslation();
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const [activeSlide, setActiveSlide] = useState(initialSlide);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.current.close();
      }
    }

    dialog.current.showModal();
    closeButton.current.focus();
    setReady(true);
    document.documentElement.classList.add("app-gallery-open");
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.documentElement.classList.remove("app-gallery-open");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="app-gallery-viewer"
      aria-label={t(`Photos de ${car.name}`, `Photos of ${car.name}`)}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}
    >
      <div className="app-gallery-viewer__header">
        <p className="app-gallery-viewer__status" aria-live="polite">
          {t(`Photo ${activeSlide + 1} sur ${car.galleryImages.length}`, `Photo ${activeSlide + 1} of ${car.galleryImages.length}`)}
        </p>
        <button
          ref={closeButton}
          className="app-gallery-viewer__close"
          type="button"
          aria-label={t("Fermer la galerie", "Close gallery")}
          onClick={() => dialog.current.close()}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      {ready && (
        <Swiper
          className="app-gallery-viewer__swiper"
          modules={[A11y, Keyboard, Navigation]}
          initialSlide={initialSlide}
          navigation={car.galleryImages.length > 1}
          loop={car.galleryImages.length > 1}
          keyboard={{ enabled: true }}
          a11y={{
            prevSlideMessage: t("Photo précédente", "Previous photo"),
            nextSlideMessage: t("Photo suivante", "Next photo"),
            slideLabelMessage: t("Photo {{index}} sur {{slidesLength}}", "Photo {{index}} of {{slidesLength}}"),
          }}
          onSlideChange={(swiper) => setActiveSlide(swiper.realIndex)}
        >
          {car.galleryImages.map((image, index) => (
            <SwiperSlide key={image.id}>
              <img src={image.imagePath} alt={`${car.name} - photo ${index + 1}`} draggable={false} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </dialog>
  );
}
