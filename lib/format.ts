const TZ = "America/Argentina/Buenos_Aires";

export const money = (n: number) => "$" + n.toLocaleString("es-AR");
export const decimal = (n: number) => n.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { timeZone: TZ, dateStyle: "long", timeStyle: "short", hourCycle: "h23" });

/** Fecha de hoy en Argentina, como AAAA-MM-DD, con días de diferencia opcionales. */
export function today(offsetDays = 0) {
  const [y, m, d] = new Date().toLocaleDateString("en-CA", { timeZone: TZ }).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + offsetDays)).toISOString().slice(0, 10);
}

export const longDate = (day: string) =>
  new Date(day + "T00:00:00Z").toLocaleDateString("es-AR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const whatsapp = (number: string, message: string) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
