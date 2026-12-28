import type { ReactNode } from "react";
import Link from "next/link";
import { BadgeCheck, Banknote, DollarSign, MapPin, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { GRANT_RULES_URL } from "@/lib/constants";
import { PROMISES } from "@/lib/site-content";

export const WRAP = "mx-auto w-full max-w-[1200px] px-5";

/** The rising steps from the brand, used on blue bands. */
export function Stairs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <i className="absolute bottom-0 right-0 h-[70%] w-[5%] bg-[#3361F0]" />
      <i className="absolute bottom-0 right-[5%] h-1/2 w-[5%] bg-[#3361F0]" />
      <i className="absolute bottom-0 right-[10%] h-[30%] w-[5%] bg-[#3361F0]" />
    </div>
  );
}

export function PageHead({ title, text, crumb }: { title: ReactNode; text?: ReactNode; crumb?: string }) {
  return (
    <div className="relative overflow-hidden bg-sky text-white">
      <Stairs />
      <div className={cn(WRAP, "relative py-12")}>
        {crumb && (
          <nav aria-label="Breadcrumb" className="mb-2.5 text-sm text-[#DCE4FF]">
            <Link href="/" className="text-white underline">
              Home
            </Link>{" "}
            / {crumb}
          </nav>
        )}
        <h1 className="max-w-[85%] text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[46px]">{title}</h1>
        {text && <p className="mt-3 max-w-[680px] text-lg text-[#E3E9FF]">{text}</p>}
      </div>
    </div>
  );
}

export const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cn("mb-3 text-sm font-bold text-sky", className)}>{children}</p>;

export const H2 = ({ children, className }: { children: ReactNode; className?: string }) => (
  <h2 className={cn("text-[28px] font-extrabold leading-[1.12] tracking-[-0.02em] sm:text-[38px]", className)}>{children}</h2>
);

export function Section({ children, alt, className, wrap }: { children: ReactNode; alt?: boolean; className?: string; wrap?: string }) {
  return (
    <section className={cn("py-14 sm:py-20", alt && "bg-paper-sunk", className)}>
      <div className={cn(WRAP, wrap)}>{children}</div>
    </section>
  );
}

export function SecHead({ eyebrow, title, text, action }: { eyebrow?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <H2>{title}</H2>
        {text && <p className="mt-2 text-ink-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("rounded-panel border border-line bg-paper-raised p-[22px]", className)}>{children}</div>;

export function Checks({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-3", className)}>
      {items.map((t) => (
        <li key={t} className="flex gap-3">
          <span aria-hidden className="mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-sky-soft text-sky">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 12l4 4 8-8" />
            </svg>
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}

export function Grant({ className }: { className?: string }) {
  return (
    <div className={cn("grid items-center gap-4 rounded-[18px] bg-sky p-[22px] text-white sm:grid-cols-[auto_1fr] sm:gap-5", className)}>
      <p className="text-[40px] font-extrabold leading-none tracking-[-0.03em]">
        $4,000<span className="mt-1 block text-[13px] font-semibold tracking-normal text-[#E3E9FF]">per intern, from the state</span>
      </p>
      <p className="text-sm text-[#E3E9FF]">
        New Jersey's Career Accelerator Internship Grant Program has offered employers up to $4,000 per eligible paid intern. You apply to the state yourself, so{" "}
        <a href={GRANT_RULES_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline">
          check the current rules
        </a>{" "}
        first.
      </p>
    </div>
  );
}

const ICON = { free: DollarSign, check: ShieldCheck, pay: Banknote, pin: MapPin };
export function Promises() {
  return (
    <section aria-label="Our promises" className="border-y border-line">
      <ul className={cn(WRAP, "grid gap-6 py-7 sm:grid-cols-2 lg:grid-cols-4")}>
        {PROMISES.map((p) => {
          const Icon = ICON[p.icon];
          return (
            <li key={p.title} className="flex gap-3.5">
              <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-field bg-sky-soft text-sky">
                <Icon size={22} />
              </span>
              <span>
                <b className="block">{p.title}</b>
                <span className="text-sm text-ink-muted">{p.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function FaqList({ items }: { items: { _id: unknown; question: string; answer: string }[] }) {
  return (
    <div>
      {items.map((f) => (
        <details key={String(f._id)} className="group border-b border-line">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-[18px] font-bold [&::-webkit-details-marker]:hidden">
            {f.question}
            <span aria-hidden className="text-2xl leading-none text-sky transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="max-w-[760px] whitespace-pre-line pb-[18px] text-ink-muted">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export const Verified = ({ children = "Verified" }: { children?: ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sky">
    <BadgeCheck size={17} aria-hidden /> {children}
  </span>
);
