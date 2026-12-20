import { brand } from "@/lib/brand";

// Height comes from the caller (header, footer, admin); width follows the logo's own proportions.
export function Logo({ className = "h-6" }: { className?: string }) {
  if (brand.logo) {
    // eslint-disable-next-line @next/next/no-img-element -- logo may be SVG; sized by CSS
    return <img src={brand.logo} alt="wearagain" className={`w-auto max-w-full ${className}`} />;
  }
  return <span className={`text-[1.65rem] leading-none tracking-[-0.01em] ${className}`}>wearagain</span>;
}
