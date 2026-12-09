// Shared values used by the public form, the dashboard, and the API client.
// Keeping them in one file prevents typos and drift between screens.

export const SERVICES = ["Web Development", "SEO", "Digital Marketing"];

export const STATUSES = ["New", "Contacted", "Qualified", "Closed"];

// Tailwind classes for each status, used by badges and selects.
// The colours come from the cherry palette: new inquiries are cherry,
// contacted leads are warm cocoa, qualified leads are deep mulberry,
// and closed leads fade into a neutral stone.
export const STATUS_STYLES = {
  New: "border-cherry-200 bg-cherry-50 text-cherry-700",
  Contacted: "border-cocoa-200 bg-cocoa-50 text-cocoa-700",
  Qualified: "border-mulberry-200 bg-mulberry-50 text-mulberry-700",
  Closed: "border-stone-200 bg-stone-100 text-stone-600",
};
