import { Link } from "@/i18n/navigation";
import { EXAMPLE, type PreviewData } from "@/lib/preview";
import { CardPhoto, cardFacts, compareRows, DRAFT, egp, Heading, Num, PreviewNav, PreviewStrip } from "./Shared";

/*
 * Direction C, the schedule (design round of 2026-12-06): every unit read as its installment schedule, cell by cell.
 * Cream and banknote green carry the page; mint fills what is paid, empty cells are what is left, pomegranate marks
 * the actions, and gold stays on the figures that decide. The memorable element: the schedule grid in the hero, where
 * the buyer can see what they pay the owner and what they carry on paying the developer.
 */

const CELLS = 32;

/** The example's schedule: 32 quarterly cells, the paid share filled (EXAMPLE: a quarter of the price). */
function Schedule({ paidShare }: { paidShare: number }) {
  const paid = Math.round(paidShare * CELLS);

  return (
    <div aria-hidden="true" className="pc-cells grid-cols-8">
      {Array.from({ length: CELLS }).map((_, i) => (
        <span key={i} className={`pc-cell ${i < paid ? "is-paid" : ""}`} />
      ))}
    </div>
  );
}

/** One way out as a row of cells: kept (mint), lost (hatched pomegranate), on a scale of what was paid. */
function CellRow({ kept, lost, of }: { kept: number; lost: number; of: number }) {
  const n = 20;
  const k = Math.round((kept / of) * n);
  const l = Math.min(n - k, Math.round((lost / of) * n));

  return (
    <div aria-hidden="true" className="pc-cells grid-cols-[repeat(20,minmax(0,1fr))]">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={`pc-cell ${i < k ? "is-paid" : i < k + l ? "is-cut" : ""}`} />
      ))}
    </div>
  );
}

export function DirectionC({ d }: { d: PreviewData }) {
  const { seller, buyer, result: r } = d;
  const rows = compareRows(d);
  const share = EXAMPLE.paid_amount / EXAMPLE.total_price;

  return (
    <div data-preview="c">
      <PreviewStrip direction="c" />
      <PreviewNav d={d} surface="pv-light" logo="light" className="pc-navbar" />
      <div id="pv-content" tabIndex={-1} className="outline-none">
        {/* Hero: the headline and, beside it, the example's schedule with its two brackets. */}
        <section aria-labelledby="pc-hero" className="pv-light px-gutter-mobile pt-10 pb-14 md:px-gutter md:pt-16 md:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-6">
              <h1 id="pc-hero" className="pc-display">
                {d.hero.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="pv-muted max-w-[36rem] text-lead">{d.hero.lead}</p>
              <div className="flex flex-wrap gap-3">
                <Link prefetch={false} href="/opportunities" className="pv-btn pv-btn-primary">
                  {d.hero.primary}
                </Link>
                <Link prefetch={false} href="/sell" className="pv-btn pv-btn-line">
                  {d.nav.sell}
                </Link>
              </div>
            </div>
            <figure className="pc-tile flex flex-col gap-5 p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <span>{d.hero.contract}</span>
                <Num className="pv-gold text-[2.25rem] leading-none md:text-[2.75rem]">{egp(EXAMPLE.total_price)}</Num>
              </div>
              <Schedule paidShare={share} />
              <dl className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <dt className="flex items-center gap-2 text-small">
                    <span aria-hidden="true" className="pc-cell is-paid inline-block size-3" />
                    {d.words.payOwner}
                  </dt>
                  <dd>
                    <Num className="text-[1.25rem]">{egp(EXAMPLE.paid_amount)}</Num>
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="flex items-center gap-2 text-small">
                    <span aria-hidden="true" className="pc-cell inline-block size-3" />
                    {d.words.remaining}
                  </dt>
                  <dd>
                    <Num className="text-[1.25rem]">{egp(d.remaining)}</Num>
                  </dd>
                </div>
              </dl>
              <figcaption className="pv-muted text-small">{d.hero.exampleNote}</figcaption>
            </figure>
          </div>
        </section>

        {/* Us and the brokers' resale market, on banknote green: one row a line, our column in the light. */}
        <section aria-labelledby="pc-compare" className="pv-dark px-gutter-mobile py-14 md:px-gutter md:py-20">
          <Heading id="pc-compare" draft className="mb-8">
            لقطه وسوق الوسطاء
          </Heading>
          <ul className="flex flex-col gap-2">
            <li aria-hidden="true" className="hidden gap-2 text-small md:grid md:grid-cols-[13rem_1fr_1fr]">
              <span />
              <span className="pv-muted px-4">سوق الوسطاء</span>
              <span className="pv-act px-4 font-medium">لقطه</span>
            </li>
            {rows.map((row) => (
              <li key={row.label} className="grid gap-2 md:grid-cols-[13rem_1fr_1fr]">
                <h3 className="font-medium md:py-4">{row.label}</h3>
                <p className="pv-dark2 pv-muted rounded-[var(--radius-pv)] p-4">
                  <span className="block text-small md:sr-only">سوق الوسطاء</span>
                  {row.broker}
                </p>
                <p className="pv-light rounded-[var(--radius-pv)] p-4">
                  <span className="pv-act block text-small font-medium md:sr-only">لقطه</span>
                  {row.lokta}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* The worked example: each way out as cells of what was paid, kept in mint, lost hatched. */}
        <section aria-labelledby="pc-example" className="pv-light px-gutter-mobile py-14 md:px-gutter md:py-20">
          <div className="mb-8 flex flex-col gap-2">
            <h2 id="pc-example" className="text-h2-m font-light md:text-h2">
              مثال بالأرقام: عقد بـ <Num>{egp(EXAMPLE.total_price)}</Num>، دُفع منه <Num>{egp(EXAMPLE.paid_amount)}</Num> على {EXAMPLE.years_paid} سنوات
            </h2>
            <p className="pv-muted text-small">
              {d.hero.exampleNote} {DRAFT}
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="pc-tile flex flex-col gap-4 p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-h3">{r.cancelTitle}</h3>
                <Num className="text-[1.5rem]">{egp(seller.cancel.refund_min)}</Num>
              </div>
              <CellRow kept={seller.cancel.refund_min} lost={seller.cancel.penalty_min} of={EXAMPLE.paid_amount} />
              <dl className="flex flex-col gap-1 text-small">
                <div className="flex justify-between gap-4">
                  <dt>{r.paid}</dt>
                  <dd>
                    <Num>{egp(EXAMPLE.paid_amount)}</Num>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>
                    {r.deduction} <span className="pv-muted">({r.basisTotal})</span>
                  </dt>
                  <dd>
                    <Num className="pv-act">− {egp(seller.cancel.penalty_min)}</Num>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>
                    {r.refund} <span className="pv-muted">({r.refundLump})</span>
                  </dt>
                  <dd>
                    <Num>{egp(seller.cancel.refund_min)}</Num>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="pc-tile flex flex-col gap-4 p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-h3">{r.sellTitle}</h3>
                <Num className="pv-gold text-[1.5rem]">{egp(seller.transfer.net)}</Num>
              </div>
              <CellRow kept={seller.transfer.net} lost={seller.transfer.transfer_fee} of={EXAMPLE.paid_amount} />
              <dl className="flex flex-col gap-1 text-small">
                <div className="flex justify-between gap-4">
                  <dt>{r.receive}</dt>
                  <dd>
                    <Num>{egp(seller.transfer.receive)}</Num>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>
                    {r.transferFee} <span className="pv-muted">({r.transferFeeNote})</span>
                  </dt>
                  <dd>
                    <Num className="pv-act">− {egp(seller.transfer.transfer_fee)}</Num>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>{r.loktaFee}</dt>
                  <dd>
                    <Num>{egp(seller.transfer.lokta_fee)}</Num>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="pv-dark flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-pv)] p-6">
              <span className="text-lead">{r.difference}</span>
              <Num className="pv-gold text-[2.5rem] leading-none">{egp(seller.advantage_min)}</Num>
            </div>
            <div className="pc-tile flex flex-col gap-2 p-6 text-small">
              <p className="text-body font-medium">والمشتري؟</p>
              <p>
                {d.words.payOwner} <Num>{egp(EXAMPLE.paid_amount)}</Num>، و{d.buyerFeeLabel} <Num>{egp(buyer.fee)}</Num>، ثم يكمل {d.words.remaining}{" "}
                <Num>{egp(d.remaining)}</Num> على جدول الأقساط نفسه.
              </p>
            </div>
          </div>
          <dl className="mt-8 grid gap-x-8 gap-y-3 text-small md:grid-cols-2 lg:grid-cols-3">
            {d.rules.map((rule) => (
              <div key={rule.label} className="pv-rule flex flex-col border-t pt-3">
                <dt className="pv-muted">{rule.label}</dt>
                <dd>{rule.value}</dd>
              </div>
            ))}
            <div className="pv-rule flex flex-col border-t pt-3 lg:col-span-2">
              <dt className="pv-muted">عمولة لقطه</dt>
              <dd>{d.fees}</dd>
            </div>
          </dl>
        </section>

        {/* The opportunities header and three real cards, each with its paid share as a strip of cells. */}
        <section aria-labelledby="pc-opps" className="pv-light px-gutter-mobile pb-14 md:px-gutter md:pb-20">
          <header className="pv-dark mb-8 flex flex-col gap-4 rounded-[var(--radius-pv)] p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h2 id="pc-opps" className="pc-display text-[clamp(2rem,1.4rem+2.4vw,3rem)]">
                {d.opportunities.title}
              </h2>
              <p className="pv-acc3 font-medium">{d.opportunities.count}</p>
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
              const filled = Math.round((f.share / 100) * 20);
              return (
                <li key={u.code} className="pc-card flex flex-col">
                  <div className="relative">
                    <CardPhoto u={u} w={d.words} className="aspect-[4/3] w-full bg-[var(--pv-line)]" />
                    {u.is_verified ? <span className="absolute start-3 top-3 rounded-[4px] bg-[var(--pv-cream)] px-2 py-0.5 text-small font-medium text-[var(--pv-acc3)]">{d.words.verified}</span> : null}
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
                      <span className="text-small">{d.words.contractPrice}</span>
                      <Num className="pv-gold text-[1.75rem]">{f.contract === null ? "—" : egp(f.contract)}</Num>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div aria-hidden="true" className="pc-strip">
                        {Array.from({ length: 20 }).map((_, i) => (
                          <span key={i} className={i < filled ? "is-paid" : ""} />
                        ))}
                      </div>
                      <div className="flex justify-between gap-3 text-small">
                        <span>
                          {d.words.payOwner} <Num>{egp(f.pay)}</Num> <span className="pv-muted">({f.share}%)</span>
                        </span>
                        <span className="pv-muted">
                          {d.words.remaining} <Num>{egp(f.remaining)}</Num>
                        </span>
                      </div>
                    </div>
                    {f.installments && f.installmentAmount ? (
                      <p className="pv-muted text-small">
                        {f.installments} × <Num>{egp(f.installmentAmount)}</Num>
                      </p>
                    ) : null}
                    <Link prefetch={false} href={f.href} className="pv-btn pv-btn-line mt-auto self-start">
                      {d.words.open}
                      <span className="sr-only">: {u.title}</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
