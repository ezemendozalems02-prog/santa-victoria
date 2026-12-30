"use client";
import { useEffect, useRef, useState } from "react";
import { COMMENT_MAX, FEEDBACK_CATEGORIES, NAME_MAX, type FeedbackPayload } from "@/lib/feedback";
import { flushOutbox, sendFeedback } from "@/lib/feedback-outbox";
import type { Settings } from "@/lib/settings";

type Texts = Pick<Settings, "feedback_title" | "feedback_text" | "low_title" | "low_text" | "high_title" | "high_text" | "thanks_title" | "thanks_text">;
type Step = "rate" | "details" | "thanks";
type Draft = { id: string; step: Step; rating: number; categories: string[]; comment: string; name: string };

const DRAFT = "sv-opinion";
const LABELS = ["Mala", "Regular", "Buena", "Muy buena", "Excelente"];
const fresh = (): Draft => ({ id: crypto.randomUUID(), step: "rate", rating: 0, categories: [], comment: "", name: "" });

export function FeedbackFlow({ texts, googleUrl }: { texts: Texts; googleUrl: string }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [writing, setWriting] = useState(false); // 4-5 estrellas: abre el comentario privado
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const trap = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let saved: Draft | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null"); } catch { /* borrador ilegible: se empieza de nuevo */ }
    setDraft(saved ?? fresh());
    flushOutbox();
    window.addEventListener("online", flushOutbox);
    return () => { window.removeEventListener("online", flushOutbox); clearTimeout(timer.current); };
  }, []);

  useEffect(() => {
    if (draft) try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)); } catch { /* sin almacenamiento */ }
  }, [draft]);

  const step = draft?.step;
  const previous = useRef<Step>(undefined);
  useEffect(() => {
    if (previous.current && step && previous.current !== step) { heading.current?.focus(); window.scrollTo({ top: 0 }); }
    previous.current = step;
  }, [step]);

  const update = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });
  const payload = (d: Draft, completed: boolean): FeedbackPayload => ({
    id: d.id, rating: d.rating, completed,
    categories: completed ? (d.categories as FeedbackPayload["categories"]) : [],
    comment: completed ? d.comment : null, customer_name: completed ? d.name : null,
    source: new URLSearchParams(location.search).get("o") ?? "web", website: trap.current?.value ?? "",
  });

  function rate(rating: number) {
    if (!draft) return;
    const next = { ...draft, rating };
    setDraft(next);
    setWriting(false);
    clearTimeout(timer.current);
    // Breve pausa: deja ver la estrella elegida y permite corregir un toque equivocado.
    timer.current = setTimeout(() => { void sendFeedback(payload(next, false)); update({ step: "details" }); }, 650);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || sending) return;
    if (!draft.comment.trim()) return setError("Contanos algo en el comentario para poder enviarlo.");
    setSending(true);
    setError("");
    const result = await sendFeedback(payload(draft, true));
    setSending(false);
    if (result.ok) update({ step: "thanks", categories: [], comment: "", name: "" });
    else setError(result.error ?? "No pudimos enviar tu opinión.");
  }

  const google = (primary: boolean) => googleUrl && (
    <a href={googleUrl} target="_blank" rel="noopener" className={`boton w-full ${primary ? "boton-naranja" : "boton-borde"}`}>DEJAR UNA RESEÑA EN GOOGLE</a>
  );
  const title = "font-display text-3xl leading-tight sm:text-4xl outline-none";
  const happy = (draft?.rating ?? 0) >= 4;

  if (!draft || draft.step === "rate") {
    return (
      <section className="my-auto w-full animate-aparecer py-8 text-center">
        <h1 ref={heading} tabIndex={-1} className={title}>{texts.feedback_title}</h1>
        <p className="mx-auto mt-3 max-w-sm text-lg text-crema/90">{texts.feedback_text}</p>
        <div role="group" aria-label="Elegí de 1 a 5 estrellas" className="mt-8 flex justify-center">
          {[1, 2, 3, 4, 5].map((n) => {
            const on = n <= (draft?.rating ?? 0);
            return (
              <button key={n} type="button" disabled={!draft} onClick={() => rate(n)} aria-pressed={n === draft?.rating}
                aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}: ${LABELS[n - 1]}`} className="group flex-1 rounded-xl p-1 sm:p-1.5">
                <svg viewBox="0 0 24 24" aria-hidden="true" strokeWidth="1.2" strokeLinejoin="round"
                  style={{ animationDelay: `${n * 45}ms` }}
                  className={`w-full stroke-naranja transition-colors duration-200 ${on ? "animate-estrella fill-naranja" : "fill-transparent group-hover:fill-naranja/25"}`}>
                  <path d="m12 2.500 2.940 5.960 6.580.960-4.760 4.640 1.120 6.550L12 17.520l-5.880 3.090 1.120-6.550L2.480 9.420l6.580-.960L12 2.500Z" />
                </svg>
              </button>
            );
          })}
        </div>
        <p className="mt-3 flex justify-between px-2 text-crema/80"><span>Mala</span><span>Excelente</span></p>
      </section>
    );
  }

  if (draft.step === "thanks") {
    return (
      <section className="my-auto w-full animate-aparecer py-8 text-center">
        <h1 ref={heading} tabIndex={-1} className={title}>{texts.thanks_title}</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-crema/90">{texts.thanks_text}</p>
        <div className="mt-8 grid gap-3">
          {googleUrl && <p>Si querés, también podés compartir tu opinión pública.</p>}
          {google(true)}
          <button type="button" className="min-h-12 underline underline-offset-4" onClick={() => { setWriting(false); setDraft(fresh()); }}>Valorar otra visita</button>
        </div>
      </section>
    );
  }

  return (
    <section key="details" className="w-full animate-aparecer py-6">
      <div className="text-center">
        <button type="button" onClick={() => update({ step: "rate" })} className="min-h-11 text-crema/85 underline underline-offset-4">
          Elegiste {draft.rating} {draft.rating === 1 ? "estrella" : "estrellas"}. Cambiar
        </button>
        <h1 ref={heading} tabIndex={-1} className={`${title} mt-2`}>{happy ? texts.high_title : texts.low_title}</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-crema/90">{happy ? texts.high_text : texts.low_text}</p>
      </div>

      {happy && <div className="mt-7 grid gap-3">
        {google(true)}
        {!writing && <button type="button" className="boton boton-borde w-full" onClick={() => setWriting(true)}>Dejar un comentario privado</button>}
      </div>}

      {(!happy || writing) && (
        <form onSubmit={submit} noValidate className={`mt-7 grid gap-6 ${happy ? "animate-aparecer" : ""}`}>
          <fieldset>
            <legend className="text-lg font-semibold">{happy ? "¿Qué fue lo que más te gustó?" : "¿Qué aspecto de tu experiencia te gustaría comentar?"}</legend>
            <p className="text-crema/80">Podés elegir más de uno.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FEEDBACK_CATEGORIES.map((c) => (
                <label key={c} className="inline-flex min-h-12 cursor-pointer items-center rounded-full border border-crema/50 px-4 font-medium select-none has-checked:border-naranja has-checked:bg-naranja has-checked:text-negro has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
                  <input type="checkbox" className="sr-only" checked={draft.categories.includes(c)}
                    onChange={(e) => update({ categories: e.target.checked ? [...draft.categories, c] : draft.categories.filter((x) => x !== c) })} />{c}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="comment" className="etiqueta text-lg font-semibold">CONTANOS UN POCO MÁS</label>
            <textarea id="comment" rows={5} maxLength={COMMENT_MAX} value={draft.comment} onChange={(e) => update({ comment: e.target.value })}
              aria-invalid={!!error} aria-describedby={error ? "feedback-error" : undefined} className="campo"
              placeholder={happy ? "Escribí acá qué disfrutaste o qué podríamos mejorar." : "Escribí acá qué sucedió o qué podríamos mejorar."} />
          </div>
          <div>
            <label htmlFor="customer" className="etiqueta">Tu nombre (opcional)</label>
            <input id="customer" maxLength={NAME_MAX} autoComplete="name" value={draft.name} onChange={(e) => update({ name: e.target.value })} className="campo" />
          </div>
          <div className="hidden" aria-hidden="true"><label>No completar<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
          {error && <p id="feedback-error" role="alert" className="rounded-lg bg-crema px-4 py-3 font-medium text-negro">{error}</p>}
          <button className="boton boton-naranja w-full" disabled={sending}>{sending ? "Enviando…" : "ENVIAR MI OPINIÓN"}</button>
        </form>
      )}
      {!happy && googleUrl && <div className="mt-8 border-t border-crema/25 pt-6 text-center">
        <p className="mb-3">También podés compartir tu opinión pública en Google.</p>{google(false)}
      </div>}
    </section>
  );
}
