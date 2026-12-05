import { useLocale } from "next-intl";

/** Intrinsic sizes of the logo files (their viewBoxes), so the browser reserves the space before they load. */
const FULL = { width: 1056, height: 664 };
const ICON = { width: 768, height: 359 };

/**
 * The client's logo (sent 2026-12-04, redrawn as vector: `public/brand`), in its version for dark backgrounds, which is
 * the site's. `full`: the house, the word and "Real Estate", the Arabic logo on Arabic pages and the English one
 * ("Lokta") on English pages. `icon`: the house mark alone, where space is small. The name in text stays "لقطه" /
 * "Lokta": the image is named by it, or by nothing when the link around it carries the name (`alt=""`).
 */
export function Wordmark({ variant = "full", className = "", alt }: { variant?: "full" | "icon"; className?: string; alt?: string }) {
  const locale = useLocale();
  const size = variant === "icon" ? ICON : FULL;
  const src = variant === "icon" ? "/brand/lokta-icon-dark.svg" : `/brand/lokta-logo-${locale === "en" ? "en" : "ar"}-dark.svg`;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a static SVG: next/image adds nothing for vectors
    <img src={src} alt={alt ?? (locale === "en" ? "Lokta" : "لقطه")} width={size.width} height={size.height} decoding="async" className={`block w-auto ${className}`} />
  );
}
