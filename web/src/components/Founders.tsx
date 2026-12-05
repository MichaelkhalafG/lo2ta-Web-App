/** The two founders, in the order of the About page (and the same everywhere they appear). */
export const FOUNDERS = ["tawfik", "enas"] as const;

export type Founder = (typeof FOUNDERS)[number];

/**
 * A founder's portrait (the client's photos, 2026-12-04): both cropped, sized, framed and graded the same way, so
 * neither looks more important (faces at the same scale, the eyes on the same line, the same light highlight
 * roll-off and vignette; skin tones untouched). WebP without metadata, 240 and 384 px wide; named by name and role.
 * Shared by About and the home page (review round 2026-12-05), so both always show the same two portraits the same way.
 */
export function FounderPortrait({ name, alt, className = "aspect-[4/5] w-40 rounded-md md:w-48", sizes = "(min-width: 768px) 192px, 160px" }: { name: Founder; alt: string; className?: string; sizes?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- two fixed sizes prepared in advance; next/image would add a third copy
    <img
      src={`/about/founder-${name}-240.webp`}
      srcSet={`/about/founder-${name}-240.webp 240w, /about/founder-${name}-384.webp 384w`}
      sizes={sizes}
      width={240}
      height={300}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`bg-surface-1 object-cover ${className}`}
    />
  );
}
