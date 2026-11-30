/**
 * The wordmark fallback from the board (LK-ID-00): "لقطة", a gold hairline, "LOKTA" tracked in gold.
 * Used until the final logo file replaces it.
 */
export function Wordmark({ size = "md" }: { size?: "md" | "sm" }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap ${size === "md" ? "gap-[11px]" : "gap-[9px]"}`} lang="ar">
      <span className={size === "md" ? "text-[1.875rem] leading-none font-extrabold" : "text-[1.625rem] leading-none font-extrabold"}>
        لقطة
      </span>
      <span aria-hidden="true" className={`w-px bg-gold ${size === "md" ? "h-[22px]" : "h-[19px]"}`} />
      <span lang="en" className="text-[0.6875rem] leading-none font-semibold tracking-wordmark text-gold">
        LOKTA
      </span>
    </span>
  );
}
