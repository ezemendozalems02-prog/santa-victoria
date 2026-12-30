import Link from "next/link";
import { PERIODS, type Period } from "@/lib/stats";

export function PeriodPicker({ value, base }: { value: Period; base: string }) {
  return (
    <nav aria-label="Período" className="flex flex-wrap gap-1.5">
      {(Object.keys(PERIODS) as Period[]).sort((a, b) => (Number(a) || 999) - (Number(b) || 999)).map((p) => (
        <Link key={p} href={`${base}?periodo=${p}`} aria-current={p === value ? "true" : undefined} scroll={false}
          className="inline-flex min-h-11 items-center rounded-full border border-marron/40 px-4 font-medium hover:bg-crema aria-[current=true]:border-negro aria-[current=true]:bg-negro aria-[current=true]:text-crema">{PERIODS[p]}</Link>
      ))}
    </nav>
  );
}
