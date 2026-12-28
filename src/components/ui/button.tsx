import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-sky text-white hover:bg-sky-deep active:bg-sky-deep",
  accent: "bg-accent text-white hover:bg-accent-deep",
  white: "bg-white text-sky hover:bg-sky-soft",
  "outline-white": "border border-white/60 text-white hover:bg-white/10",
  dark: "bg-sky text-white hover:bg-sky-deep",
  outline: "border border-line bg-paper-raised text-ink hover:border-sky hover:text-sky",
  ghost: "text-ink hover:bg-paper-sunk",
  danger: "bg-rose text-white hover:bg-[#AE2C41]",
  subtle: "bg-paper-sunk text-ink hover:bg-line/70",
} as const;
const sizes = { sm: "h-8 px-3 text-sm gap-1.5", md: "h-10 px-4 text-[15px] gap-2", lg: "h-12 px-6 text-base gap-2" } as const;

export type ButtonVariant = keyof typeof variants;
type Common = { variant?: ButtonVariant; size?: keyof typeof sizes };

export const buttonClass = (variant: ButtonVariant = "primary", size: keyof typeof sizes = "md", extra?: string) =>
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-field font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
    variants[variant],
    sizes[size],
    extra,
  );

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & Common>(
  ({ variant, size, className, type = "button", ...props }, ref) => (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...props} />
  ),
);
Button.displayName = "Button";

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Common) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
