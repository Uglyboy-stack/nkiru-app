const CATEGORIES = ["All", "Hair", "Barber", "Makeup", "Lashes & Nails"];

const PROVIDERS = [
  {
    id: 1,
    name: "Ada's Braids & Weaves",
    category: "Hair",
    location: "Lekki Phase 1",
    rating: 4.9,
    reviews: 128,
    priceFrom: 8000,
    tag: "Top rated",
    services: [
      { id: "s1", name: "Box Braids (Medium)", duration: 240, price: 15000 },
      { id: "s2", name: "Silk Press", duration: 90, price: 10000 },
      { id: "s3", name: "Wig Install", duration: 60, price: 8000 },
    ],
  },
  {
    id: 2,
    name: "Kingsley Fades",
    category: "Barber",
    location: "Yaba",
    rating: 4.8,
    reviews: 96,
    priceFrom: 3500,
    tag: "Fast booking",
    services: [
      { id: "s4", name: "Skin Fade", duration: 30, price: 3500 },
      { id: "s5", name: "Fade + Beard Line-up", duration: 45, price: 5000 },
      { id: "s6", name: "Kids Cut", duration: 25, price: 3000 },
    ],
  },
  {
    id: 3,
    name: "Face by Tomi",
    category: "Makeup",
    location: "Ikeja GRA",
    rating: 5.0,
    reviews: 61,
    priceFrom: 20000,
    tag: "New",
    services: [
      { id: "s7", name: "Bridal Makeup", duration: 120, price: 55000 },
      { id: "s8", name: "Soft Glam", duration: 75, price: 20000 },
      { id: "s9", name: "Makeup Trial", duration: 60, price: 15000 },
    ],
  },
  {
    id: 4,
    name: "Lashed by AnniE",
    category: "Lashes & Nails",
    location: "Surulere",
    rating: 4.7,
    reviews: 84,
    priceFrom: 6000,
    tag: null,
    services: [
      { id: "s10", name: "Classic Lash Set", duration: 90, price: 12000 },
      { id: "s11", name: "Gel Manicure", duration: 45, price: 6000 },
      { id: "s12", name: "Pedicure", duration: 50, price: 7000 },
    ],
  },
];

const DAYS = ["Today", "Tomorrow", "Wed 3rd"];

function getSlotsForDay(dayIndex) {
  const base = [9, 10, 11, 13, 14, 15, 16];
  return base
    .filter((_, i) => (dayIndex + i) % 3 !== 0)
    .map((h) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"}`);
}
