const paths = {
  carta: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm0 13a3 3 0 0 1 3-3h11M9 8h6",
  mesa: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4",
  estrella: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6ZM17 7h.01",
  torta: "M4 20h16M5 20v-7h14v7M5 16c2 1.5 3.500 1.500 4.700 0 1.200 1.500 3.400 1.500 4.600 0 1.200 1.500 2.700 1.500 4.700 0M12 13V9m0-2.500c1-1 1-2 0-3.500-1 1.500-1 2.500 0 3.500Z",
  flecha: "M5 12h14m-6-6 6 6-6 6",
  volver: "M19 12H5m6-6-6 6 6 6",
  mapa: "M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11Zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  reloj: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2",
} as const;

export function Icon({ name, className = "size-6" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Stars({ value, className = "size-5" }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={`${className} ${n <= value ? "fill-naranja stroke-teja" : "fill-none stroke-marron/50"}`}
          strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true"><path d={paths.estrella} /></svg>
      ))}
    </span>
  );
}
