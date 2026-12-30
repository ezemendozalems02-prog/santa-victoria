import Image from "next/image";

/** El logo siempre va sobre su naranja original, en un medallón. */
export function Logo({ src, name, size = 96 }: { src: string; name: string; size?: number }) {
  return (
    <Image src={src} alt={name} width={size} height={size} unoptimized={src.endsWith(".svg")} preload
      className="shrink-0 rounded-full bg-naranja object-contain" style={{ width: size, height: size }} />
  );
}
