import type { MetadataRoute } from "next";

/**
 * The web-app manifest (served at /manifest.webmanifest): the app icons, the client's house mark on the site's dark
 * ground (2026-12-04). The name is the site's own, in both languages.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "لقطه · Lokta",
    short_name: "Lokta",
    start_url: "/",
    display: "browser",
    background_color: "#0A0D12",
    theme_color: "#0A0D12",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
