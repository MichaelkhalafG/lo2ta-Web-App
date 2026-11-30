/**
 * The round verified stamp (Blueprint marks, REV 5): a 2px and a 1px ring in the verified colour, 116px, its words
 * tilted −8°; never gold, so "checked" is never confused with "cheap". It does not say who verified or when.
 */
export function VerifiedStamp({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span
      className={`relative grid size-[7.25rem] place-items-center rounded-full border-2 border-verified bg-bg-0 text-verified ${className}`}
      role="img"
      aria-label={label}
    >
      <span aria-hidden="true" className="absolute inset-1.5 rounded-full border border-verified" />
      <span aria-hidden="true" className="flex -rotate-8 flex-col items-center gap-[3px]">
        <span className="text-[1.3125rem] leading-tight font-bold">{label}</span>
        <span className="font-mono text-[0.6875rem] font-medium tracking-[0.16em]" lang="en">
          LOKTA
        </span>
      </span>
    </span>
  );
}
