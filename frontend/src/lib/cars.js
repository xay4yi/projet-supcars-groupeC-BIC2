export const categoryLabels = {
	basic: "site.basic",
	sport: "site.sport2",
	"sport-plus": "site.sport",
	suv: "site.suv",
	lux: "site.lux",
};

export const specFields = [
	{ key: "engine", label: "site.engine", example: "spec.exampleEngine" },
	{ key: "power", label: "site.power", example: "spec.examplePower" },
	{ key: "acceleration", label: "spec.acceleration", example: "spec.exampleAcceleration" },
	{ key: "topSpeed", label: "site.topSpeed", example: "spec.exampleTopSpeed" },
	{ key: "drivetrain", label: "site.drivetrain", example: "spec.exampleDrivetrain" },
	{
		key: "transmission",
		label: "site.gearbox",
		example: "spec.exampleTransmission",
	},
	{ key: "seats", label: "site.seats", example: "spec.exampleSeats" },
];

export function carUrl(car) {
	return `/car?id=${car.id}`;
}

export function bookingUrl(car) {
	return `/booking?car=${car.id}`;
}
