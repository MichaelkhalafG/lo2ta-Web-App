import { Link } from "@/i18n/navigation";
import { EXAMPLE, type PreviewData } from "@/lib/preview";
import { CardPhoto, cardFacts, compareRows, DRAFT, egp, Heading, Num, PreviewNav, PreviewStrip } from "./Shared";

/*
 * Direction B, the city at dusk (design round of 2026-12-06): the new cities as the sun goes down. Night teal carries
 * most of the page, daylight cream bands carry what is read closely, and the two sides of a deal each have a colour:
 * teal for the owner who sells, lilac for the buyer. Gold stays on the figures that decide. The memorable element:
 * the skyline in the hero, where one lit window is the find.
 */

const SELLER = "للمالك";
const BUYER = "للمشترين";

/** The hero's skyline: towers with their window grids; one window gold. Decorative. */
function Skyline() {
  const towers = [
    { x: 10, w: 70, h: 150 },
    { x: 92, w: 96, h: 250 },
    { x: 200, w: 64, h: 190 },
    { x: 276, w: 110, h: 300 },
    { x: 398, w: 74, h: 210 },
    { x: 484, w: 90, h: 160 },
  ];
  const base = 330;

  return (
    <svg aria-hidden="true" viewBox="0 0 590 340" className="h-auto w-full">
      {towers.map((t, i) => (
        <g key={t.x}>
          <rect x={t.x} y={base - t.h} width={t.w} height={t.h} rx="3" fill={i % 2 ? "#163A45" : "#12303A"} />
          {Array.from({ length: Math.floor((t.h - 24) / 22) }).flatMap((_, row) =>
            Array.from({ length: Math.floor((t.w - 12) / 18) }).map((__, col) => {
              const lit = (row * 7 + col * 3 + i) % 5 === 0;
              const find = i === 3 && row === 5 && col === 2;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={t.x + 10 + col * 18}
                  y={base - t.h + 14 + row * 22}
                  width="9"
                  height="12"
                  rx="1"
                  fill={find ? "#E9C57E" : lit ? "#A3BDC2" : "#24505C"}
                  opacity={find ? 1 : lit ? 0.55 : 0.7}
                />
              );
            }),
          )}
        </g>
      ))}
      <line x1="0" y1={base} x2="590" y2={base} stroke="#5FD0D3" strokeOpacity="0.35" />
      <circle cx={276 + 10 + 2 * 18 + 4.5} cy={base - 300 + 14 + 5 * 22 + 6} r="16" fill="none" stroke="#E9C57E" strokeOpacity="0.6" />
    </svg>
  );
}

function Bar({ value, of, tone, label, amount, gold = false, note }: { value: number; of: number; tone: string; label: string; amount: string; gold?: boolean; note?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <span>{label}</span>
        <Num className={gold ? "pv-gold text-[1.5rem]" : "text-[1.125rem]"}>{amount}</Num>
      </div>
      <div className="pb-track" aria-hidden="true">
        <div className={`pb-bar ${tone}`} style={{ width: `${Math.max(2, Math.round((value / of) * 100))}%` }} />
      </div>
      {note ? <p className="pv-muted text-small">{note}</p> : null}
    </div>
  );
}

export function DirectionB({ d }: { d: PreviewData }) {
  const { seller, buyer, result: r } = d;
  const rows = compareRows(d);
  const buyerNow = EXAMPLE.paid_amount + buyer.fee;

  return (
    <div data-preview="b">
      <PreviewStrip direction="b" />
      <PreviewNav d={d} surface="pv-dark" logo="dark" className="pb-navbar" />
      <div id="pv-content" tabIndex={-1} className="outline-none">
        {/* Hero: the dusk sky, the headline, the two sides' actions; the skyline with the lit window. */}
        <section aria-labelledby="pb-hero" className="pb-sky pv-dark px-gutter-mobile pt-10 md:px-gutter md:pt-16">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            <div className="flex flex-col gap-6 pb-10 lg:pb-20">
              <h1 id="pb-hero" className="pb-display">
                {d.hero.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="pv-muted max-w-[34rem] text-lead">{d.hero.lead}</p>
              <div className="flex flex-wrap gap-3">
                <Link prefetch={false} href="/opportunities" className="pv-btn pb-btn-buyer">
                  {d.hero.primary}
                </Link>
                {/* The approved home.hero.cta_secondary, exactly (Michael 2026-12-07); the sticky bar keeps the menu's label. */}
                <Link prefetch={false} href="/sell" className="pv-btn pv-btn-primary">
                  {d.hero.secondary}
                </Link>
              </div>
              <p className="flex flex-wrap gap-5">
                <span className="pb-tag pb-buyer">{BUYER}</span>
                <span className="pb-tag pb-seller">{SELLER}</span>
              </p>
            </div>
            <figure className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1">
                <figcaption className="pv-muted text-small">{d.hero.exampleNote}</figcaption>
                <p className="flex items-baseline gap-3">
                  <span className="text-small whitespace-nowrap">{d.hero.contract}</span>
                  <Num className="pv-gold text-[1.75rem]">{egp(EXAMPLE.total_price)}</Num>
                </p>
              </div>
              <Skyline />
            </figure>
          </div>
        </section>

        {/* Us and the brokers' resale market, on a daylight band; our side is a piece of the night. */}
        <section aria-labelledby="pb-compare" className="pv-light px-gutter-mobile py-14 md:px-gutter md:py-20">
          <Heading id="pb-compare" draft className="mb-8">
            لقطه وسوق الوسطاء
          </Heading>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="pb-panel flex flex-col p-6 md:p-8">
              <h3 className="pv-muted mb-2 text-h3">سوق الوسطاء</h3>
              <dl className="flex flex-col">
                {rows.map((row) => (
                  <div key={row.label} className="pv-rule border-b py-3 last:border-b-0">
                    <dt className="pv-muted text-small">{row.label}</dt>
                    <dd>{row.broker}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="pv-dark2 flex flex-col rounded-[var(--radius-pv)] p-6 md:p-8">
              <h3 className="pb-seller mb-2 text-h3">لقطه</h3>
              <dl className="flex flex-col">
                {rows.map((row) => (
                  <div key={row.label} className="pv-rule border-b py-3 last:border-b-0">
                    <dt className="pv-muted text-small">{row.label}</dt>
                    <dd>{row.lokta}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* The worked example: the owner's two ways out as bars of what they paid; the buyer's side in lilac. */}
        <section aria-labelledby="pb-example" className="pv-dark px-gutter-mobile py-14 md:px-gutter md:py-20">
          <div className="mb-10 flex flex-col gap-2">
            <h2 id="pb-example" className="text-h2-m font-light md:text-h2">
              مثال بالأرقام: عقد بـ <Num>{egp(EXAMPLE.total_price)}</Num>، دُفع منه <Num>{egp(EXAMPLE.paid_amount)}</Num> على {EXAMPLE.years_paid} سنوات
            </h2>
            <p className="pv-muted text-small">
              {d.hero.exampleNote} {DRAFT}
            </p>
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
            <div className="flex flex-col gap-6">
              <p className="pb-tag pb-seller">{SELLER}</p>
              <Bar value={EXAMPLE.paid_amount} of={EXAMPLE.paid_amount} tone="text-[var(--pv-on-night2)]" label={r.paid} amount={egp(EXAMPLE.paid_amount)} />
              <Bar
                value={seller.cancel.refund_min}
                of={EXAMPLE.paid_amount}
                tone="text-[var(--pv-on-night2)] opacity-60"
                label={`${r.cancelTitle}: ${r.refund}`}
                amount={egp(seller.cancel.refund_min)}
                note={`${r.deduction} ${egp(seller.cancel.penalty_min)} (${r.basisTotal})، ${r.refundLump}.`}
              />
              <Bar
                value={seller.transfer.net}
                of={EXAMPLE.paid_amount}
                tone="pb-seller"
                label={`${r.sellTitle}: ${r.net}`}
                amount={egp(seller.transfer.net)}
                gold
                note={`${r.transferFee} ${egp(seller.transfer.transfer_fee)} (${r.transferFeeNote})، ${r.loktaFee} ${egp(seller.transfer.lokta_fee)}.`}
              />
              <div className="pv-rule flex flex-wrap items-baseline justify-between gap-4 border-t pt-5">
                <span className="text-lead">{r.difference}</span>
                <Num className="pv-gold text-[2.5rem] leading-none">{egp(seller.advantage_min)}</Num>
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <p className="pb-tag pb-buyer">{BUYER}</p>
              <div className="pb-panel flex flex-col gap-4 p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span>{d.words.payOwner}</span>
                  <Num className="text-[1.125rem]">{egp(EXAMPLE.paid_amount)}</Num>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>{d.buyerFeeLabel}</span>
                  <Num className="text-[1.125rem]">{egp(buyer.fee)}</Num>
                </div>
                <div className="pv-rule flex items-baseline justify-between gap-4 border-t pt-4">
                  <span className="font-medium">الآن</span>
                  <Num className="pv-gold text-[1.5rem]">{egp(buyerNow)}</Num>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>{d.words.remaining}</span>
                  <Num className="text-[1.125rem]">{egp(d.remaining)}</Num>
                </div>
                <p className="pv-muted text-small">على جدول الأقساط نفسه، بدلًا من المالك.</p>
              </div>
              <dl className="grid gap-3 text-small sm:grid-cols-2">
                {d.rules.map((rule) => (
                  <div key={rule.label} className="pb-panel flex flex-col gap-1 p-4">
                    <dt className="pv-muted">{rule.label}</dt>
                    <dd>{rule.value}</dd>
                  </div>
                ))}
                <div className="pb-panel flex flex-col gap-1 p-4 sm:col-span-2">
                  <dt className="pv-muted">عمولة لقطه</dt>
                  <dd>{d.fees}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* The opportunities header and three real cards, in the buyer's lilac. */}
        <section aria-labelledby="pb-opps" className="pv-dark2 px-gutter-mobile py-14 md:px-gutter md:py-20">
          <header className="mb-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
              <h2 id="pb-opps" className="pb-display text-[clamp(2.25rem,1.4rem+3vw,3.5rem)]">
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
                <li key={u.code} className="pb-card pv-dark flex flex-col">
                  <div className="relative">
                    <CardPhoto u={u} w={d.words} className="aspect-[4/3] w-full bg-[var(--pv-night2)]" />
                    {u.is_verified ? <span className="absolute start-3 top-3 rounded-full bg-[var(--pv-night)] px-3 py-1 text-small text-[var(--pv-act-d)]">{d.words.verified}</span> : null}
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
                      <Num className="pv-gold text-[1.75rem]">{f.contract === null ? "—" : egp(f.contract)}</Num>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="pb-panel flex flex-col p-3">
                        <span className="pb-buyer text-small">{d.words.payOwner}</span>
                        <Num>{egp(f.pay)}</Num>
                      </div>
                      <div className="pb-panel flex flex-col p-3">
                        <span className="pv-muted text-small">{d.words.remaining}</span>
                        <Num>{egp(f.remaining)}</Num>
                      </div>
                    </div>
                    {f.installments && f.installmentAmount ? (
                      <p className="pv-muted text-small">
                        {f.installments} × <Num>{egp(f.installmentAmount)}</Num>
                      </p>
                    ) : null}
                    <Link prefetch={false} href={f.href} className="pb-buyer mt-auto inline-flex min-h-11 items-center font-medium hover:underline">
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
