import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { ReservationForm } from "@/components/reservation-form";
import { getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Reservar mesa" };

export default async function ReservasPage() {
  const settings = await getSettings();
  return (
    <PageShell settings={settings} title="Reservá tu mesa" intro="Completá los datos y te armamos el mensaje de WhatsApp. La reserva queda firme cuando te respondemos.">
      <ReservationForm number={settings.whatsapp} hours={settings.opening_hours} />
    </PageShell>
  );
}
