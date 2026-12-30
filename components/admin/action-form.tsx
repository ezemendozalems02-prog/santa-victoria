"use client";
import { useRef, useState, useTransition } from "react";

export type ActionResult = { ok: boolean; message: string };

/** Formulario con estado de envío y mensaje. Si algo falla, conserva lo que se había escrito. */
export function ActionForm({ action, submit, children, className = "", buttonClass = "boton-naranja", resetOnSuccess, confirm }: {
  action: (form: FormData) => Promise<ActionResult | void>; submit: string; children?: React.ReactNode;
  className?: string; buttonClass?: string; resetOnSuccess?: boolean; confirm?: string;
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [version, setVersion] = useState(0);
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault();
      if (confirm && !window.confirm(confirm)) return;
      const data = new FormData(e.currentTarget);
      setResult(null);
      start(async () => {
        try {
          const r = await action(data);
          if (!r) return;
          setResult(r);
          if (r.ok && resetOnSuccess) { ref.current?.reset(); setVersion((v) => v + 1); }
        } catch (err) {
          if (err && typeof err === "object" && "digest" in err) throw err; // redirecciones de Next
          setResult({ ok: false, message: "No pudimos guardar. Revisá la conexión y probá de nuevo." });
        }
      });
    }}>
      <div key={version} className="contents">{children}</div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button disabled={pending} className={`boton min-h-12 text-base ${buttonClass}`}>{pending ? "Un momento…" : submit}</button>
        {result && <p role="status" className={`font-medium ${result.ok ? "text-green-800" : "text-red-800"}`}>{result.message}</p>}
      </div>
    </form>
  );
}
