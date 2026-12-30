import type { Metadata } from "next";
import Link from "next/link";
import { FeedbackFlow } from "@/components/feedback-flow";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Contanos tu experiencia" };

export default async function ResenaPage() {
  const s = await getSettings();
  return (
    <main className="flex min-h-dvh flex-col bg-negro px-5 pb-10 text-crema">
      <Link href="/" className="-ml-2 mt-2 inline-flex min-h-12 items-center gap-2 self-start rounded-lg px-2 text-crema/85"><Icon name="volver" className="size-5" /> Inicio</Link>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center">
        <Logo src={s.logo_url} name={s.business_name} size={128} />
        <FeedbackFlow googleUrl={s.google_review_url} texts={{
          feedback_title: s.feedback_title, feedback_text: s.feedback_text, low_title: s.low_title, low_text: s.low_text,
          high_title: s.high_title, high_text: s.high_text, thanks_title: s.thanks_title, thanks_text: s.thanks_text,
        }} />
      </div>
    </main>
  );
}
