# English review, 2026-11-28 (phase 8, part 8.2)

Every English text was read: the public site's message file (`web/messages/en.json`, 738 texts), the site texts in
the dashboard (183 rows: the pages, the exit report, the seller notices), the e-mails (`core/lang/en/mail.php`), the
dashboard (`core/lang/en/dashboard.php`, 901 texts) and the other core files (`enums`, `seller`, `accounts`,
`requests`, `uploads`, `listing`, `tools`). The Arabic and English message files have the same keys (none missing on
either side). Rules applied (PLAN 2.8): our texts are fixed; the client's texts have their English (our translation)
fixed only where it read as a literal translation, the Arabic never touched (H7); texts awaiting legal review are
listed for Eng. Enas and not changed (H8).

## 1. What reads as a literal translation, and what was done

The main one is the Egyptian market word **"over"** (أوفر: a price above what the owner paid). English readers do
not know it; the site already says "No markup" in the seller wizard. Every text of ours and every English translation
of a client text now says **"markup"**; the legal texts keep "over" until Eng. Enas reviews them (section 3).

| Where | Before | After | Whose |
|---|---|---|---|
| Wizard, step 3 (`sell.step3.noOver`) | No over price, ever: the most you ask is what you paid. | No markup, ever: the most you can ask is what you paid. | ours |
| Sell page, point (`sell.landing.points.noOver.title`) | No over price | No markup | ours |
| Sell page, description (`sell.landing.metaDescription`) | … and no over price. | … and no markup. | ours |
| Unit page (`listing.unit.noOver`) | At most what he paid; no over price | At most what the owner paid; no markup | ours |
| FAQ 2 (`faq.q2`) | What does "no over" mean? | What does "no markup" mean? | ours |
| How it works (`how.seller_body`) | … what you actually paid, with no over. | … what you actually paid, with no markup. | ours |
| Wizard step 3 note (`seller.step3.recover_paid`) | You recover what you paid, with no over. | You recover what you paid, with no markup. | ours |
| Dashboard, declaration name (`DeclarationKind.no_over`) | No over price | No markup | ours |
| About, how it works (`about.how`) | … at its original old price (with no over) … | … at its original old price (with no markup) … | client, our English (H7) |

Other literal or unclear phrasing:

| Where | Before | After | Whose |
|---|---|---|---|
| Listing sort (`listing.page.sorts.owner_low`) | Least to the owner | Lowest amount to the owner | ours |
| Calculator, buyer tab (`tools.buyer.contract`) | Contract price (the old one) | Original contract price | ours |
| Calculator values (`tools.values.text.transferFeeFixed`) | A fixed EGP {amount} | A fixed fee of EGP {amount} | ours |
| Wizard step 3 hint (`sell.step3.paidHint`) | Paid cannot be more than the contract price | The amount paid cannot be more than the contract price | ours |
| E-mail, unit published (`unit_notice.published`, `published_verified`) | Interested buyers contact us, and we come back to you. | When a buyer is interested, they contact us and we get back to you. | ours (e-mail placeholder) |
| FAQ 4, home trust block (`faq.q4`, `faq.a4`, `home.trust.body`) | «Verified» (Arabic quotation marks) | "Verified" | ours |
| Dashboard, calculator settings (`setting_labels.penalty_*`) | Withdrawal penalty basis / Lowest / Highest withdrawal penalty | Cancellation deduction basis / Lowest / Highest cancellation deduction (the name every screen uses) | ours |
| Dashboard, calculator settings (`deep_loss_ratio_bp`, `display_confirmed_hint`) | Deep loss line | Heavy-loss line (the site's own words) | ours |
| Dashboard, lists (`lists.developers_intro`, `lists.errors.code_locked`) | "(K6 keeps them out …)", "(G16)" | the decision codes removed | ours |
| About, intro and titles (`about.intro`, `about.enas.title`, `about.tawfik.title`) | "Lokta.. when …", "marketing.. a journey", "construction.. and today" | "Lokta: when …", "marketing: a journey", "construction, and today" | client, our English (H7) |
| About, Eng. Mohamed Tawfik's story (`about.tawfik.body`) | "sales and marketing.. it started", "knowing property.. it is also" | "sales and marketing: it started", "knowing property; it is also" | client, our English (H7) |

Every client-text change above is English punctuation or the one word "over"; the meaning and the Arabic are
unchanged. They are listed here for the client.

## 2. What was missing or out of date

| Where | Problem | Done |
|---|---|---|
| My account (`account.overview.later`) | Said units and requests "will appear here once selling and unit requests open in later phases", though both are live | Notice and text removed (both languages) |
| Coming-soon page (`common.comingSoon`, `ComingSoon`, `LaterPage`) | Developer wording ("built in a later phase"); no page uses it any more | Component and text removed (both languages) |
| Dashboard sidebar (`shell.later_hint`) | "Built in a later phase." on the Features and Settings items, which have no screen yet | Now "Not available yet." The two screens are open (report) |

Nothing is missing in English: every key exists in both languages, every enum has its English label, and the English
pages, e-mails and exit report render without fallbacks (browser run of 8.2).

## 3. For Eng. Enas (awaiting legal review; not changed, H8)

| Text | English point to review |
|---|---|
| `seller.no_over.title` "No over price, ever" | "over price" is not English; suggest "No markup, ever" |
| `seller.no_over.body` "… ask for an over price, it is removed." | suggest "… ask for more than you paid, it is removed." |
| `seller.no_over.confirm` "I understand, I list without over" | suggest "I understand: I list without a markup" |
| `legal.terms.body` "asks for an over price after it is published" | suggest "asks for more than they paid after it is published" |
| `legal.terms.body` "«Verified» mark" | English quotation marks: "Verified" |
| `faq.a10` | reads well; no English point |
| `legal.privacy.body`, `legal.privacy.id_retention`, `buyer.fee_consent`, `calculator.disclaimer`, `exit_report.disclaimer_text`, `seller.declaration.*`, `seller.notice.owner_only` | read well; no English point |

## 4. Every text still marked as a draft

| State | Count | Meaning |
|---|---|---|
| Site texts, ours | 156 | written by us; the client reviews (K7) |
| Site texts, awaiting legal review | 15 | the legal texts above (PLAN 6 rows 6-10, FAQ 10) |
| Site texts, client | 12 | the About page (final in Arabic; English our translation) |
| E-mails | all | `mail.php` is still "placeholder until the client's texts arrive" (PLAN 6 rows 8b, 18, 23, 24) |
| Seller server messages | all | `seller.php`: placeholder wording for the client to confirm (PLAN 6 row 23) |
| Exit report | 39 headings ours, 1 legal | the PDF carries "Draft: texts not final" until the disclaimer is reviewed (D69) |

Facts that are ours and must be confirmed before launch (not invented here; listed so they are not forgotten):
the footer e-mail `hello@loktaeg.com` (the mailbox must exist), the home photo caption "Temporary image · concrete
frame, midday light" (a placeholder until the client's photo), and the contact facts still missing (PLAN 6 rows 15,
16: phone, postal address, legal name, founding year).

## 5. Exit report in English

Rendered on scratch for unit 38 in English (declared and after review) and read back from the PDF. Found and fixed
(the template is ours; the Arabic report gets the same structural fixes):

| Problem | Fix |
|---|---|
| "Difference" and "differ" copied as "Dierence" and "dier": the Latin ff and fi ligatures had no text mapping, so the words could not be selected or searched (PLAN 4.4) | English turns standard ligatures off; Arabic keeps every shaping feature |
| "Refund period (years)" next to "In one payment" | the row is "Refund period" when the refund is in one payment |
| "Difference EGP 850,000 – 850,000": a range when both ends are equal | one value, as every other row |
| "Lokta's commission for the seller 0" and "50,000 EGP" | "EGP 0" and "EGP 50,000", the same way round as every amount |

The wording itself (all ours, one legal text) reads well; the draft band stays (D69). A test now checks these
(`tests/Feature/Seller/ExitReportTest.php`).
