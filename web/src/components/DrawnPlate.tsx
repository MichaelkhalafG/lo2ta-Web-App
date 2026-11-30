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
      {(["start-[8%] top-[10%] border-s border-t", "end-[8%] top-[10%] border-e border-t", "start-[8%] bottom-[10%] border-s border-b", "end-[8%] bottom-[10%] border-e border-b"] as const).map((corner) => (
        <span key={corner} className={`absolute size-3.5 border-text-3/70 ${corner}`} />
      ))}
      <span className="rounded-xs border border-frame bg-bg-0 px-3.5 py-2.5 font-mono text-[0.8125rem] leading-none text-text-1" dir="ltr">
        {code}
      </span>
    </div>
  );
}
