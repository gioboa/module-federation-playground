export interface Driver {
  name: string;
  rating: number;
  rides: number;
  plate: string;
  paint: string;
  paintName: string;
}

export const DRIVERS: Driver[] = [
  { name: "Marta", rating: 4.96, rides: 5210, plate: "GK 482 LT", paint: "#f2c230", paintName: "Yellow" },
  { name: "Davide", rating: 4.88, rides: 1984, plate: "FZ 107 RB", paint: "#1f4e9c", paintName: "Blue" },
  { name: "Amina", rating: 4.99, rides: 8033, plate: "GR 655 XC", paint: "#c8321f", paintName: "Red" },
  { name: "Luca", rating: 4.79, rides: 640, plate: "EV 921 PM", paint: "#d9dde0", paintName: "Silver" },
  { name: "Chiara", rating: 4.93, rides: 3377, plate: "GB 340 NW", paint: "#2f5d4a", paintName: "Green" },
];
