import type { Metadata } from "next";
import { pageLocale } from "@/lib/page";
import { TextPage, textPageMetadata, type FaqTopic } from "@/components/TextPage";

export const revalidate = 300;

const PATH = "/faq";

/**
 * The FAQ in the board's four topics (Michael 2026-11-30, PLAN Q35), in the board's order: A fees, B the transfer,
 * C documents, D the exit report. The numbers are the site-text pairs (faq.q1 / faq.a1 ...).
 */
const TOPICS: { letter: string; key: string; pairs: number[] }[] = [
  { letter: "A", key: "fees", pairs: [1, 2, 5] },
  { letter: "B", key: "transfer", pairs: [6, 7, 8] },
  { letter: "C", key: "documents", pairs: [3, 4] },
  { letter: "D", key: "exit", pairs: [9, 10] },
];

const faq: FaqTopic[] = TOPICS.map(({ letter, key, pairs }) => ({
  id: `faq-${letter.toLowerCase()}`,
  letter,
  title: `faq.topic_${key}`,
  pairs: pairs.map((n): [string, string] => [`faq.q${n}`, `faq.a${n}`]),
}));

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const locale = await pageLocale(params);
  return textPageMetadata("faq", PATH, locale);
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const locale = await pageLocale(params);

  return <TextPage path={PATH} group="faq" locale={locale} label="LK-A3" sections={[{ faq }]} />;
}
