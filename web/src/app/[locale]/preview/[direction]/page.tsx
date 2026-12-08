import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { DirectionA } from "@/components/preview/DirectionA";
import { DirectionB } from "@/components/preview/DirectionB";
import { DirectionC } from "@/components/preview/DirectionC";
import { DirectionD } from "@/components/preview/DirectionD";
import { DirectionE } from "@/components/preview/DirectionE";
import "@/components/preview/preview.css";
import { previewData } from "@/lib/preview";

/*
 * The design round's three direction previews (A3, 2026-12-06): /preview/a, /b and /c, in Arabic only. Never indexed
 * (noindex, nofollow, whatever the site's setting), linked from nowhere and absent from the sitemaps, which list
 * their pages explicitly. Static, refreshed hourly (the worked example is one cached call to the calculator).
 * Stage B (2026-12-07): /preview/d, preview B merged with the live design, and /preview/e, the same merge on the live
 * dark base with the numbers first, for Michael's approval before any rollout.
 */

const DIRECTIONS = ["a", "b", "c", "d", "e"] as const;
type Direction = (typeof DIRECTIONS)[number];

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return DIRECTIONS.map((direction) => ({ locale: "ar", direction }));
}

export const metadata: Metadata = {
  title: "معاينة الاتجاهات",
  description: "معاينة داخلية لثلاثة اتجاهات تصميم للقطه، للمراجعة قبل اعتماد أحدها.",
  robots: { index: false, follow: false },
};

/** The browser bar follows each direction's first surface (the site's own is its dark ink). */
export async function generateViewport({ params }: PageProps<"/[locale]/preview/[direction]">): Promise<Viewport> {
  const { direction } = await params;
  return { themeColor: direction === "b" ? "#0B1F26" : direction === "e" ? "#0A0D12" : "#F9F0E6" };
}

export default async function PreviewPage({ params }: PageProps<"/[locale]/preview/[direction]">) {
  const { locale, direction } = await params;
  if (locale !== "ar" || !(DIRECTIONS as readonly string[]).includes(direction)) {
    notFound();
  }
  setRequestLocale("ar");
  const d = await previewData("ar");
  const View = { a: DirectionA, b: DirectionB, c: DirectionC, d: DirectionD, e: DirectionE }[direction as Direction];

  return <View d={d} />;
}
