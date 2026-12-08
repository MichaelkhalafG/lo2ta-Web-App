import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { CardWords } from "@/components/listing/UnitCard";
import type { UnitCard } from "@/lib/listing";
import type { PreviewData } from "@/lib/preview";

/*
 * Pieces the three direction previews share (design round of 2026-12-06, A3). Each direction gives them its own
 * surface and accents through the classes in preview.css; the structure and the words are the same, so the three can
 * be compared on their look alone.
 */

/** A figure: Plex Mono, Latin digits, kept left to right inside Arabic. */
export function Num({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={`pv-num ${className}`}>
      {children}
    </span>
  );
}

export const egp = (value: number) => new Intl.NumberFormat("en-US").format(value);

export function Logo({ tone, alt, height = 52 }: { tone: "light" | "dark"; alt: string; height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the brand SVG as is, like the site header
    <img src={`/brand/lokta-logo-ar-${tone}.svg`} alt={alt} width={Math.round((height * 1056) / 664)} height={height} className="block" />
  );
}

/** Draft copy written for the previews (no approved wording exists yet): marked so it is reviewed before any use. */
export const DRAFT = "نص مقترح للمعاينة، يُراجع قبل النشر.";

/**
 * Us and the brokers' resale market. Our side uses approved words where they exist (the fees answer, "no
 * overprice", the review before publishing, the figures on every card); the brokers' side states no figure.
 */
export function compareRows(d: PreviewData): { label: string; broker: string; lokta: string }[] {
  return [
    { label: "ما تدفعه للمالك", broker: "ما يطلبه البائع، وقد يزيد عمّا دفعه (أوفر)", lokta: "بحد أقصى ما دفعه، وبلا أوفر" },
    { label: "العمولة", broker: "يحددها كل وسيط", lokta: d.fees },
    { label: "المستندات", broker: "تتحقق منها بنفسك", lokta: "قبل نشر أي وحدة نراجع العقد وجدول الأقساط وإيصالات السداد." },
    { label: "الأرقام المعروضة", broker: "تختلف من إعلان لآخر", lokta: d.opportunities.intro },
    { label: "التنازل لدى المطوّر", broker: "تتابعه أنت مع البائع", lokta: "نتابعه معكما خطوة بخطوة حتى يتم التنازل." },
  ];
}

const IDEAS = {
  a: { name: "الورقة والحبر", line: "الصفحة كأوراق الصفقة نفسها: ورق بلون كريم الشعار، وحبر أزرق للتوقيع والأفعال، وختم أخضر للتوثيق، والأرقام مكتوبة كما في العقد. بخلاف aqarexit لا تعتمد على شعارات وصور، بل تعرض المستند نفسه." },
  b: { name: "المدينة عند المساء", line: "المدن الجديدة عند الغروب: أقسام بلون الليل وشرائط بضوء النهار، والفيروزي للبائع والليلكي للمشتري، فيعرف كل طرف أرقامه من لونها. بخلاف aqarexit لكل طرف لون، بدل صفحة واحدة تخاطب الجميع." },
  c: { name: "جدول السداد", line: "كل وحدة جدول أقساط يُقرأ بالعين: ما دُفع بالنعناعي وما تبقّى فارغًا، خانةً خانة، والرمّاني للأفعال. بخلاف aqarexit الهوية رسم الأرقام نفسه، لا الصور ولا الشارات." },
  d: { name: "B مع التصميم الحالي", line: "أرضية كريمية للقراءة، وقسم واحد بلون الليل للمثال بالأرقام. الفيروزي للمالك والليلكي للمشتري، والذهبي للأرقام الحاسمة والزر الرئيسي. في الأعلى اللوحة المسطّرة الحالية ومبنى لقطه بمقياس السعر، وحوله أبراج المساء بنوافذها." },
  e: { name: "الأرقام أولًا، على الأرضية الداكنة", line: "أرضية الموقع الحالية الداكنة مع ألوان B: الفيروزي للمالك والليلكي للمشتري وشريط بلون الليل. العمولتان والمثال بالأرقام في أعلى الصفحة وبحجم كبير، وأبراج المساء في الخلفية ومبنى لقطه مضاء بالذهبي." },
} as const;

/** Which previews a strip links to: A and C keep their three links; from 2026-12-07 B and D link to each other, E to both. */
const STRIP_LINKS = { a: ["a", "b", "c"], b: ["b", "d"], c: ["a", "b", "c"], d: ["b", "d"], e: ["b", "d", "e"] } as const;

/** The strip above each preview: which direction this is, its idea, and links to the others. */
export function PreviewStrip({ direction }: { direction: "a" | "b" | "c" | "d" | "e" }) {
  const idea = IDEAS[direction];

  return (
    <div className="bg-[#14120E] px-gutter-mobile py-3 text-small text-[#F9F0E6] md:px-gutter">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="min-w-0 flex-1 basis-[28rem]">
          <strong className="font-medium">
            معاينة {direction.toUpperCase()}: {idea.name}.
          </strong>{" "}
          {idea.line}
        </p>
        <nav aria-label="اتجاهات المعاينة" className="flex gap-1">
          {STRIP_LINKS[direction].map((x) => (
            <Link prefetch={false}
              key={x}
              href={`/preview/${x}`}
              aria-current={x === direction ? "page" : undefined}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-3 underline-offset-4 hover:underline aria-[current=page]:bg-[#F9F0E6] aria-[current=page]:text-[#14120E]"
            >
              {x.toUpperCase()}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

/**
 * The sticky bar: the logo, the main links, sign in and the sell action; on phones the links fold into a menu
 * (details/summary, so it works before and without JavaScript).
 */
export function PreviewNav({
  d,
  surface,
  logo,
  className = "",
  sellClass = "pv-btn pv-btn-primary",
}: {
  d: PreviewData;
  surface: string;
  logo: "light" | "dark";
  className?: string;
  /** The sell action's look (D: the seller's teal, outlined). */
  sellClass?: string;
}) {
  const links = [
    { href: "/opportunities", label: d.nav.opportunities, current: true },
    { href: "/compounds", label: d.nav.compounds },
    { href: "/calculator", label: d.nav.calculator },
    { href: "/buyers", label: d.nav.buyers },
  ];

  return (
    <header className={`pv-nav ${surface} ${className}`}>
      <a href="#pv-content" className="pv-skip">
        {d.nav.skip}
      </a>
      <div className="flex min-h-[4.5rem] items-center gap-4 px-gutter-mobile md:px-gutter">
        <Link prefetch={false} href="/" className="shrink-0" aria-label={d.nav.home}>
          <Logo tone={logo} alt="" height={46} />
        </Link>
        <nav aria-label={d.nav.menu} className="hidden flex-1 items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link prefetch={false} key={l.href} href={l.href} data-active={l.current ? "" : undefined} className="pv-navlink data-active:font-medium data-active:underline data-active:underline-offset-8">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <Link prefetch={false} href="/login" className="pv-navlink hidden sm:inline-flex">
            {d.nav.login}
          </Link>
          <Link prefetch={false} href="/sell" className={sellClass}>
            {d.nav.sell}
          </Link>
          <details className="relative lg:hidden">
            <summary className="pv-btn pv-btn-line px-3.5" aria-label={d.nav.menu}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M3 6h14M3 10h14M3 14h14" />
              </svg>
            </summary>
            <div className={`absolute end-0 top-full mt-2 flex w-60 flex-col rounded-md p-2 shadow-ambient ${surface}`}>
              {links.map((l) => (
                <Link prefetch={false} key={l.href} href={l.href} className="pv-navlink">
                  {l.label}
                </Link>
              ))}
              <Link prefetch={false} href="/login" className="pv-navlink">
                {d.nav.login}
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

/** Section heading with an optional draft mark. */
export function Heading({ id, children, draft = false, className = "" }: { id?: string; children: ReactNode; draft?: boolean; className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <h2 id={id} className="text-h2-m font-light md:text-h2">
        {children}
      </h2>
      {draft ? <p className="pv-muted text-small">{DRAFT}</p> : null}
    </div>
  );
}

/** What a card shows publicly, read the way the live card reads it (UnitCard.tsx): nothing more. */
export function cardFacts(u: UnitCard, w: CardWords) {
  const meta = [u.main_type?.label, u.size_m2 ? `${u.size_m2} م²` : null, u.bedrooms ? `${u.bedrooms} ${w.bedrooms}` : null].filter(Boolean).join(" · ");

  return {
    href: u.slug ? `/units/${u.slug}` : "/opportunities",
    meta,
    place: u.place.join("، "),
    delivery: u.delivery.year ? `${w.delivery} ${u.delivery.month ? String(u.delivery.month).padStart(2, "0") + "." : ""}${u.delivery.year}` : null,
    contract: u.total_price,
    today: u.market_price_estimate,
    pay: u.paid_amount ?? 0,
    share: u.paid_percent ?? 0,
    remaining: u.remaining_amount ?? 0,
    ownerFrom: u.accepts_less && u.owner_from !== null ? u.owner_from : null,
    installments:
      u.installments.count && u.installments.amount ? `${u.installments.count} ${w.installments} ${u.installments.frequency?.label ?? ""}` : null,
    installmentAmount: u.installments.amount,
  };
}

/** The photo, or the plain plate when a unit has none yet. */
export function CardPhoto({ u, w, className }: { u: UnitCard; w: CardWords; className: string }) {
  return u.cover ? (
    // eslint-disable-next-line @next/next/no-img-element -- as the live card: core already serves sized WebP
    <img src={u.cover.src} alt="" width={u.cover.width} height={u.cover.height} loading="lazy" decoding="async" className={`object-cover ${className}`} />
  ) : (
    <div className={`grid place-items-center text-small ${className}`}>{w.photosReview}</div>
  );
}
