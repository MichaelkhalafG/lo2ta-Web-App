/**
 * The drawn plate (shared components board, Blueprint marks): what a unit without a usable photo shows instead, at
 * the photo's 4:3. A drawing-sheet grid, four corner ticks and the unit code; sharp corners inside the frame, since
 * it is a mark. Decorative: the card or page names the unit elsewhere, so it is hidden from screen readers unless a
 * label is given (the unit page, where it stands for the gallery).
 */
export function DrawnPlate({ code, label, className = "" }: { code: string; label?: string; className?: string }) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-surface-1 ${className}`}
      style={{
        backgroundImage:
          "repeating-linear-gradient(to left, transparent 0 39px, rgb(169 180 195 / 0.07) 39px 40px), repeating-linear-gradient(to top, transparent 0 39px, rgb(169 180 195 / 0.07) 39px 40px)",
      }}
    >
      {(["start-4 top-4 border-s border-t", "end-4 top-4 border-e border-t", "start-4 bottom-4 border-s border-b", "end-4 bottom-4 border-e border-b"] as const).map((corner) => (
        <span key={corner} className={`absolute size-4 border-text-3 ${corner}`} />
      ))}
      <span className="flex flex-col items-center gap-2">
        <span className="h-px w-16 bg-line-measure" />
        <span className="font-mono text-annotation text-text-2" dir="ltr">
          {code}
        </span>
        <span className="h-px w-16 bg-line-measure" />
      </span>
    </div>
  );
}
