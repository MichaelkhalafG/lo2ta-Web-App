import { Link } from "@/i18n/navigation";
import { EXAMPLE, type PreviewData } from "@/lib/preview";
import { CardPhoto, cardFacts, compareRows, DRAFT, egp, Heading, Num, PreviewNav, PreviewStrip } from "./Shared";

/*
 * Direction A, paper and ink (design round of 2026-12-06): the page reads like the deal's own papers. Cream paper is
 * the main surface, a navy-ink night carries the comparison, signature blue marks every action, stamp green marks
 * what is verified, and gold is kept for the figures that decide (the contract price, what is left for the seller,
 * the difference). The one memorable element: the ruled contract sheet in the hero, where the figures sit on the
 * lines of the paper.
 */

function Line({ label, value, strong = false, gold = false, note }: { label: string; value: string; strong?: boolean; gold?: boolean; note?: string }) {
  return (
    <div className="flex items-start gap-2">
      <dt className={`flex min-w-0 flex-1 flex-col ${strong ? "font-medium" : ""}`}>
        <span className="flex items-end gap-2">
          <span>{label}</span>
          <span aria-hidden="true" className="pa-leader" />
        </span>
        {note ? <span className="pv-muted text-small font-normal">{note}</span> : null}
      </dt>
      <dd>
        <Num className={`${gold ? "pv-gold text-[1.375rem]" : ""} ${strong ? "font-medium" : ""}`}>{value}</Num>
      </dd>
    </div>
  );
}

export function DirectionA({ d }: { d: PreviewData }) {
  const { seller, buyer, result: r } = d;
  const rows = compareRows(d);

  return (
    <div data-preview="a">
      <PreviewStrip direction="a" />
      <PreviewNav d={d} surface="pv-light border-b pv-rule" logo="light" />
      <div id="pv-content" tabIndex={-1} className="outline-none">
        {/* Hero: the headline on the paper, the contract sheet beside it. */}
        <section aria-labelledby="pa-hero" className="pv-light px-gutter-mobile pt-10 pb-14 md:px-gutter md:pt-16 md:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
            <div className="flex flex-col gap-6">
              <h1 id="pa-hero" className="pa-display">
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
            <figure className="pa-sheet relative px-6 pt-4 pb-8 md:px-9">
              <figcaption className="pv-muted text-small leading-[2.5rem]">{d.hero.exampleNote}</figcaption>
              <dl className="flex flex-col leading-[2.5rem]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt>{d.hero.contract}</dt>
                  <dd>
                    <Num className="pv-gold text-[2.25rem] leading-[2.5rem] md:text-[2.75rem]">{egp(EXAMPLE.total_price)}</Num>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt>{d.words.payOwner}</dt>
                  <dd>
                    <Num className="text-[1.25rem]">{egp(EXAMPLE.paid_amount)}</Num>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt>{d.words.remaining}</dt>
                  <dd>
                    <Num className="text-[1.25rem]">{egp(d.remaining)}</Num>
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex items-end justify-between gap-6">
                <div aria-hidden="true" className="pa-signature mb-3 h-8 flex-1">
                  <svg viewBox="0 0 160 32" className="h-8 w-40 text-[var(--pv-act)]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M4 24c10-14 18-18 22-10s-6 14 2 10 14-18 20-12-4 14 6 10 12-10 18-8 6 8 14 4 18-8 26-6" />
                  </svg>
                </div>
                <span className="pa-stamp text-small">{d.words.verified}</span>
              </div>
            </figure>
          </div>
        </section>

        {/* Us and the brokers' resale market, on the ink-blue night. */}
        <section aria-labelledby="pa-compare" className="pv-dark px-gutter-mobile py-14 md:px-gutter md:py-20">
          <Heading id="pa-compare" draft className="mb-8">
            لقطه وسوق الوسطاء
          </Heading>
          <div aria-hidden="true" className="pv-rule hidden border-b pb-3 text-small md:grid md:grid-cols-[13rem_1fr_1fr] md:gap-8">
            <span />
            <span className="pv-muted">سوق الوسطاء</span>
            <span className="pv-act font-medium">لقطه</span>
          </div>
          <ul className="flex flex-col">
            {rows.map((row) => (
              <li key={row.label} className="pv-rule grid gap-2 border-b py-5 md:grid-cols-[13rem_1fr_1fr] md:gap-8">
                <h3 className="font-medium">{row.label}</h3>
                <p className="pv-muted">
                  <span className="block text-small md:sr-only">سوق الوسطاء</span>
                  {row.broker}
                </p>
                <p>
                  <span className="pv-act block text-small md:sr-only">لقطه</span>
                  {row.lokta}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* The worked example: two receipts from the exit calculator's engine, then the buyer's side and the rules. */}
        <section aria-labelledby="pa-example" className="pv-light px-gutter-mobile py-14 md:px-gutter md:py-20">
          <div className="mb-8 flex flex-col gap-2">
            <h2 id="pa-example" className="text-h2-m font-light md:text-h2">
              مثال بالأرقام: عقد بـ <Num>{egp(EXAMPLE.total_price)}</Num>، دُفع منه <Num>{egp(EXAMPLE.paid_amount)}</Num> على {EXAMPLE.years_paid} سنوات
            </h2>
            <p className="pv-muted text-small">
              {d.hero.exampleNote} {DRAFT}
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="pa-receipt flex flex-col gap-4 p-6">
              <h3 className="text-h3">{r.cancelTitle}</h3>
              <dl className="flex flex-col gap-3">
                <Line label={r.paid} value={egp(EXAMPLE.paid_amount)} />
                <Line label={r.deduction} value={`− ${egp(seller.cancel.penalty_min)}`} note={r.basisTotal} />
                <Line label={r.refund} value={egp(seller.cancel.refund_min)} strong note={r.refundLump} />
              </dl>
            </div>
            <div className="pa-receipt flex flex-col gap-4 p-6">
              <h3 className="text-h3">{r.sellTitle}</h3>
              <dl className="flex flex-col gap-3">
                <Line label={r.receive} value={egp(seller.transfer.receive)} />
                <Line label={r.transferFee} value={`− ${egp(seller.transfer.transfer_fee)}`} note={r.transferFeeNote} />
                <Line label={r.loktaFee} value={egp(seller.transfer.lokta_fee)} />
                <Line label={r.net} value={egp(seller.transfer.net)} strong gold />
              </dl>
            </div>
          </div>
          <div className="pv-rule mt-5 flex flex-wrap items-baseline justify-between gap-4 border-y py-5">
            <p className="text-lead">{r.difference}</p>
            <Num className="pv-gold text-[2.5rem] leading-none">{egp(seller.advantage_min)}</Num>
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <h3 className="text-h3">والمشتري؟</h3>
              <dl className="flex flex-col gap-3">
                <Line label={d.words.payOwner} value={egp(EXAMPLE.paid_amount)} />
                <Line label={d.buyerFeeLabel} value={egp(buyer.fee)} />
                <Line label={d.words.remaining} value={egp(d.remaining)} note="على جدول الأقساط نفسه، بدلًا من المالك." />
              </dl>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-h3">القواعد التي حُسب بها المثال</h3>
              <dl className="flex flex-col gap-2 text-small">
                {d.rules.map((rule) => (
                  <div key={rule.label} className="pv-rule flex flex-wrap justify-between gap-x-4 border-b pb-2">
                    <dt className="pv-muted">{rule.label}</dt>
                    <dd>{rule.value}</dd>
                  </div>
                ))}
                <div className="flex flex-wrap justify-between gap-x-4">
                  <dt className="pv-muted">عمولة لقطه</dt>
                  <dd>{d.fees}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* The opportunities header and three real cards. */}
        <section aria-labelledby="pa-opps" className="pv-light2 px-gutter-mobile py-14 md:px-gutter md:py-20">
          <header className="mb-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h2 id="pa-opps" className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] leading-tight font-light">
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
              return (
                <li key={u.code} className="pa-card flex flex-col gap-4 p-3">
                  <div className="relative">
                    <CardPhoto u={u} w={d.words} className="aspect-[4/3] w-full rounded-[3px] bg-[var(--pv-paper2)]" />
                    {u.is_verified ? <span className="absolute start-2 top-2 rounded-[3px] bg-[var(--pv-cream)] px-2 py-0.5 text-small font-medium text-[var(--pv-acc3)]">{d.words.verified}</span> : null}
                  </div>
                  <div className="flex flex-col gap-1 px-2">
                    <p className="pv-muted text-small">
                      <Num>{u.code}</Num> · {f.meta}
                    </p>
                    <h3 className="text-h3">
                      <Link prefetch={false} href={f.href} className="hover:underline">
                        {u.title}
                      </Link>
                    </h3>
                    <p className="pv-muted text-small">{f.place}</p>
                  </div>
                  <dl className="pv-rule flex flex-col gap-2 border-t px-2 pt-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt>{d.words.contractPrice}</dt>
                      <dd>
                        <Num className="pv-gold text-[1.625rem]">{f.contract === null ? "—" : egp(f.contract)}</Num>
                      </dd>
                    </div>
                    <Line label={`${d.words.payOwner} (${f.share}%)`} value={egp(f.pay)} />
                    <Line label={d.words.remaining} value={egp(f.remaining)} />
                  </dl>
                  {f.installments && f.installmentAmount ? (
                    <p className="pv-muted px-2 pb-2 text-small">
                      {f.installments} × <Num>{egp(f.installmentAmount)}</Num>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
