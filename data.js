const CATEGORIES = ["All", ...PROVIDER_CATEGORIES];

// Shared set of bookable hour slots (24-hour "HH:MM" format), matching what
// providers see and toggle in their own Availability tab.
const HOURS = ["9:00", "11:00", "13:00", "15:00", "17:00"];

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
    // Mirrors the demo provider dashboard's own Availability tab, so the client
    // view and the provider's own settings tell the same story.
    availability: {
      Monday: ["9:00", "11:00", "13:00"],
      Tuesday: ["9:00", "11:00", "13:00", "15:00"],
      Wednesday: [],
      Thursday: ["11:00", "13:00", "15:00"],
      Friday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Saturday: ["9:00", "11:00"],
      Sunday: [],
    },
    bookings: [], // seeded/demo provider — illustrative only, not wired to real conflict checking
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
    availability: {
      Monday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Tuesday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Wednesday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Thursday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Friday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Saturday: ["9:00", "11:00", "13:00"],
      Sunday: [],
    },
    bookings: [],
  },
  {
    id: 3,
    name: "Face by Tomi",
    category: "Makeup",
    location: "Ikeja GRA",
    rating: 5.0,
    reviews: 61,
    priceFrom: 15000,
    tag: "New",
    services: [
      { id: "s7", name: "Bridal Makeup", duration: 120, price: 55000, quoteOnly: true },
      { id: "s8", name: "Soft Glam", duration: 75, price: 20000 },
      { id: "s9", name: "Makeup Trial", duration: 60, price: 15000 },
    ],
    availability: {
      Monday: [],
      Tuesday: ["11:00", "13:00"],
      Wednesday: ["11:00", "13:00"],
      Thursday: ["11:00", "13:00", "15:00"],
      Friday: ["11:00", "13:00", "15:00", "17:00"],
      Saturday: ["9:00", "11:00", "13:00", "15:00", "17:00"],
      Sunday: ["11:00", "13:00"],
    },
    bookings: [],
  },
  {
    id: 4,
    name: "Lashed by Annie",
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
    availability: {
      Monday: ["9:00", "11:00", "13:00", "15:00"],
      Tuesday: ["9:00", "11:00", "13:00", "15:00"],
      Wednesday: ["9:00", "11:00", "13:00", "15:00"],
      Thursday: [],
      Friday: ["9:00", "11:00", "13:00", "15:00"],
      Saturday: ["9:00", "11:00", "13:00"],
      Sunday: [],
    },
    bookings: [],
  },
];

// Sample reviews per provider (by provider id). Clearly illustrative placeholder
// content for the prototype — replace with real client reviews once providers
// have real bookings.
const REVIEWS = {
  1: [
    { name: "Chiamaka O.", rating: 5, text: "My braids lasted 8 weeks and looked fresh the whole time. Booking was so easy too." },
    { name: "Funke A.", rating: 5, text: "Ada is gentle and fast. Best silk press I've had in Lagos." },
  ],
  2: [
    { name: "Tunde B.", rating: 5, text: "Cleanest fade I've gotten. In and out in 30 minutes exactly like the app said." },
    { name: "Michael K.", rating: 4, text: "Great cut, got a bit busy on a Saturday so slight wait, but worth it." },
  ],
  3: [
    { name: "Bisi A.", rating: 5, text: "Did my makeup for my sister's wedding — flawless and it lasted all day." },
  ],
  4: [
    { name: "Ngozi T.", rating: 5, text: "Lash set is still full 3 weeks later. Definitely booking again." },
    { name: "Blessing E.", rating: 4, text: "Great gel manicure, clean setup." },
  ],
};

// ---- Real day/slot generation ----------------------------------------------
// Replaces the old fixed 3-day, fake-slot generator. Computes the actual next
// 3 calendar days from today, and — for a given provider — reads their real
// Availability settings plus their existing bookings to work out genuinely
// open slots, instead of showing the same made-up pattern to everyone.

const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Returns the next 3 bookable days as { label, dow, dateKey } — label is what's
// shown in the UI ("Today", "Tomorrow", "Wed 24 Sep"), dow is the real weekday
// name (used to look up availability), dateKey is a stable "YYYY-MM-DD" string
// (used to match against stored bookings so conflict checks survive across days).
function getBookingDays() {
  const days = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dow = WEEKDAY_NAMES[d.getDay()];
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${dow.slice(0, 3)} ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
    days.push({ label, dow, dateKey });
  }
  return days;
}

// A subscription counts as active only until its paid-up date. Profiles paid
// before expiry dates existed have no paidUntil and stay active until they renew.
function isSubscriptionActive(sub) {
  if (!sub || !sub.active) return false;
  if (!sub.paidUntil) return true;
  return new Date(sub.paidUntil).getTime() > Date.now();
}

// Search across name, category, area and service names. Each word typed must
// match somewhere; longer words also match on their stem, so "plumber" finds
// "Plumbing" and "cleaner" finds "Cleaning".
function providerMatchesQuery(provider, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [provider.name, provider.category, provider.location, ...(provider.services || []).map((s) => s.name)]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => {
    const stem = word.length > 5 ? word.slice(0, word.length - 2) : word;
    return haystack.includes(word) || haystack.includes(stem);
  });
}

function toDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function hourToMinutes(hour24) {
  const [h, m] = hour24.split(":").map(Number);
  return h * 60 + m;
}

// Turns "2026-12-10" into "Thu 10 Dec". Stored bookings use this instead of
// "Today"/"Tomorrow", which would be wrong as soon as the day passes.
function dayLabelFromDateKey(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAY_NAMES[date.getDay()].slice(0, 3)} ${d} ${MONTH_NAMES[m - 1]}`;
}

function formatHourLabel(hour24) {
  const [hStr, mStr] = hour24.split(":");
  let h = parseInt(hStr, 10);
  const meridiem = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${mStr} ${meridiem}`;
}

// The real replacement for the old getSlotsForDay(): takes the selected
// provider and a { label, dow, dateKey } day entry, and returns only the hours
// that are (a) marked open in that provider's availability for that weekday,
// and (b) not already taken by an existing, non-cancelled booking on that date.
function getAvailableSlots(provider, dayEntry) {
  const openHours = (provider.availability && provider.availability[dayEntry.dow]) || [];
  const existingBookings = provider.bookings || [];

  const takenHours = new Set(
    existingBookings
      .filter((b) => b.status !== "Cancelled" && b.dateKey === dayEntry.dateKey)
      .map((b) => b.hour24)
      .filter(Boolean)
  );

  // On "Today", hide slots whose start time has already passed.
  const now = new Date();
  const isToday = dayEntry.dateKey === toDateKey(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  return [...openHours]
    .sort((a, b) => HOURS.indexOf(a) - HOURS.indexOf(b))
    .filter((h) => !takenHours.has(h))
    .filter((h) => !isToday || hourToMinutes(h) > nowMins)
    .map((h) => ({ hour24: h, label: formatHourLabel(h) }));
}

