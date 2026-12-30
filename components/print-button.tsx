"use client";
export const PrintButton = ({ children }: { children: React.ReactNode }) => (
  <button type="button" onClick={() => window.print()} className="boton boton-naranja no-imprimir">{children}</button>
);
