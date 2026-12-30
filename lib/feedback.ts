import { z } from "zod";

export const FEEDBACK_CATEGORIES = [
  "Atención del personal", "Calidad de la comida", "Tiempo de espera", "Presentación de los platos",
  "Limpieza", "Ambiente y comodidad", "Otro",
] as const;

export const COMMENT_MAX = 1500;
export const NAME_MAX = 80;

/** Quita caracteres de control e invisibles. El HTML no se toca: React lo muestra siempre como texto. */
const clean = (value: string) =>
  value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, " ").trim();

const optionalText = (max: number) =>
  z.string().max(max * 2).transform(clean).pipe(z.string().max(max)).transform((v) => v || null).nullish().transform((v) => v ?? null);

export const feedbackSchema = z
  .object({
    id: z.uuid(),
    rating: z.number().int().min(1).max(5),
    categories: z.array(z.enum(FEEDBACK_CATEGORIES)).max(FEEDBACK_CATEGORIES.length).default([]).transform((c) => [...new Set(c)]),
    comment: optionalText(COMMENT_MAX),
    customer_name: optionalText(NAME_MAX),
    source: z.string().regex(/^[a-z0-9-]{1,40}$/).catch("web"),
    /** false: solo se tocó una estrella. true: se envió la encuesta privada. */
    completed: z.boolean().default(false),
    /** Trampa para bots: las personas no ven este campo. */
    website: z.string().default(""),
  })
  .refine((f) => !f.completed || f.comment, { path: ["comment"], message: "El comentario es obligatorio." });

export type FeedbackPayload = z.input<typeof feedbackSchema>;

export type FeedbackRow = {
  id: string; rating: number; categories: string[]; comment: string | null; customer_name: string | null;
  created_at: string; source: string; status: "pending" | "reviewed";
};

export type FeedbackStats = {
  total: number; average: number | null; counts: number[];
  series: { date: string; count: number; average: number | null }[];
  negative: { name: string; count: number }[];
  positive: { name: string; count: number }[];
};
