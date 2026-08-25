export const brand = {
  name: "ParkFlow",
  city: "Istanbul",
  timezone: "Europe/Istanbul",
  currency: "TRY",
  locale: "tr-TR",
};

export function formatMoney(amount: number, currency = "TRY") {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

export function formatDateTime(iso: string | Date, timeZone = "Europe/Istanbul") {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(typeof iso === "string" ? new Date(iso) : iso);
}
