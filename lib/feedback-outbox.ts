import type { FeedbackPayload } from "@/lib/feedback";

/** Bandeja de salida en el teléfono: cada opinión se guarda acá antes de enviarse y se borra recién
 *  cuando el servidor confirma. Si se corta internet o se cierra la página, se reintenta sola. */
const KEY = "sv-opiniones-pendientes";
type Outbox = Record<string, FeedbackPayload>;

function read(): Outbox {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
}
function write(box: Outbox) {
  try { localStorage.setItem(KEY, JSON.stringify(box)); } catch { /* modo privado: se envía igual */ }
}

let queue: Promise<unknown> = Promise.resolve();

/** Los envíos van de a uno para que la estrella nunca pise al comentario. */
export function sendFeedback(payload: FeedbackPayload): Promise<{ ok: boolean; error?: string }> {
  write({ ...read(), [payload.id]: payload });
  const result = queue.then(() => post(payload));
  queue = result;
  return result;
}

async function post(payload: FeedbackPayload) {
  const body = JSON.stringify(payload);
  try {
    const res = await fetch("/api/feedback", {
      method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true, signal: AbortSignal.timeout(12_000),
    });
    const invalid = res.status === 400 || res.status === 413;
    if (res.ok || invalid) {
      const box = read();
      if (JSON.stringify(box[payload.id]) === body) { delete box[payload.id]; write(box); }
    }
    if (res.ok) return { ok: true };
    const { error } = await res.json().catch(() => ({ error: undefined }));
    return { ok: false, error: invalid ? error : `${error ?? "No pudimos enviar tu opinión."} La guardamos en este teléfono; tocá de nuevo para reintentar.` };
  } catch {
    return { ok: false, error: "Parece que no hay conexión. Guardamos tu opinión en este teléfono y la enviamos cuando vuelva internet." };
  }
}

export function flushOutbox() {
  for (const payload of Object.values(read())) void sendFeedback(payload);
}
