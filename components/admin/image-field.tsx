"use client";
import { useState } from "react";
import { uploadImage } from "@/app/admin/(panel)/upload";

/** Achica la foto en el navegador antes de subirla: las del celular pesan demasiado. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("canvas"))), "image/webp", 0.85));
}

export function ImageField({ name, label, value, removable }: { name: string; label: string; value: string | null; removable?: boolean }) {
  const [url, setUrl] = useState(value ?? "");
  const [state, setState] = useState("");
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setState("Subiendo…");
    try {
      const form = new FormData();
      form.set("file", await shrink(file), "foto.webp");
      const r = await uploadImage(form);
      if (r.url) setUrl(r.url);
      setState(r.url ? "Lista. Falta guardar los cambios." : r.error!);
    } catch {
      setState("No se pudo leer la imagen. Probá con una foto JPG o PNG.");
    }
  }
  return (
    <div>
      <span className="etiqueta">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url && <img src={url} alt="" className="size-20 rounded-lg bg-naranja object-cover" />}
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-marron/40 bg-white px-4 font-medium hover:bg-crema has-focus-visible:outline-3">{url ? "Cambiar foto" : "Subir foto"}<input type="file" accept="image/*" className="sr-only" onChange={pick} /></label>
        {removable && url && <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => { setUrl(""); setState("Falta guardar los cambios."); }}>Quitar</button>}
        <span role="status" className="text-marron">{state}</span>
      </div>
    </div>
  );
}
