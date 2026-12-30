import Image from "next/image";
import { cn } from "@/lib/utils";

/** Width and height of every file in public/illustrations, so the page keeps its shape while they load. */
const SIZES = {
  "step-profile": [480, 320],
  "step-apply": [480, 320],
  "step-hear-back": [480, 320],
  "hire-company": [480, 320],
  "hire-post": [480, 320],
  "hire-review": [480, 320],
  "hire-interview": [480, 320],
  grant: [480, 320],
  "wrong-turn": [480, 300],
  "cover-resume": [960, 600],
  "cover-interview": [960, 600],
  "cover-healthcare": [960, 600],
  "cover-search": [960, 600],
  "cover-guide": [960, 600],
  "cover-offer": [960, 600],
  "cover-commute": [960, 600],
  "empty-search": [240, 160],
  "empty-listings": [240, 160],
  "empty-applications": [240, 160],
  "empty-interviews": [240, 160],
  "empty-saved": [240, 160],
  "empty-alerts": [240, 160],
  "empty-guides": [240, 160],
  "empty-people": [240, 160],
  "empty-company": [240, 160],
} as const;

export type IllustrationName = keyof typeof SIZES;

/** A drawing from public/illustrations. Decorative: the text beside it says the same thing, so screen readers skip it. */
export function Illustration({ name, className, priority }: { name: IllustrationName; className?: string; priority?: boolean }) {
  const [width, height] = SIZES[name];
  return <Image src={`/illustrations/${name}.svg`} alt="" width={width} height={height} priority={priority} className={cn("h-auto w-full", className)} />;
}
