// A soft warm glow fixed behind the page, so glass surfaces have colour to frost. Used by the shop and product pages.
export function GlassBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(38%_32%_at_6%_18%,rgb(217_84_30/0.16),transparent_70%),radial-gradient(42%_38%_at_96%_62%,rgb(217_84_30/0.11),transparent_70%),radial-gradient(40%_30%_at_40%_105%,rgb(17_17_17/0.07),transparent_70%)]"
    />
  );
}
