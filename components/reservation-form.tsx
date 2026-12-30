"use client";
import { useEffect, useState } from "react";
import { longDate, today, whatsapp } from "@/lib/format";

const TIMES = ["12:00", "12:30", "13:00"];
const PLACES = ["Adentro", "Afuera"];

function Choices({ legend, name, options }: { legend: string; name: string; options: string[] }) {
  return (
    <fieldset>
      <legend className="etiqueta">{legend}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        {options.map((o) => (
          <label key={o} className="flex min-h-14 cursor-pointer items-center justify-center rounded-xl border border-marron/40 bg-white text-lg font-medium has-checked:border-negro has-checked:bg-negro has-checked:text-crema has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
            <input type="radio" name={name} value={o} required className="sr-only" />{o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReservationForm({ number, hours }: { number: string; hours: string }) {
  const [min, setMin] = useState<string>(); // se calcula en el navegador: la página es estática
  const [date, setDate] = useState("");
  const [sent, setSent] = useState<string>();
  useEffect(() => setMin(today()), []);
  const weekday = date ? new Date(date + "T00:00:00Z").getUTCDay() : 0;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const url = whatsapp(number, [
      "Hola, quisiera realizar una reserva en Santa Victoria.", "",
      `Nombre y apellido: ${String(f.get("name")).trim()}`,
      `Cantidad de personas: ${f.get("people")}`,
      `Fecha: ${longDate(date)}`,
      `Horario: ${f.get("time")}`,
      `Preferencia: ${f.get("place")}`,
    ].join("\n"));
    setSent(url);
    if (!window.open(url, "_blank")) window.location.href = url;
  }

  return (
    <form onSubmit={submit} className="mt-8 grid max-w-xl gap-6">
      <div>
        <label htmlFor="name" className="etiqueta">Nombre y apellido</label>
        <input id="name" name="name" required maxLength={80} pattern=".*\S.*" autoComplete="name" className="campo" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="people" className="etiqueta">Personas</label>
          <input id="people" name="people" type="number" inputMode="numeric" min={1} max={250} required className="campo" />
        </div>
        <div>
          <label htmlFor="date" className="etiqueta">Fecha</label>
          <input id="date" name="date" type="date" min={min} required value={date} onChange={(e) => setDate(e.target.value)} className="campo min-h-[3.2rem]" />
        </div>
      </div>
      {weekday >= 1 && weekday <= 5 && <p className="-mt-2 rounded-lg bg-crema px-4 py-3" role="status">Elegiste un día de semana. {hours}</p>}
      <Choices legend="Horario" name="time" options={TIMES} />
      <Choices legend="¿Dónde preferís sentarte?" name="place" options={PLACES} />
      <button className="boton boton-naranja">Enviar por WhatsApp</button>
      {sent && <p role="status">Abrimos WhatsApp con tu mensaje: solo falta que lo envíes. <a href={sent} target="_blank" rel="noopener" className="font-semibold underline">¿No se abrió? Tocá acá.</a></p>}
    </form>
  );
}
