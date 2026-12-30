import { z } from "zod";

const text = (max: number) => z.string().trim().min(1, "Completá este campo.").max(max, `Máximo ${max} caracteres.`);
const link = z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Tiene que ser un enlace que empiece con https://" })]);
export const imageValue = z.string().trim().regex(/^(\/[^/]|https:\/\/|http:\/\/127\.0\.0\.1)/, "Imagen inválida.");

/** Enlace directo a "Escribir una reseña" de la ficha de Santa Victoria en Google Maps. */
const GOOGLE_REVIEW = "https://search.google.com/local/writereview?placeid=ChIJ1Wx5lcZvvJURtiiMhd8Khbw";

export const settingsSchema = z.object({
  business_name: text(60).default("Santa Victoria"),
  logo_url: imageValue.default("/logo.svg"),
  hero_image_url: imageValue.default("/fotos/parrillada.jpg"),
  whatsapp: z.string().transform((v) => v.replace(/\D/g, "")).pipe(z.string().min(10, "Número incompleto.").max(15, "Número demasiado largo.")).default("5492324522091"),
  google_review_url: link.default(GOOGLE_REVIEW),
  instagram_url: link.default("https://www.instagram.com/santavictoriadejofre/"),

  welcome_tagline: text(120).default("Restaurante de campo en Tomás Jofré"),
  welcome_title: text(120).default("Viví la experiencia Santa Victoria"),
  opening_hours: text(300).default("Sábados, domingos y feriados al mediodía. Días de semana, solo con reserva y solo pastas."),
  address: text(200).default("Tomás Jofré, Mercedes, Buenos Aires. Frente a la vieja estación."),

  promo_active: z.boolean().default(true),
  promo_percent: z.coerce.number({ error: "Ingresá un número." }).int().min(1, "Mínimo 1.").max(100, "Máximo 100.").default(15),
  promo_terms: text(300).default("Viernes y sábados, abonando en efectivo y presentando el voucher impreso desde la web."),

  feedback_title: text(120).default("¿CÓMO FUE TU EXPERIENCIA?"),
  feedback_text: text(400).default("Tu opinión es muy importante para nosotros. Ayudanos a seguir mejorando."),
  low_title: text(120).default("QUEREMOS CONOCER TU EXPERIENCIA"),
  low_text: text(400).default("Lamentamos que tu visita no haya sido lo que esperabas. Nos gustaría conocer qué sucedió para poder seguir mejorando."),
  high_title: text(120).default("¡MUCHAS GRACIAS!"),
  high_text: text(400).default("Nos alegra muchísimo saber que disfrutaste tu experiencia en Santa Victoria. Queremos invitarte a compartir tu experiencia con otras personas."),
  thanks_title: text(120).default("¡GRACIAS POR AYUDARNOS A MEJORAR!"),
  thanks_text: text(400).default("Valoramos mucho que te hayas tomado el tiempo de compartir tu experiencia. Tus comentarios nos ayudan a mejorar cada día."),
});

export type Settings = z.infer<typeof settingsSchema>;
export const defaultSettings: Settings = settingsSchema.parse({});

/** Si un valor guardado quedara inválido, se usa el original de ese campo sin perder el resto. */
export function readSettings(stored: unknown): Settings {
  const out: Record<string, unknown> = { ...defaultSettings };
  if (stored && typeof stored === "object") {
    for (const [key, schema] of Object.entries(settingsSchema.shape)) {
      const value = (stored as Record<string, unknown>)[key];
      if (value === undefined) continue;
      const parsed = schema.safeParse(value);
      if (parsed.success) out[key] = parsed.data;
    }
  }
  return out as Settings;
}
