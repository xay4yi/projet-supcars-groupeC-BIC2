export const categoryLabels = {
  basic: "Basic",
  sport: "Sport",
  "sport-plus": "Sport +",
  suv: "SUV",
  lux: "Lux",
};

export const specFields = [
  { key: "engine", label: "Engine", adminLabel: "Moteur", example: "4.0 L V8 biturbo" },
  { key: "power", label: "Power", adminLabel: "Puissance", example: "478 kW" },
  { key: "acceleration", label: "0-100 km/h", adminLabel: "0-100 km/h", example: "3,6 s" },
  { key: "topSpeed", label: "Top speed", adminLabel: "Vitesse maximale", example: "305 km/h" },
  { key: "driveType", label: "Drive type", adminLabel: "Type de transmission", example: "Intégrale" },
  {
    key: "transmission",
    label: "Gearbox",
    adminLabel: "Boîte de vitesses",
    example: "Automatique 8 rapports",
  },
  { key: "seats", label: "Seats", adminLabel: "Places", example: "5" },
];

export function carUrl(car) {
  return `./car.html?id=${car.id}`;
}

export function bookingUrl(car) {
  return `./booking.html?car=${car.id}`;
}
