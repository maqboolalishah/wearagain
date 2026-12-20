import { BadgeCheck, ClipboardList, Lock, RotateCcw } from "lucide-react";

const items = [
  { icon: BadgeCheck, title: "Authenticated", text: "Checked by hand before listing" },
  { icon: ClipboardList, title: "Condition report", text: "Every flaw named and photographed" },
  { icon: Lock, title: "Secure checkout", text: "Cash on delivery or bank transfer" },
  { icon: RotateCcw, title: "Fair returns", text: "If it isn't as described, it comes back" },
];

export function TrustRow({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-6 ${compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4"}`}>
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-start gap-3">
          <Icon className="mt-0.5 size-5 shrink-0 text-ember" strokeWidth={1.25} aria-hidden />
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
