export default function Loading() {
  return (
    <div className="container-wide py-12 md:py-16" aria-busy aria-label="Loading">
      <div className="skeleton h-3 w-24" />
      <div className="skeleton mt-4 h-12 w-72" />
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5]" />
            <div className="skeleton mt-4 h-3 w-16" />
            <div className="skeleton mt-2 h-5 w-3/4" />
            <div className="skeleton mt-2 h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
