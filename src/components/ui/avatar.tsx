import Image from "next/image";
import { cn, initials } from "@/lib/utils";

export function Avatar({ src, name, size = 40, className, square }: { src?: string | null; name?: string | null; size?: number; className?: string; square?: boolean }) {
  const radius = square ? "rounded-[12px]" : "rounded-full";
  if (src)
    return (
      <Image src={src} alt={name ? `${name}` : ""} width={size} height={size} className={cn("shrink-0 bg-paper-sunk object-cover", radius, className)} style={{ width: size, height: size }} />
    );
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center bg-sky-soft font-extrabold text-sky", radius, className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name)}
    </span>
  );
}

export function CompanyLogo({ company, size = 44 }: { company?: { name?: string | null; logo?: { url?: string | null } | null } | null; size?: number }) {
  return <Avatar src={company?.logo?.url} name={company?.name} size={size} square className="border border-line" />;
}
