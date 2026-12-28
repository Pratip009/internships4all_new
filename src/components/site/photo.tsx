import Image from "next/image";
import { cn } from "@/lib/utils";

/** File names in public/photos, listed by next.config.ts when the site starts or builds. */
const FILES = (process.env.SITE_PHOTOS ?? "").split(",").filter(Boolean);

/** A site photo, or a brand panel in its place until the file is added. The parent sets the size and must be `relative`. */
export function Photo({ name, alt, priority, className, sizes = "(max-width: 900px) 100vw, 600px", plain }: { name: string; alt: string; priority?: boolean; className?: string; sizes?: string; /** Leave the logo out of the stand-in panel, for sections with text on top. */ plain?: boolean }) {
  const file = FILES.find((f) => f.replace(/\.[^.]+$/, "") === name);
  if (file) return <Image src={`/photos/${file}`} alt={alt} fill priority={priority} sizes={sizes} className={cn("object-cover", className)} />;
  return (
    <div aria-hidden className={cn("absolute inset-0 overflow-hidden bg-gradient-to-br from-sky to-sky-deep", className)}>
      {[["0%", "62%"], ["14%", "44%"], ["28%", "28%"], ["42%", "14%"]].map(([right, height]) => (
        <span key={right} className="absolute bottom-0 w-[14%] bg-white/10" style={{ right, height }} />
      ))}
      {!plain && <svg viewBox="0 0 64 64" className="absolute left-[8%] top-[10%] w-[22%] max-w-[110px]">
        <path fill="#fff" fillRule="evenodd" d="M34 13H43V35H49V43H43V51H34V43H13V35.5Z M22.6 35H34V23.2Z" />
        <circle cx="17" cy="18.5" r="5" fill="#FF5C39" />
      </svg>}
    </div>
  );
}
