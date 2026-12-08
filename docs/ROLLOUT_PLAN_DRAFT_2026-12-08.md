# Rollout plan, draft of 2026-12-08 (stage B: preview E onto the site and the dashboard)

Status: a DRAFT for Michael's approval. Nothing in it is built. It assumes `/preview/e` round 3 is approved as it
stands (D280 to D285); if he changes anything there, this plan changes with it. Durations are the assistant's own
estimates from the size of each page and from how long the redesign run of 2026-11-30 to 2026-12-05 took. They are
not measurements, and each step still ends with Michael's review.

Fixed through the whole rollout: the logo, Alexandria and IBM Plex Mono, the spelling لقطه, every business value
(seller 0 %, buyer 1 %, cancellation deduction 15 %, transfer fee EGP 50,000 paid by the seller to the developer, late
fee 1 % per late instalment, deposit 8 to 10 %, deep-loss line 25 %), the calculator engine, the routes, and the two
approved home texts (`home.hero.cta_secondary`, `home.seller.body`), which stay exactly as stored. No competitor is
named anywhere (Q50, round 3). Contrast AA, RTL, no sideways scroll, one heavy job at a time, one commit script per
step, rehearsed on a throwaway clone.

## 1. Token changes (step 0, before any page)

The live palette (REV 6, dark only) stays. E adds the two side colours, the night band and the paid-share track. Each
new colour goes into the reference `docs/design/tokens/lokta-tokens.css` and its two copies
(`web/src/styles/lokta-theme.css`, `core/resources/css/lokta-tokens.css`), so `scripts/check-tokens.mjs` keeps all
three in step (31 colours today, 39 after).

| New token (site name) | Value | Role |
|---|---|---|
| `--color-seller` | `#5FD0D3` | the owner who sells: the 0 % fee, "sell through Lokta", the paid-share bar |
| `--color-seller-ink` | `#0B6B70` | the same on the paper band (and its button fill) |
| `--color-buyer` | `#C2B4FF` | the buyer: the 1 % fee, "pay the owner", the open link on cards, the active chip |
| `--color-buyer-ink` | `#5741BF` | the same on the paper band |
| `--color-night` | `#0B1F26` | the numbers band (one per page at most, like the paper band) |
| `--color-night-panel` | `#12303A` | panels on the night band |
| `--color-night-text-2` | `#A3BDC2` | secondary text on the night band (AA on both night colours) |
| `--color-track` | `#2E3846` | the paid-share track; outlined in the existing `line-strong` `#5C6B80` |

Type: the big figures get named sizes instead of E's local clamps: `--text-fee` (up to 144 px, Alexandria 200),
`--text-figure-xl`, `-lg`, `-md`, `-sm`, `--text-figure-cmp`. Gold keeps its one meaning (money figures and the main
action); `verified` `#7CCFDB` stays for the verified badge only (see risk R1).

Check after step 0: the live pages look unchanged, since the new tokens are not used yet. Estimate: half a session.

## 2. Page order and what changes on each

Each step ends with the usual checks (typecheck, lint, RTL, tests, tokens, contrast, axe at 1280 and 390, keyboard,
Lighthouse, CSP, sideways scroll, crawler and sitemaps), before and after screenshots, a commit script, and a stop
for Michael.

| Step | Page(s) | What changes | Estimate |
|---|---|---|---|
| 1 | Home | E's hero (the two fees over the skyline, the Lokta tower lit gold), the night numbers band (600,000 / 1,450,000 / +850,000 and the buyer's figures), the resale-market comparison (after Eng. Enas's review), the cards with the paid-share bar, the paper seller band. The two approved texts stay as they are | 1 to 1.5 sessions |
| 2 | Opportunities (and compounds' unit lists) | the shared card with the paid-share bar; the side colours on chips and filters; the night band is not used here | 1 session |
| 3 | Unit page | the price block: the contract price in gold, "pay the owner" in lilac, the paid-share bar at full width with "paid X of Y"; the buyer's figures from the engine as in E's band | 1 session |
| 4 | Calculator | the result as E's band: three large figures over their bars (cancel, sell, difference) and the buyer's four figures; the engine untouched | 1 session |
| 5 | About | type scale and section rhythm (base, surface, one paper band); no new figures invented | half a session |
| 6 | Developers | the same rhythm; any developer figure only from data already on the page | half a session |
| 7 | Auth (login, register, forgot and reset password, verify e-mail) | surfaces, focus ring and buttons only; the forms' behaviour unchanged | half a session |
| 8 | Seller wizard (`/sell`, its steps, done) | the side colour for the owner (teal) on progress and actions; the paid-share bar as soon as the seller enters total and paid; the exit report link unchanged | 1 to 1.5 sessions |
| 9 | My account, full redesign (overview, units and a unit, favorites, requests, budget) | a new layout on E's language: the owner's units each with its paid-share bar and status, the buyer's side (favorites, requests, budget) in lilac, the night band for the seller's own numbers on a unit. Layout and wording to be proposed first and approved before it is built | 2 to 3 sessions |
| 10 | Dashboard (Inertia, `core/resources/js/Pages`, 27 pages) | the new tokens in the dashboard's copy; the paid-share bar in unit lists and unit, deal and matching pages; the side colours for owner and buyer in people, requests and deals. Density stays as the staff use it today | 2 to 3 sessions |
| 11 | E-mails and the exit report | the paid-share bar in the seller's unit notices and deal notices, and in the exit report PDF (see section 3) | 1 session |

Total, as an estimate: about 12 to 16 working sessions, plus Michael's review time between steps. The steps after 1
can be reordered; 9 and 10 are the largest and the most likely to need a second round.

## 3. The paid-share bar beyond the site

One rule everywhere: the share is written as text ("دفع المالك 35% من سعر التعاقد", plus "2,940,000 من 8,400,000"
where there is room); the bar repeats it and never carries it alone. The paid part runs from the reading start in the
seller teal over the muted track. When `paid_percent` is missing, the bar is left out rather than drawn at 0 %.

- Site: one shared component replaces `DimensionLine` in `UnitCard` and `FeaturedCard`, and is used on the unit page,
  in the seller wizard and in My account.
- Dashboard: the same component in the dashboard's own component folder (`core/resources/js/Components`), on the
  dashboard's token copy: a compact form (8 px bar with the percentage beside it) in tables, the full form on unit and
  deal pages.
- E-mails (Blade, `core/resources/views/mail`): no CSS widths or gradients, since mail clients drop them. The bar is a
  one-row table of two cells whose `width` attributes are the paid and remaining percentages, with `bgcolor` set and
  the text line above it. Dark-mode mail clients may recolour it, so the text line stays the source of truth. Tested
  in at least Gmail (web and Android) and Outlook before the step closes.
- Exit report PDF (`core/resources/views/pdf/exit-report.blade.php`): the same table bar under the paid and remaining
  rows; checked in the rendered PDF, not only in HTML.

## 4. Risks

- R1. Two cyans: the seller teal `#5FD0D3` and the verified badge `#7CCFDB` sit close together. On the card they are
  apart (badge on the photo, bar under the price), but a page that puts both side by side may blur the two meanings.
  If that happens, the badge moves to a neutral style.
- R2. The comparison copy makes claims about Lokta's process: amounts matched to receipts, the contract and payments
  checked against official documents, every step followed up to signing and payment. Every claim must hold for every
  unit before it goes live. Verification today is a separate status (`verified_at`), so not every published unit is
  checked; round 3 already removed "before the unit is published" for that reason. Eng. Enas reviews the whole table
  first.
- R3. Large Arabic figures and bidi: parentheses and signs next to numbers can break in RTL, as already happened once
  in round 2. Every figure sits in its own `dir="ltr"` box, and every step's screenshots are read at 390.
- R4. Speed: E's mobile Lighthouse performance is 96 (LCP about 2.5 s on the throttled run). The skyline SVG and the
  large type must not push the live home's LCP up; this is measured before and after step 1.
- R5. Exact texts: the two approved home texts are read from `site_texts`; any change to how the home renders them is
  checked with the exact-text check, as in rounds 1 to 3.
- R6. The dashboard shares tokens with the site through its copy; a token rename breaks it silently unless
  `check-tokens` is run on all three copies at every step.
- R7. E-mails: client rendering differs (Outlook in particular) and dark mode inverts colours (section 3).
- R8. The preview pages: once the rollout is done, `/preview/*` is either removed or kept noindex and out of the
  sitemaps; that decision is Michael's (A and C are kept as they are until he says otherwise).
- R9. Size: My account and the dashboard are the largest steps. Each is split into reviewable commits, never one
  large one.

## 5. Decisions needed before step 1

- Approval of `/preview/e` round 3 as the target (Q51 to Q53 in PLAN).
- Eng. Enas's review of the comparison copy (needed before step 1 goes live, not before it is built).
- Whether My account's new layout (step 9) is proposed as a preview page first, like E (recommended).
