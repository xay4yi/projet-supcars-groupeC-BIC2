import { useEffect, useState } from "react";
import { A11y, Mousewheel, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/a11y";
import "swiper/css/pagination";
import { useCurrency } from "../../context/currency.jsx";
import { useLanguage, useTranslation } from "../../context/language.jsx";
import { useCatalogue } from "../../hooks/use-catalogue.js";
import { carUrl, categoryLabels } from "../../lib/cars.js";
import VehicleText from "./vehicle-text.jsx";

export default function FleetPreview() {
  const { cars, error } = useCatalogue();
  const { money } = useCurrency();
  const { language } = useLanguage();
  const t = useTranslation();
  const [swiper, setSwiper] = useState(null);

  useEffect(() => {
    if (!swiper || swiper.destroyed) return undefined;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      if (swiper.destroyed || swiper.isLocked || swiper.animating ||
          swiper.touchEventsData.isTouched || motion.matches) return;
      const bounds = swiper.el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1,
        (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height),
      ));
      if (progress !== swiper.progress) swiper.setProgress(progress, 0);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    swiper.on("resize", schedule);
    swiper.on("slidesUpdated", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      swiper.off("resize", schedule);
      swiper.off("slidesUpdated", schedule);
    };
  }, [swiper]);

  if (error) return <p className="app-cars-notice">The catalogue is currently unavailable.</p>;
  if (!cars) return <p role="status">{t("Chargement des annonces…", "Loading car listings…")}</p>;
  if (cars.length === 0) {
    return <p>{t("Aucune voiture disponible pour le moment.", "No cars are currently available.")}</p>;
  }

  return (
    <div
      onKeyDown={(event) => {
        if (!swiper || swiper.destroyed || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          if (event.key === "ArrowLeft") swiper.slidePrev();
          else swiper.slideNext();
        }
      }}
    >
      <Swiper
        key={language}
        onSwiper={setSwiper}
        className="app-fleet-carousel"
        modules={[A11y, Mousewheel, Pagination]}
        tabIndex={0}
        centeredSlides
        initialSlide={Math.floor((cars.length - 1) / 2)}
        slidesPerView={Math.min(cars.length, 1.15)}
        spaceBetween={20}
        breakpoints={{
          640: { slidesPerView: Math.min(cars.length, 2.2) },
          1100: { slidesPerView: Math.min(cars.length, 3.4) },
        }}
        pagination={{ clickable: true, dynamicBullets: true }}
        rewind
        watchOverflow
        grabCursor={cars.length > 1}
        mousewheel={{ forceToAxis: true, releaseOnEdges: true, thresholdDelta: 10, thresholdTime: 250 }}
        a11y={{
          containerRole: "region",
          containerMessage: t("Annonces de voitures", "Car listings"),
          containerRoleDescriptionMessage: t("carrousel", "carousel"),
          paginationBulletMessage: t("Aller à l'annonce {{index}}", "Go to listing {{index}}"),
          slideLabelMessage: t(
            "Annonce {{index}} sur {{slidesLength}}",
            "Listing {{index}} of {{slidesLength}}",
          ),
        }}
        onBeforeInit={(swiper) => {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            swiper.params.speed = 0;
            swiper.originalParams.speed = 0;
          }
        }}
      >
        {cars.map((car) => (
          <SwiperSlide key={car.id}>
            <article className="app-car-card">
              <img src={car.imagePath || undefined} alt={car.name} loading="lazy" />
              <div>
                <h3>
                  <a href={carUrl(car)}>{car.name}</a>
                </h3>
                <p>
                  {car.year} - {categoryLabels[car.category]}
                </p>
                <p>{money(car.dailyPriceCents)} / day</p>
                {car.description && <p><VehicleText text={car.description} /></p>}
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
