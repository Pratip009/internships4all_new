import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const controlClass =
  "w-full rounded-field border-[1.5px] border-line bg-paper-raised px-3.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-sky focus:outline-none focus:ring-2 focus:ring-sky/20 disabled:bg-paper-sunk aria-[invalid=true]:border-rose";

export function Field({
  label,
  hint,
  error,
  children,
  className,
  htmlFor,
  optional,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
  optional?: boolean;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
          {label}
          {optional && <span className="ml-1.5 font-normal text-ink-muted">optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-sm text-rose" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

type WithField = { label?: ReactNode; hint?: ReactNode; error?: string; optional?: boolean; wrapperClassName?: string };

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & WithField>(
  ({ label, hint, error, optional, wrapperClassName, className, id, ...props }, ref) => {
    const auto = useId();
    const fid = id ?? auto;
    const control = <input ref={ref} id={fid} aria-invalid={!!error} className={cn(controlClass, "h-12", className)} {...props} />;
    if (!label && !hint && !error) return control;
    return (
      <Field label={label} hint={hint} error={error} htmlFor={fid} optional={optional} className={wrapperClassName}>
        {control}
      </Field>
    );
  },
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & WithField>(
  ({ label, hint, error, optional, wrapperClassName, className, id, rows = 4, ...props }, ref) => {
    const auto = useId();
    const fid = id ?? auto;
    const control = <textarea ref={ref} id={fid} rows={rows} aria-invalid={!!error} className={cn(controlClass, "py-2.5 leading-relaxed", className)} {...props} />;
    if (!label && !hint && !error) return control;
    return (
      <Field label={label} hint={hint} error={error} htmlFor={fid} optional={optional} className={wrapperClassName}>
        {control}
      </Field>
    );
  },
);
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & WithField>(
  ({ label, hint, error, optional, wrapperClassName, className, id, children, ...props }, ref) => {
    const auto = useId();
    const fid = id ?? auto;
    const control = (
      <select ref={ref} id={fid} aria-invalid={!!error} className={cn(controlClass, "h-12 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9", className)} style={{ backgroundColor: "#fff", backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235B6478' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...props}>
        {children}
      </select>
    );
    if (!label && !hint && !error) return control;
    return (
      <Field label={label} hint={hint} error={error} htmlFor={fid} optional={optional} className={wrapperClassName}>
        {control}
      </Field>
    );
  },
);
Select.displayName = "Select";

export function Checkbox({ label, description, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; description?: ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input type="checkbox" className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded border-line accent-sky" {...props} />
      <span>
        <span className="block text-[15px] font-medium text-ink">{label}</span>
        {description && <span className="block text-sm text-ink-muted">{description}</span>}
      </span>
    </label>
  );
}
