// Identity from the supplied original portfolio. Project demos are illustrative.
export const site = {
  name: "Yash Khairwal",
  role: "AI-assisted product development",
  thesis: "Useful software, made clear.",
  tagline: "AI agents. Useful interfaces. Connected systems.",
  location: "New Delhi, India",
  education: "B.Tech · AI & Data Science · GTBIT / GGSIPU · 2022–2026",
  fiverr: "yashkhairwal",
  github: "https://github.com/yashkh1411",
  linkedin: "https://www.linkedin.com/in/yash-khairwal-80530b276/",
  email: "",
};

export const capabilities = [
  { n: "01", name: "AI systems", project: "DO", href: "#do", line: "AI that acts, with your approval." },
  { n: "02", name: "Product engineering", project: "FinPulse X", href: "#finpulse", line: "One number first, then the shape behind it." },
  { n: "03", name: "Rental experience", project: "SteadyNest", href: "#steadynest", line: "Discover rentals and inspect their details." },
  { n: "04", name: "The personal side", project: "Yash OS", href: "#about", line: "The person and process behind the products." },
];

export const stack = ["React", "TypeScript", "Python", "three.js", "GSAP"];
export const steps8 = ["Brief", "UX", "UI", "API", "Data", "AI", "Testing", "Handoff"];

export const week = [
  { day: "Monday", amount: 420 }, { day: "Tuesday", amount: 610 }, { day: "Wednesday", amount: 340 },
  { day: "Thursday", amount: 780 }, { day: "Friday", amount: 520 }, { day: "Saturday", amount: 1480 }, { day: "Sunday", amount: 690 },
];
export const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// OSM feature centres projected onto public/maps/delhi.svg (viewBox 680x600), from the repo's travel-map-data.ts
export const stops = [
  { name: "India Gate", x: 438.2, y: 157.1 },
  { name: "National Museum", x: 295.2, y: 178.1 },
  { name: "Lodhi Gardens", x: 298.7, y: 468.3 },
];
export const roamSteps = [
  { title: "A day, planned.", label: "Plan", detail: "One day. Three stops.", sub: "Trip intelligence" },
  { title: "Find the words.", label: "Translate", detail: "Hindi ↔ English", sub: "Voice translation concept" },
  { title: "See where to go.", label: "Navigate", detail: "Next stop: Lodhi Gardens", sub: "Places, in context" },
];
