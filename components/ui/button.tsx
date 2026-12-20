import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "accent" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-cream hover:bg-ink/85 disabled:bg-ink/40",
  accent: "bg-ember text-cream hover:bg-ink disabled:bg-ember/40",
  secondary: "border border-ink/80 text-ink hover:bg-ink hover:text-cream disabled:border-line-strong disabled:text-mute disabled:hover:bg-transparent",
  ghost: "text-ink underline-offset-4 hover:underline disabled:text-mute",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[0.6875rem]",
  md: "h-11 px-6 text-xs",
  lg: "h-13 px-8 text-xs",
};

// Shared with links styled as buttons.
export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = ""): string {
  return [
    "inline-flex select-none items-center justify-center gap-2 rounded-[2px] font-medium uppercase tracking-[0.18em]",
    "transition-colors duration-300 ease-calm disabled:cursor-not-allowed",
    variants[variant],
    variant === "ghost" ? "px-0" : sizes[size],
    extra,
  ].join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  pending?: boolean;
}

export function Button({ variant, size, pending, className = "", children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} disabled={disabled || pending} aria-busy={pending || undefined} {...rest}>
      {pending ? <span className="size-3 animate-spin rounded-full border border-current border-t-transparent" aria-hidden /> : null}
      {children}
    </button>
  );
}
