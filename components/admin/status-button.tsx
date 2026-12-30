import { setStatus } from "@/app/admin/(panel)/opiniones/actions";
import { ActionForm } from "@/components/admin/action-form";
import type { FeedbackRow } from "@/lib/feedback";

export function StatusButton({ id, status }: Pick<FeedbackRow, "id" | "status">) {
  const pending = status === "pending";
  return <ActionForm key={status} action={setStatus.bind(null, id, pending ? "reviewed" : "pending")} submit={pending ? "Marcar como revisada" : "Volver a pendiente"} buttonClass={pending ? "boton-oscuro" : "boton-borde"} />;
}

export const StatusTag = ({ status }: Pick<FeedbackRow, "status">) => (
  <span className={`rounded-full px-3 py-0.5 text-sm font-medium ${status === "pending" ? "bg-crema" : "bg-green-100 text-green-900"}`}>{status === "pending" ? "Pendiente" : "Revisada"}</span>
);
