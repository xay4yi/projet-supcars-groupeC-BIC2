import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../lib/translate.js";
import { useFields } from "../../hooks/use-fields.js";
import { request } from "../../lib/api.js";
import { specFields } from "../../lib/cars.js";
import VehicleLookup from "./vehicle-lookup.jsx";

const galleryLimit = 12;
const imageTypes = "image/avif,image/jpeg,image/png,image/webp";
const categories = [
	["basic", "category.basic"],
	["sport", "category.sport"],
	["sport-plus", "category.sportplus"],
	["lux", "category.lux"],
	["suv", "category.suv"],
];

// Values shown in the form: those of the edited car, or empty fields for a new car.
function startValues(car) {
	const values = {
		name: car ? car.name : "",
		make: car ? car.make : "",
		model: car ? car.model : "",
		year: car ? car.year : "",
		category: car ? car.category : "basic",
		dailyPrice: car ? (car.dailyPriceCents / 100).toFixed(2) : "",
		deposit: car ? (car.depositCents / 100).toFixed(2) : "0",
		description: car ? car.description : "",
		equipment: car ? car.equipment.join("\n") : "",
	};
	for (const spec of specFields) {
		values[spec.key] = car && car.specs[spec.key] ? car.specs[spec.key] : "";
	}
	return values;
}

export default function CarForm({ car, onSaved, onCancel, showNotice }) {
	const t = useTranslation();
	const [values, field, setValues] = useFields(startValues(car));
	const [lookupOpen, setLookupOpen] = useState(false);
	const [imageFile, setImageFile] = useState(null);
	const [imagePreview, setImagePreview] = useState("");
	const [galleryFiles, setGalleryFiles] = useState([]);
	const [removedImageIds, setRemovedImageIds] = useState([]);
	const [busy, setBusy] = useState(false);
	const form = useRef(null);
	const imageInput = useRef(null);
	const galleryInput = useRef(null);

	const existingImages = car ? car.galleryImages : [];
	const keptImageCount = existingImages.length - removedImageIds.length;
	const currentImage = car ? car.imagePath : "";
	const mainImage = imagePreview || currentImage;

	useEffect(() => {
		if (car) form.current.scrollIntoView({ behavior: "smooth", block: "start" });
	}, [car]);

	useEffect(
		() => () => {
			if (imagePreview) URL.revokeObjectURL(imagePreview);
		},
		[imagePreview]
	);

	useEffect(
		() => () => {
			for (const image of galleryFiles) URL.revokeObjectURL(image.url);
		},
		[galleryFiles]
	);

	function chooseImage(event) {
		const file = event.target.files[0];
		setImageFile(file || null);
		setImagePreview(file ? URL.createObjectURL(file) : "");
	}

	function cancelImageChoice() {
		imageInput.current.value = "";
		setImageFile(null);
		setImagePreview("");
	}

	function clearGalleryFiles() {
		galleryInput.current.value = "";
		setGalleryFiles([]);
	}

	function chooseGalleryFiles(event) {
		const files = Array.from(event.target.files);
		if (keptImageCount + files.length > galleryLimit) {
			clearGalleryFiles();
			showNotice(
				t("site.theGalleryCannotContainMoreThanValue1AdditionalPhotos", { value1: galleryLimit }),
				true
			);
			return;
		}
		setGalleryFiles(files.map((file) => ({ file: file, url: URL.createObjectURL(file) })));
	}

	function toggleImageRemoval(id) {
		if (!removedImageIds.includes(id)) {
			setRemovedImageIds(removedImageIds.concat(id));
			return;
		}
		setRemovedImageIds(removedImageIds.filter((removedId) => removedId !== id));
		if (keptImageCount + 1 + galleryFiles.length > galleryLimit) {
			clearGalleryFiles();
			showNotice(
				t("site.theGalleryCannotContainMoreThanValue1AdditionalPhotos", { value1: galleryLimit }),
				true
			);
		}
	}

	async function submit(event) {
		event.preventDefault();
		const specs = {};
		for (const spec of specFields) specs[spec.key] = values[spec.key];
		const equipment = values.equipment
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line !== "");

		const data = new FormData();
		for (const name of ["name", "make", "model", "year", "category", "description"]) {
			data.set(name, values[name]);
		}
		data.set("dailyPriceCents", String(Math.round(Number(values.dailyPrice) * 100)));
		data.set("depositCents", String(Math.round(Number(values.deposit) * 100)));
		data.set("specs", JSON.stringify(specs));
		data.set("equipment", JSON.stringify(equipment));
		data.set("galleryImageRemovals", JSON.stringify(removedImageIds));
		if (car) data.set("revision", car.revision);
		if (imageFile) data.set("image", imageFile);
		for (const item of galleryFiles) data.append("galleryImages", item.file);

		setBusy(true);
		try {
			if (car) await request("/api/admin/cars/" + car.id, { method: "PUT", body: data });
			else await request("/api/admin/cars", { method: "POST", body: data });
			onSaved();
		} catch (error) {
			showNotice(error.message, true);
			setBusy(false);
		}
	}

	return (
		<form className="app-form app-box" ref={form} onSubmit={submit}>
			<h3>{car ? t("site.edit2") + car.name : t("site.addACar")}</h3>
			{!car && (
				<button className="app-button app-button-secondary" type="button" onClick={() => setLookupOpen(true)}>
					{t("site.lookUpVehicleSpecifications")}
				</button>
			)}
			{lookupOpen && (
				<VehicleLookup
					onClose={() => setLookupOpen(false)}
					onApply={(data) => {
						setValues((current) => ({ ...current, ...data }));
						setLookupOpen(false);
					}}
				/>
			)}
			<div className="app-form-grid">
				<div className="app-field">
					<label htmlFor="car-name">{t("site.displayName")}</label>
					<input id="car-name" maxLength="100" required {...field("name")} />
				</div>
				<div className="app-field">
					<label htmlFor="car-make">{t("site.make")}</label>
					<input id="car-make" maxLength="60" required {...field("make")} />
				</div>
				<div className="app-field">
					<label htmlFor="car-model">{t("site.model")}</label>
					<input id="car-model" maxLength="60" required {...field("model")} />
				</div>
				<div className="app-field">
					<label htmlFor="car-year">{t("site.year")}</label>
					<input id="car-year" type="number" min="1950" max="2100" required {...field("year")} />
				</div>
				<div className="app-field">
					<label htmlFor="car-category">{t("site.category")}</label>
					<select id="car-category" {...field("category")}>
						{categories.map(([value, label]) => (
							<option key={value} value={value}>
								{t(label)}
							</option>
						))}
					</select>
				</div>
				<div className="app-field">
					<label htmlFor="car-price">{t("site.pricePerDay2")}</label>
					<input id="car-price" type="number" min="0.01" step="0.01" required {...field("dailyPrice")} />
				</div>
				<div className="app-field">
					<label htmlFor="car-deposit">{t("site.securityDeposit")}</label>
					<input id="car-deposit" type="number" min="0" step="0.01" required {...field("deposit")} />
				</div>
				<div className="app-field">
					<label htmlFor="car-image">
						{t("site.mainCataloguePhotoAvifJpegPngOrWebpMax5Mb")}
					</label>
					<input id="car-image" type="file" accept={imageTypes} required={!currentImage} ref={imageInput} onChange={chooseImage} />
					{mainImage && (
						<div className="app-image-editor">
							<img src={mainImage} alt={t("site.carPhotoPreview")} />
							{imageFile && (
								<button className="app-button app-button-secondary" type="button" onClick={cancelImageChoice}>
									{t("site.cancelSelection")}
								</button>
							)}
						</div>
					)}
				</div>
				<div className="app-field">
					<label htmlFor="car-gallery-images">
						{t("site.additionalPhotosForTheCarPageMaximumValue15MbEach", { value1: galleryLimit })}
					</label>
					<input id="car-gallery-images" type="file" accept={imageTypes} multiple ref={galleryInput} onChange={chooseGalleryFiles} />
					<div className="app-gallery-editor">
						{existingImages.map((image) => {
							const removed = removedImageIds.includes(image.id);
							return (
								<div className={"app-gallery-editor__item" + (removed ? " is-removing" : "")} key={image.id}>
									<img src={image.imagePath} alt={t("site.additionalCarPhoto")} />
									<button className="app-button app-button-secondary" type="button" onClick={() => toggleImageRemoval(image.id)}>
										{removed ? t("site.keep") : t("site.remove")}
									</button>
								</div>
							);
						})}
						{galleryFiles.map((item) => (
							<div className="app-gallery-editor__item" key={item.url}>
								<img src={item.url} alt={t("site.newAdditionalPhotoPreview")} />
								<small>{item.file.name}</small>
							</div>
						))}
					</div>
				</div>
			</div>
			<div className="app-field">
				<label htmlFor="car-description">{t("site.descriptionShownAtTheTopOfTheCarPage")}</label>
				<textarea
					id="car-description"
					maxLength="5000"
					placeholder={t("site.rentThisCarInParisInsuranceIncluded110KmPerDay")}
					{...field("description")}
				/>
			</div>
			<h3>{t("site.specificationsOptional")}</h3>
			<p className="app-muted">
				{t("site.completedFieldsAppearOnTheCarPageInItsHighlightsAndInTh")}
			</p>
			<div className="app-form-grid">
				{specFields.map((spec) => (
					<div className="app-field" key={spec.key}>
						<label htmlFor={"car-" + spec.key}>{t(spec.label)}</label>
						<input
							id={"car-" + spec.key}
							maxLength="60"
							placeholder={t(spec.example)}
							{...field(spec.key)}
						/>
					</div>
				))}
			</div>
			<div className="app-field">
				<label htmlFor="car-equipment">{t("site.equipmentOptionalOneItemPerLine")}</label>
				<textarea
					id="car-equipment"
					placeholder={t("site.multimediaSystemWithSmartphoneConnectivityHeatedSportsS")}
					{...field("equipment")}
				/>
			</div>
			<div className="app-actions">
				<button className="app-button" type="submit" disabled={busy}>
					{t("site.save")}
				</button>
				<button className="app-button app-button-secondary" type="button" onClick={onCancel}>
					{t("site.cancel")}
				</button>
			</div>
		</form>
	);
}
