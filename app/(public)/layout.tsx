// Las páginas públicas son estáticas: se renuevan al guardar en el panel y, por las dudas, cada 5 minutos.
export const revalidate = 300;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return children;
}
