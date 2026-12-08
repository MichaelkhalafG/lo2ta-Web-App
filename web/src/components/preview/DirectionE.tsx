import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";
import { EXAMPLE, type PreviewData } from "@/lib/preview";
import { CardPhoto, cardFacts, DRAFT, egp, Num, PreviewNav, PreviewStrip } from "./Shared";

/*
 * Direction E (Stage B round 2, 2026-12-07): the merge of B with the live design on the live dark base
 * (#0A0D12; Michael: Q42 dark), with the numbers first. The hero's centrepiece is Lokta's two fees, 0% for the owner
 * who sells (teal) and 1% for the buyer (lilac), drawn large over B's dusk skyline, where the Lokta tower is the one
 * lit in gold. Straight after it, on a night-teal band the skyline stands on, the seller's reason to sell through
 * Lokta as three large figures from the calculator's engine (600,000 / 1,450,000 / +850,000), each over its bar of
 * what was paid (B). Then Lokta against the regular resale market (brokers and classified ads), in words on the
 * market's side and Lokta's own figures on ours (round 3: no competitor is named, no competitor figure is shown);
 * the cards, each with the owner's paid share as a bar (the original card's line, round 3); and the live paper
 * seller band. No rate or amount is written here: each comes from the engine with the live settings.
 */

const SELLER = "للمالك";
const BUYER = "للمشترين";
/** The comparison's draft mark: new copy, read by the partner lawyer before anything is published. */
const LEGAL_DRAFT = "نص مقترح للمعاينة، تراجعه الشريكة المحامية قبل النشر.";

/**
 * B's skyline at dusk, the full width of the hero, standing on the night band below it. Every tower has its window
 * grid; the Lokta tower (at the reading end, the tallest, with the live building's roof box) is the one lit in gold.
 * Decorative: the figures are text.
 */
function Skyline() {
  const towers = [
    { x: 0, w: 92, h: 96 },
    { x: 104, w: 70, h: 150 },
    { x: 186, w: 0, h: 0, lokta: true },
    { x: 348, w: 84, h: 118 },
    { x: 444, w: 110, h: 168 },
    { x: 566, w: 72, h: 92 },
    { x: 650, w: 96, h: 140 },
    { x: 758, w: 120, h: 186 },
    { x: 890, w: 76, h: 110 },
    { x: 978, w: 98, h: 156 },
    { x: 1088, w: 112, h: 104 },
  ];
  const base = 236;
  const L = { x: 186, w: 150, h: 222 };

  return (
    <svg aria-hidden="true" viewBox="0 0 1200 240" preserveAspectRatio="xMinYMax slice" className="pe-skyline block h-[8.5rem] w-full md:h-auto">
      {towers.map((t, i) => {
        if (t.lokta) return null;
        const cols = Math.floor((t.w - 14) / 18);
        const rows = Math.floor((t.h - 18) / 22);
        return (
          <g key={t.x}>
            <rect x={t.x} y={base - t.h} width={t.w} height={t.h} rx="2" className={i % 2 ? "pe-tower" : "pe-tower2"} />
            {Array.from({ length: rows }).flatMap((_, r) =>
              Array.from({ length: cols }).map((__, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={t.x + 10 + c * 18}
                  y={base - t.h + 12 + r * 22}
                  width="8"
                  height="11"
                  rx="1"
                  className={(r * 7 + c * 3 + i) % 6 === 0 ? "pe-win-lit" : "pe-win"}
                />
              )),
            )}
          </g>
        );
      })}
      {/* The Lokta tower: the live building's roof box, every window lit gold. */}
      <rect x={L.x + L.w - 52} y={base - L.h - 22} width="34" height="22" fill="none" className="pe-lokta-edge" />
      <rect x={L.x} y={base - L.h} width={L.w} height={L.h} rx="2" className="pe-lokta" />
      <rect x={L.x + 0.6} y={base - L.h + 0.6} width={L.w - 1.2} height={L.h - 1.2} rx="2" fill="none" className="pe-lokta-edge" />
      {Array.from({ length: 8 }).flatMap((_, r) =>
        Array.from({ length: 5 }).map((__, c) => (
          <rect key={`l-${r}-${c}`} x={L.x + 15 + c * 26} y={base - L.h + 16 + r * 25.5} width="16" height="15" rx="1" className="pe-lokta-win" />
        )),
      )}
      <path d={`M0 ${base + 0.5}H1200`} className="pe-ground" />
    </svg>
  );
}

/** One of Lokta's two fees, as large as the hero allows: the side's colour, its label above. */
function Fee({ label, value, tone }: { label: string; value: string; tone: "seller" | "buyer" }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className={`pb-tag ${tone === "seller" ? "pb-seller" : "pb-buyer"} text-small`}>{label}</dt>
      <dd dir="ltr" className={`pe-fig pe-fee ${tone === "seller" ? "pb-seller" : "pb-buyer"} text-end`}>
        {value}
      </dd>
    </div>
  );
}

/** A seller's way out: the label, a large figure, the bar of what was paid (B), and the engine's note. */
function Outcome({ label, amount, value, tone, bar, note, big = false }: { label: string; amount: string; value: number; tone: string; bar: string; note?: string; big?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="pv-muted min-h-[3.4em] text-body">{label}</p>
      <p dir="ltr" className={`pe-fig ${big ? "pe-fig-xl" : "pe-fig-lg"} ${tone} text-end`}>
        {amount}
      </p>
      <div className="pb-track" aria-hidden="true">
        <div className={`pb-bar ${bar}`} style={{ width: `${Math.max(2, Math.min(100, Math.round((value / EXAMPLE.paid_amount) * 100)))}%` }} />
      </div>
      {note ? <p className="pv-muted text-small">{note}</p> : null}
    </div>
  );
}

/**
 * The owner's paid share inside a card (round 3): the original card's paid-against-remaining line (Phase 5), drawn as a
 * bar for the dark base. The share is written as text above it ("paid 30% of the contract price"), so the colour is
 * never the only carrier; the bar itself is decorative.
 */
function PaidBar({ share, paid, total }: { share: number; paid: number; total: number | null }) {
  const at = Math.min(100, Math.max(0, Math.round(share)));

  return (
    <div className="flex flex-col gap-2">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-small">
        <span>
          دفع المالك <Num className="pb-seller font-medium">{at}%</Num> من سعر التعاقد
        </span>
        {total !== null ? (
          <span className="pv-muted">
            <Num>{egp(paid)}</Num> من <Num>{egp(total)}</Num>
          </span>
        ) : null}
      </p>
      <div className="pe-paidtrack" aria-hidden="true">
        <div className="pe-paidbar" style={{ width: `${at}%` }} />
      </div>
    </div>
  );
}

/** One side of a comparison row: the market's words, or Lokta's words and figures. */
type Side = { text: string; figures?: { value: string; tone: string; label: string }[] };

function LoktaCell({ side }: { side: Side }) {
  return (
    <div className="flex flex-col gap-3">
      {side.figures ? (
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          {side.figures.map((f) => (
            <span key={f.label} className="flex flex-col gap-1.5">
              <span dir="ltr" className={`pe-fig pe-fig-cmp ${f.tone} text-end`}>
                {f.value}
              </span>
              <span className="pv-muted text-small">{f.label}</span>
            </span>
          ))}
        </div>
      ) : null}
      <span>{side.text}</span>
    </div>
  );
}

export function DirectionE({ d }: { d: PreviewData }) {
  const { seller, buyer, result: r } = d;
  const buyerNow = EXAMPLE.paid_amount + buyer.fee;
  // Lokta against the regular resale market (round 3). The market's side is words only: no broker rate or amount is
  // stated. Lokta's figures come from the engine and the business values.
  const rows: { label: string; market: string; lokta: Side }[] = [
    {
      label: "السعر",
      market: "السمسار يرفع السعر، وكثيرًا ما يُطلب من المشتري أوفر فوق ما دفعه المالك.",
      lokta: { text: "تدفع للمالك ما دفعه فعلًا، لا أكثر، ونطابق المبلغ على إيصالات السداد." },
    },
    {
      label: "الأرقام",
      market: "كلام البائع والسمسار، ولا شيء يثبت ما دُفع وما تبقّى.",
      lokta: { text: "نراجع العقد والمدفوع والمتبقي على مستندات العقد والسداد الرسمية." },
    },
    {
      label: "الإجراءات",
      market: "السمسار يعرّفك على البائع، ثم ينتهي دوره.",
      lokta: { text: "نتابع معك كل خطوة في التنازل، حتى التوقيع والسداد." },
    },
    {
      label: "العمولة",
      market: "عمولة للسمسار من الطرفين، وقد تتكرر مع كل وسيط في الطريق.",
      lokta: {
        figures: [
          { value: d.rates.seller, tone: "pb-seller", label: "على البائع" },
          { value: d.rates.buyer, tone: "pb-buyer", label: "على المشتري" },
        ],
        text: "ولا تُدفع إلا عند إتمام التنازل.",
      },
    },
    {
      label: "ما يبقى للبائع",
      market: "ما يتبقّى بعد السعر الذي يتفق عليه السمسار، وبعد عمولته.",
      lokta: {
        figures: [{ value: egp(seller.transfer.net), tone: "pv-gold", label: `في المثال أعلاه، من ${egp(EXAMPLE.paid_amount)} دفعها` }],
        text: `بعد رسوم التنازل للمطوّر (${egp(seller.transfer.transfer_fee)})، وبلا عمولة من لقطه.`,
      },
    },
  ];
  const MARKET = "سوق إعادة البيع المعتاد";

  return (
    <div data-preview="e" className="pv-dark">
      <PreviewStrip direction="e" />
      <PreviewNav d={d} surface="pv-dark" logo="dark" className="pe-navbar" sellClass="pv-btn pe-btn-seller" />
      <div id="pv-content" tabIndex={-1} className="outline-none">
        {/* Hero: the headline and the actions at the reading start, Lokta's two fees large at the reading end, B's
            skyline across the foot with the Lokta tower lit gold. */}
        <section aria-labelledby="pe-hero" className="pe-sky">
          <div className="grid gap-x-14 gap-y-8 px-gutter-mobile pt-10 md:px-gutter md:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
            <h1 id="pe-hero" className="flex flex-col lg:col-start-1 lg:row-start-1">
              <span className="text-hero-m md:text-hero md:leading-[1.3]">
                {d.hero.title[0]} {d.hero.title[1]}
              </span>
              <span className="pv-muted text-hero-light-m md:text-hero-light md:leading-[1.3]">{d.hero.title[2]}</span>
            </h1>
            <div className="flex flex-col gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
              <dl className="grid grid-cols-2 gap-x-6 md:gap-x-12">
                <Fee label="عمولة البائع" value={d.rates.seller} tone="seller" />
                <Fee label="عمولة المشتري" value={d.rates.buyer} tone="buyer" />
              </dl>
              <p className="pv-muted max-w-[30rem] text-body">{d.fees}</p>
            </div>
            <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-2">
              <p className="pv-muted max-w-[34rem] text-lead">{d.hero.lead}</p>
              <div className="flex flex-col items-stretch gap-x-8 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link prefetch={false} href="/opportunities" className="pv-btn pe-btn-gold min-h-13 gap-[1.125rem]">
                  {d.hero.primary}
                  <Arrow />
                </Link>
                <Link prefetch={false} href="/sell" className="pe-link pb-seller self-start">
                  {d.hero.secondary}
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-10 md:mt-6">
            <Skyline />
          </div>
        </section>

        {/* The reason to sell through Lokta, as large figures from the engine, on the night band the skyline
            stands on; the buyer's side below it, in lilac. */}
        <section aria-labelledby="pe-why" className="pe-night px-gutter-mobile py-14 md:px-gutter md:py-20">
          <div className="mb-10 flex flex-col gap-2">
            <h2 id="pe-why" className="text-h2-m font-light md:text-h2">
              مثال بالأرقام: عقد بـ <Num>{egp(EXAMPLE.total_price)}</Num>، دُفع منه <Num>{egp(EXAMPLE.paid_amount)}</Num> على {EXAMPLE.years_paid} سنوات
            </h2>
            <p className="pv-muted text-small">
              {d.hero.exampleNote} {DRAFT}
            </p>
          </div>
          <p className="pb-tag pb-seller mb-6">{SELLER}</p>
          <div className="grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
            <Outcome
              label={`${r.cancelTitle}: ${r.refund}`}
              amount={egp(seller.cancel.refund_min)}
              value={seller.cancel.refund_min}
              tone="pe-plain"
              bar="pe-bar-cancel"
              note={`${r.deduction} ${egp(seller.cancel.penalty_min)} (${r.basisTotal})، ${r.refundLump}.`}
            />
            <Outcome
              label={`${r.sellTitle}: ${r.net}`}
              amount={egp(seller.transfer.net)}
              value={seller.transfer.net}
              tone="pb-seller"
              bar="pb-seller"
              note={`${r.transferFee} ${egp(seller.transfer.transfer_fee)} (${r.transferFeeNote})، ${r.loktaFee} ${egp(seller.transfer.lokta_fee)}.`}
            />
            <Outcome
              label={r.difference}
              amount={`+${egp(seller.advantage_min)}`}
              value={seller.advantage_min}
              tone="pv-gold"
              bar="pe-bar-gold"
              note={`${r.paid}: ${egp(EXAMPLE.paid_amount)}. كل شريط يقيس من هذا المبلغ.`}
              big
            />
          </div>

          <div className="pv-rule mt-14 flex flex-col gap-6 border-t pt-8">
            <p className="pb-tag pb-buyer">{BUYER}</p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
              {[
                { label: d.words.payOwner, value: egp(EXAMPLE.paid_amount), cls: "" },
                { label: d.buyerFeeLabel, value: egp(buyer.fee), cls: "pb-buyer" },
                { label: "تدفع الآن", value: egp(buyerNow), cls: "pv-gold" },
                { label: d.words.remaining, value: egp(d.remaining), cls: "" },
              ].map((x) => (
                <div key={x.label} className="flex flex-col gap-1">
                  <dt className="pv-muted text-small">{x.label}</dt>
                  <dd dir="ltr" className={`pe-fig pe-fig-md text-end ${x.cls}`}>
                    {x.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="pv-muted text-small">على جدول الأقساط نفسه، بدلًا من المالك.</p>
            <dl className="grid gap-3 text-small sm:grid-cols-2 lg:grid-cols-4">
              {d.rules.map((rule) => (
                <div key={rule.label} className="pe-panel flex flex-col gap-1 p-4">
                  <dt className="pv-muted">{rule.label}</dt>
                  <dd>{rule.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Lokta against the regular resale market (brokers and classified ads): a two-column table on wide screens,
            one card per row on phones. The market's side is words only; Lokta's figures are as large as the band's. */}
        <section aria-labelledby="pe-compare" className="px-gutter-mobile py-14 md:px-gutter md:py-20">
          <div className="mb-8 flex flex-col gap-1.5">
            <h2 id="pe-compare" className="text-h2-m font-light md:text-h2">
              لقطه وسوق إعادة البيع المعتاد
            </h2>
            <p className="pv-muted max-w-[44rem] text-body">السماسرة وإعلانات المبوّبة من جهة، وما نفعله نحن من جهة أخرى.</p>
            <p className="pv-muted text-small">{LEGAL_DRAFT}</p>
          </div>
          <table className="pe-table hidden md:table">
            <thead>
              <tr>
                <th scope="col" className="pv-muted text-small font-normal">
                  <span className="sr-only">البند</span>
                </th>
                <th scope="col" className="pv-muted text-h3 font-normal">
                  {MARKET}
                </th>
                <th scope="col" className="pe-lokta-col text-h3 font-medium">
                  لقطه
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="pv-muted text-body font-normal">
                    {row.label}
                  </th>
                  <td className="pv-muted">{row.market}</td>
                  <td className="pe-lokta-col">
                    <LoktaCell side={row.lokta} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((row) => (
              <li key={row.label} className="pe-row flex flex-col gap-4 p-5">
                <p className="text-h3">{row.label}</p>
                <dl className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <dt className="pv-muted text-small">{MARKET}</dt>
                    <dd className="pv-muted">{row.market}</dd>
                  </div>
                  <div className="pe-row-lokta flex flex-col gap-2 pt-4">
                    <dt className="text-small font-medium">لقطه</dt>
                    <dd>
                      <LoktaCell side={row.lokta} />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>

        {/* The opportunities header and three real cards, on the live card surface; the buyer's side in lilac. */}
        <section aria-labelledby="pe-opps" className="pe-surface px-gutter-mobile py-14 md:px-gutter md:py-20">
          <header className="mb-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
              <h2 id="pe-opps" className="text-section-m md:text-section">
                {d.opportunities.title}
              </h2>
              <p className="pb-tag pb-buyer">{d.opportunities.count}</p>
            </div>
            <p className="pv-muted max-w-[40rem]">{d.opportunities.intro}</p>
            <div className="flex flex-wrap gap-2">
              {d.opportunities.types.map((type, i) => (
                <Link prefetch={false} key={type.code} href={`/opportunities?type=${type.code}`} data-active={i === 0 ? "" : undefined} className="pv-chip">
                  {type.label}
                </Link>
              ))}
            </div>
          </header>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {d.units.map((u) => {
              const f = cardFacts(u, d.words);
              return (
                <li key={u.code} className="pe-card flex flex-col">
                  <div className="relative p-2 pb-0">
                    <CardPhoto u={u} w={d.words} className="pe-photo aspect-[4/3] w-full" />
                    {u.is_verified ? <span className="pe-verified absolute start-5 top-5">{d.words.verified}</span> : null}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex flex-col gap-1">
                      <p className="pv-muted text-small">
                        <Num>{u.code}</Num> · {f.meta}
                      </p>
                      <h3 className="text-h3">{u.title}</h3>
                      <p className="pv-muted text-small">{f.place}</p>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="pv-muted text-small">{d.words.contractPrice}</span>
                      <Num className="pv-gold text-price-card-m md:text-price-card">{f.contract === null ? "—" : egp(f.contract)}</Num>
                    </div>
                    <PaidBar share={f.share} paid={f.pay} total={f.contract} />
                    <div className="pv-rule grid grid-cols-2 gap-3 border-t pt-3">
                      <div className="flex flex-col">
                        <span className="pb-buyer text-small font-medium">{d.words.payOwner}</span>
                        <Num>{egp(f.pay)}</Num>
                      </div>
                      <div className="flex flex-col">
                        <span className="pv-muted text-small">{d.words.remaining}</span>
                        <Num>{egp(f.remaining)}</Num>
                      </div>
                    </div>
                    {f.installments && f.installmentAmount ? (
                      <p className="pv-muted text-small">
                        {f.installments} × <Num>{egp(f.installmentAmount)}</Num>
                      </p>
                    ) : null}
                    <Link prefetch={false} href={f.href} className="pb-buyer mt-auto inline-flex min-h-11 items-center gap-2.5 font-medium hover:underline">
                      {d.words.open}
                      <span className="sr-only">: {u.title}</span>
                      <Arrow />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* The live home's seller band on its paper (the page's one light band), approved texts as they are; the
            owner's side in the paper's teal. */}
        <section aria-labelledby="pe-seller" className="pe-paper grid gap-8 px-gutter-mobile py-section-m lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center lg:gap-12 lg:px-gutter">
          <div className="flex flex-col gap-4">
            <span className="pb-tag pb-seller">{d.sellerBand.kicker}</span>
            <h2 id="pe-seller" className="text-section-m md:text-section">
              {d.sellerBand.title}
            </h2>
            <p className="pv-muted text-body">{d.sellerBand.body}</p>
            <div className="mt-2 flex flex-col items-start gap-2">
              <Link prefetch={false} href="/sell" className="pv-btn pe-btn-seller-fill gap-[1.125rem]">
                {d.sellerBand.cta}
                <Arrow />
              </Link>
              <span className="pv-muted text-small">{d.sellerBand.note}</span>
            </div>
          </div>
          <ol className="grid gap-x-8 sm:grid-cols-2">
            {d.sellerBand.steps.map((step, i) => (
              <li key={step.title} className="pv-rule grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-t py-4">
                <Num className="pb-seller text-annotation">{String(i + 1).padStart(2, "0")}</Num>
                <span className="text-[1.0625rem] font-medium">{step.title}</span>
                <span className="pv-muted col-start-2 text-small">{step.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
