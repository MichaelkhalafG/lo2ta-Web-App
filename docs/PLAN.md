# Plan: installment contract transfer platform (Egypt)

Status: **reviewed by Michael on 2026-11-17.** Items marked "decided 2026-11-17" or "approved 2026-11-17" are fixed; the
proposals in 2.2 and 3.7 were approved on 2026-11-17 with the notes recorded where they apply. Phase 1 has started.

Sources: the agreement (13 November 2026), Michael's brief, `HANDOVER_FOR_NEW_PROJECT_2026-11-17.md`, and the
aqarexit study in `docs/research/`.

Names used here: **core** = the Laravel app (`core/`), **web** = the Next.js public site (`web/`), **dashboard** = the
admin screens inside core. Site name (decided 2026-11-17): **لقطة** in Arabic, **Lokta** in English, domain
loktaeg.com. Internal identifiers keep "lo2ta" (repository, packages, databases).

---

## 0. Already fixed (for reference, not for discussion)

From the agreement and the brief:

- Egypt only. Arabic first (RTL), English second, the full platform in both.
- Seller pays 0%. Buyer pays **1%** on completion (aqarexit: 1.25%). No "over": the buyer takes the contract at its
  original price.
- Unit types: residential, commercial, administrative, land.
- Visitors browse everything without an account; login is asked only on a real action (start selling, register a
  budget, save a favorite, request a unit).
- Forms, steps and fields follow aqarexit's flows, adapted to our 6 seller steps.
- Calculator values live in admin-editable settings, based on researched market averages.
- Missing client texts: we write temporary texts flagged as placeholders in the database; the dashboard lists them.
- The client's own claims stay as they wrote them.
- Out of scope: blog, page-text quality gate, IndexNow, AI chat, investors page or investor deals, buyer alerts,
  units map, online payment, WhatsApp, SMS, Pixel, Analytics.

Setup choices made in part 1 (departures from handover 2.1, with reasons):

| Handover | Now | Why |
|---|---|---|
| Inertia 2 + React 18 (dashboard) | Inertia 3 + React 19 | Current stable since March 2026; Inertia 3 requires React 19; one React version across both apps |
| Next 15 | Next 16.4 | Current stable |
| Tailwind 3.4 | Tailwind 4.3 | Current shadcn/ui targets v4; logical-property utilities built in |
| TypeScript strict | TypeScript 6.0 strict | TS 7 (native) is out, but typescript-eslint supports < 6.1 only |
| (Pest) | Pest 4.7 | Pest 5 needs PHP 8.4; local PHP is 8.3.15 |
| Several shops, twins manifest, `storefronts` table | One public site | One storefront: the multi-shop patterns do not apply |
| Mixed line endings (core LF, shops CRLF) | LF everywhere (`.ps1` CRLF) | New repository; one rule, enforced by `.gitattributes` |
| Next template default `cacheComponents: true` | off; ISR as in handover 2.2 | Proven path with next-intl; can be revisited |

The agreement names **MySQL**; local and planned is **MariaDB 11.8** (MySQL-compatible). Worth one line to the client.

---

## 1. Sitemap and page list

### 1.1 URL scheme (**Q1**: option A, decided 2026-11-17)

| Option | Example AR / EN | Cost | Risk | Changes |
|---|---|---|---|---|
| **A. Arabic at root, English under `/en`, Latin slugs in both (decided 2026-11-17, already wired)** | `/opportunities` / `/en/opportunities` | none (already wired) | none known | same paths in both languages; easy sharing in WhatsApp (no percent-encoding) |
| B. Both prefixed (`/ar/…`, `/en/…`), root redirects to `/ar` | `/ar/opportunities` | small | a redirect on the most-linked URL | symmetric, slightly longer Arabic URLs |
| C. Arabic slugs for Arabic pages | `/الفرص` / `/en/opportunities` | slug pairs per page | percent-encoded links look broken when pasted | marginal relevance gain in Arabic results |

### 1.2 Public pages (web)

| Page | AR URL | EN URL | Index? | Notes |
|---|---|---|---|---|
| Home | `/` | `/en` | yes | |
| About | `/about` | `/en/about` | yes | aqarexit calls it "Our story" |
| How it works | `/how-it-works` | `/en/how-it-works` | yes | seller and buyer journeys, fees |
| FAQ | `/faq` | `/en/faq` | yes | FAQPage markup |
| Contact | `/contact` | `/en/contact` | yes | contact form |
| Privacy | `/privacy` | `/en/privacy` | yes | |
| Terms | `/terms` | `/en/terms` | yes | |
| Opportunities | `/opportunities` | `/en/opportunities` | yes (page 1..n) | filters and sort as query; filtered URLs `noindex, follow` and blocked in robots |
| Unit detail | `/units/{slug}` | `/en/units/{slug}` | yes while listed | slug e.g. `mivida-apartment-3-bedrooms-lk-nc-0124` (see 5.2, unit code in 2.2) |
| Compounds index | `/compounds` | `/en/compounds` | yes | links every compound page (crawl path) |
| Compound page | `/compounds/{slug}` | `/en/compounds/{slug}` | yes when it has units (threshold: **Q14**) | its units + intro text |
| For developers | `/developers` | `/en/developers` | yes | intro + partnership request form |
| Exit calculator | `/calculator` | `/en/calculator` | yes | |
| Reports & indicators | `/reports` | `/en/reports` | yes | admin-edited |
| For buyers | `/buyers` | `/en/buyers` | yes | public explainer like aqarexit's `/buyers` (**Q12**, decided 2026-11-17; not in the agreement's page list, see 2.2.0) |
| Sell your unit (start) | `/sell` | `/en/sell` | yes | explains the process, 0% seller fee and the no-over rule, then asks to log in / register |
| Seller wizard | `/account/units/{id}/edit/{step}` | `/en/…` | noindex | 6 steps, behind login |
| Register budget (buyer) | `/account/budget` | `/en/account/budget` | noindex | behind login; the public explainer is `/buyers` |
| My account | `/account` | `/en/account` | noindex | my units and their status, my budget, my requests |
| Favorites | `/account/favorites` | `/en/account/favorites` | noindex | |
| Login / Register | `/login`, `/register` | `/en/login`, `/en/register` | noindex | |
| Forgot / reset password | `/forgot-password`, `/reset-password/{token}` | `/en/…` | noindex | |
| Verify e-mail | `/verify-email/{id}/{hash}` | `/en/…` | noindex | |
| Not found | any | any | noindex | |
| `sitemap.xml`, `robots.txt` | root | | | sitemap index per type and language |

### 1.3 Dashboard pages (core; Arabic RTL and English LTR, decided 2026-11-17, Q5)

Login · Overview (counts, what waits for action) · Units review queue · Unit detail (data, documents, exit report,
history) · Documents review · Sellers and buyers (users) · Buyer budgets · Matching · Deals (stage board and list) ·
Commissions · Compounds · Developers · Areas · Unit request inbox · Partnership requests · Contact messages · Reports
and indicators editor · Calculator settings · Site texts (with the placeholder list) · Admin users and roles ·
Activity log.

---

## 2. Flows

Each flow lists steps, fields, states and the e-mails it sends. Field rules borrow aqarexit's limits where sensible
(money > 0, money ≤ 1,000,000,000 EGP; installment ≤ 100,000,000; name ≥ 2 chars; password ≥ 8).

### 2.1 Accounts (shared)

- **Register:** full name, e-mail, password (≥ 8), mobile (required, Egyptian format, not verified: decided
  2026-11-17, Q11), consent to terms and privacy. Then a verification e-mail. All verification and notifications are
  by e-mail only.
- **Login:** e-mail + password. "Forgot password" → reset link by e-mail.
- **Return to the action:** after login/register the visitor lands back on what they were doing (the unit they
  favorited, the sell start, the budget form), and that action completes (the favorite is saved).
- One account can be both seller and buyer.
- An unverified e-mail may save drafts; submitting a unit or a request needs a verified e-mail (decided 2026-11-17,
  Q13).

E-mails: verify your e-mail · reset your password · (optional) welcome.

### 2.2 Seller flow (decided 2026-11-17)

Michael's seller spec of 2026-11-17 replaces the earlier draft of this section and his earlier partial messages where
they differ. The items first written as proposals (sub-types, features, finishing, editing after publishing, ID
retention, the unit code details, the points in 2.2.9) were approved 2026-11-17, with Michael's notes recorded in place. Wording in quotes is placeholder text for the client to
confirm (section 6).

#### 2.2.1 Entry

- "Sell your unit" (`/sell`) explains the process, the 0% seller fee and the no-over rule, then asks to log in or
  register. Return-to-action: after login the seller lands on step 1.
- A fixed notice on every step: "We deal with the unit's owner only. Requests from brokers or intermediaries are
  rejected, and any unit found to come from one is removed."
- On opening step 1 of a unit for the first time, a blocking modal: "No over price, ever. If your unit is published
  and you ask for an over price, it is removed." The seller must confirm ("I understand, I list without over") to
  continue. The confirmation is stored with a timestamp and the text version (per unit, approved 2026-11-17).
- Every step autosaves as a draft ("saved ✓"); the seller can leave and resume from My account. Required fields are
  marked *.

#### 2.2.2 The six steps

| Step | Title AR / EN | Fields |
|---|---|---|
| 1 | العقد / Contract | Developer * (managed list, or "other" + text) · Project / compound * (list filtered by developer, or "other" + text) · Area * (searchable two-level list, or "my area is not in the list" + text) · Main type * and sub-type * (2.2.3) · Contract number * (private) · Unit number as in the contract * (private) · Contract year * (dropdown, recent years first). The duplicate check runs at the end of this step and again on submit |
| 2 | الوحدة / Unit | Size m² * · garden m² · roof m² · Floor * · Bedrooms *, bathrooms * (residential only) · Finishing * (2.2.4) · Delivery status * (ready / under construction + expected delivery year) · Façade orientation (optional) · Features (multi, 2.2.5) · Short description * (60 to 1,200 characters, approved 2026-11-17; both are settings). Every field that does not apply to the chosen sub-type is hidden (matrix in 2.2.3) |
| 3 | الفلوس والأقساط / Money and installments | Total contract price * · Total paid to date * · Today's market price for a similar unit (seller's estimate) * · Installment amount *, frequency * (monthly / quarterly / semi-annual / annual) · Next installment due date * (unless installments are finished) · Years of installments left (optional; 0 if finished; shown next to the installment) · Annual extra payment yes/no (+ amount) · Ready to give up part of what I paid to sell faster yes/no (+ the lowest amount accepted) · Overdue installments yes/no (+ count and amount, and how they are settled: `self` = I pay them before the transfer, or `deduct` = deducted from the amount the buyer pays me, which the buyer pays to the developer instead; hint: most developers refuse a transfer before arrears are paid; 2.2.12) · Maintenance deposit still due (optional) |
| 4 | المستندات / Documents | Contract copy * (PDF or images, several files) · Installment schedule * · National ID copy * (front and back) · Payment receipts (optional by default; "required" is a setting) · Latest developer statement (optional) |
| 5 | الصور / Photos | 1 to 10 photos *, drag to reorder, the first is the cover · Floor plan image (optional, shown as a plain image) · Warning: no photos showing personal data, the unit number or documents |
| 6 | المراجعة والإرسال / Review and submit | Read-only summary of steps 1 to 5, each with an "edit" link · Exit report preview (declared figures, current calculator settings) · Declarations, each required: I am the owner, not a broker or intermediary; the data matches my contract and documents; I accept the terms and privacy policy · Submit |

Shown on step 3: "you recover what you paid, with no over"; "the buyer continues the remaining installments as they
are"; if the seller accepts less, the amount they will receive instead.

**Estimated net amount** (step 3 and the review step; decided 2026-11-17 after the client's answer that the seller
pays the developer's transfer fee): net = paid − the developer's transfer fee − any amount given up (paid − lowest
accepted). The fee line reads "the developer's transfer fee (paid by you to the developer, not to Lokta)"; the "0%
Lokta commission" wording stays, because the fee belongs to the developer.

**Computed and checked on step 3** (limits per field as in 2: money > 0 and ≤ 1,000,000,000; installment ≤
100,000,000):

- remaining = total − paid.
- paid < total (see 2.2.9 point 1 for fully paid contracts).
- installment ≤ remaining.
- installment × installments left (years left × payments per year) roughly matches remaining: a **warning**, not a
  block, with a tolerance setting (10%, approved 2026-11-17; annual extra payments and the delivery payment counted in).
- next due date in the future (see 2.2.9 point 2 for overdue units).
- delivery year ≥ contract year.
- lowest accepted amount < paid (and > 0).

**Documents** are stored on a private disk, served only to the unit's seller and to staff (2.2.15, which replaces
"admin-only signed routes"), and never appear in any public resource. **Photos** are resized to fixed widths, converted to WebP, and stripped of all EXIF data (location
included).

**After submit:** a confirmation screen and e-mail: received, reference number, the exit report PDF, and "we review
within 48 hours and reply by e-mail". The exit report is generated at submit from the declared figures and again as
a "verified" version after review; both are kept (Q8, decided 2026-11-17).

#### 2.2.3 Sub-types and which fields apply (approved 2026-11-17)

Garden and roof are optional everywhere they appear. Land hides finishing, floor, bedrooms, bathrooms, garden and
roof; its delivery status reads "utilities delivered / under development".

| Code | AR | EN | Main type | Floor | Bed / bath | Garden | Roof |
|---|---|---|---|---|---|---|---|
| `apartment` | شقة | Apartment | residential | ✓ | ✓ | ✓ | ✓ |
| `garden_apartment` | شقة أرضي بحديقة | Ground-floor apartment with garden | residential | – (ground) | ✓ | ✓ | – |
| `duplex` | دوبلكس | Duplex | residential | ✓ (lower floor) | ✓ | ✓ | ✓ |
| `penthouse` | بنتهاوس | Penthouse | residential | ✓ | ✓ | – | ✓ |
| `studio` | استوديو | Studio | residential | ✓ | bedrooms 0, bath ✓ | ✓ | – |
| `serviced_apartment` | شقة فندقية | Serviced (hotel) apartment | residential | ✓ | ✓ | – | – |
| `townhouse` | تاون هاوس | Townhouse | residential | – | ✓ | ✓ | ✓ |
| `twin_house` | توين هاوس | Twin house | residential | – | ✓ | ✓ | ✓ |
| `quattro_villa` | كواترو فيلا | Quattro villa | residential | – | ✓ | ✓ | ✓ |
| `i_villa` | آي فيلا | i-Villa | residential | ✓ (it is stacked: garden or roof level) | ✓ | ✓ | ✓ |
| `standalone_villa` | فيلا مستقلة | Standalone villa | residential | – | ✓ | ✓ | ✓ |
| `chalet` | شاليه | Chalet | residential | ✓ | ✓ | ✓ | ✓ |
| `cabin` | كابينة | Cabin | residential | – | ✓ | ✓ | – |
| `shop` | محل تجاري | Shop | commercial | ✓ | – | – | – |
| `pharmacy` | صيدلية | Pharmacy | commercial | ✓ | – | – | – |
| `restaurant_cafe` | مطعم أو كافيه | Restaurant or café | commercial | ✓ | – | ✓ (outdoor area) | – |
| `kiosk` | كشك | Kiosk | commercial | ✓ | – | – | – |
| `showroom` | معرض (شوروم) | Showroom | commercial | ✓ | – | – | – |
| `warehouse` | مخزن | Warehouse | commercial | ✓ | – | – | – |
| `office` | مكتب / وحدة إدارية | Office / administrative unit | administrative | ✓ | – | – | – |
| `clinic` | عيادة | Clinic | administrative | ✓ | – | – | – |
| `residential_land` | أرض سكنية | Residential land plot | land | – | – | – | – |
| `commercial_land` | أرض تجارية | Commercial land plot | land | – | – | – | – |
| `administrative_land` | أرض إدارية | Administrative land plot | land | – | – | – | – |
| `industrial_land` | أرض صناعية | Industrial land plot | land | – | – | – | – |

Settled with the approval: office and administrative unit are one sub-type (`office`, "مكتب / وحدة إدارية");
`clinic` is administrative; `i_villa` keeps the floor field although it is a villa type. 25 sub-types in all.

Floor values: basement, ground, mezzanine, 1 to 40. Size m² is the plot area for land.

#### 2.2.4 Finishing (approved 2026-11-17; hidden for land)

| Code | AR | EN |
|---|---|---|
| `core_shell` | على الطوب الأحمر | Core & shell |
| `semi_finished` | نصف تشطيب | Semi-finished |
| `fully_finished` | تشطيب كامل | Fully finished |
| `finished_kitchen_acs` | تشطيب كامل بالمطبخ والتكييفات | Fully finished with kitchen and ACs |
| `furnished` | مفروش | Furnished |

Façade orientation (optional): any of north, east, south, west (one to four sides), shown combined with the north
arrow: شمالي (بحري) / North, شرقي / East, جنوبي (قبلي) / South, غربي / West; e.g. "شمالي شرقي / North-east".

#### 2.2.5 Features (approved 2026-11-17; multi-select, shown only where they apply)

| Group | Code | AR | EN | Applies to |
|---|---|---|---|---|
| Unit | `private_garden` | حديقة خاصة | Private garden | residential |
| Unit | `roof` | روف | Roof | residential |
| Unit | `private_pool` | حمام سباحة خاص | Private pool | residential |
| Unit | `balcony` | بلكونة / تراس | Balcony / terrace | residential, administrative |
| Unit | `nanny_room` | غرفة مربية | Nanny's room | residential |
| Unit | `laundry_room` | غرفة غسيل | Laundry room | residential |
| Unit | `storage_room` | غرفة تخزين | Storage room | all but land |
| Unit | `kitchen_installed` | مطبخ مركّب | Kitchen installed | residential |
| Unit | `acs_installed` | تكييفات مركّبة | ACs installed | all but land |
| Unit | `central_ac` | تكييف مركزي | Central A/C | all but land |
| Unit | `smart_home` | نظام منزل ذكي | Smart home system | residential |
| Unit | `natural_gas` | غاز طبيعي | Natural gas | residential |
| Unit | `corner_unit` | وحدة ناصية | Corner unit | all |
| Unit | `private_garage` | جراج خاص | Private garage | residential |
| Unit | `parking_spot` | مكان ركن مخصص | Dedicated parking spot | all but land |
| Building | `elevator` | أسانسير | Elevator | all but land |
| Building | `backup_generator` | مولد كهرباء احتياطي | Backup generator | all but land |
| Building | `main_road_frontage` | واجهة على طريق رئيسي | Main road frontage | commercial, administrative, land |
| Compound | `security_24h` | أمن وحراسة 24 ساعة | 24-hour security | all |
| Compound | `cctv` | كاميرات مراقبة | CCTV | all |
| Compound | `shared_pool` | حمام سباحة مشترك | Shared pool | residential |
| Compound | `clubhouse` | كلوب هاوس | Clubhouse | residential |
| Compound | `gym` | جيم | Gym | residential, administrative |
| Compound | `kids_area` | منطقة ألعاب أطفال | Kids' play area | residential |
| Compound | `green_areas` | مساحات خضراء ولاندسكيب | Green areas and landscaping | all |
| Compound | `commercial_area` | منطقة تجارية داخل المشروع | Commercial area inside the project | all |
| Compound | `mosque` | مسجد | Mosque | all |
| Compound | `beach_access` | شاطئ | Beach access | residential |
| Compound | `near_services` | قريب من الخدمات | Near services | all |
| Compound | `utilities_delivered` | مرافق موصّلة | Utilities connected | land |
| View | `landscape_view` | إطلالة على اللاندسكيب | Landscape view | all but land |
| View | `pool_view` | إطلالة على حمام السباحة | Pool view | residential |
| View | `lake_view` | إطلالة على بحيرة / لاجون | Lake / lagoon view | residential |
| View | `sea_view` | إطلالة على البحر | Sea view | residential |
| View | `golf_view` | إطلالة على ملعب جولف | Golf view | residential |

Michael's "pool" is split into private and shared. Features live in a table so the admin can add or hide one
(3.7).

#### 2.2.6 After submit (admin)

Review outcome, one of:

- **Request changes:** the seller gets an e-mail with the reason per field or document; the unit returns to the seller
  as "changes requested"; resubmitting notifies the admin.
- **Reject** (reason, e-mailed).
- **Publish:** listed without the badge.
- **Publish as verified:** listed with the "verified" badge.

**Verified** is the team's optional judgement (documents fully consistent, or they inspected the unit). The admin can
add or remove it later; both are logged with a reason. Who verified and when is never shown publicly. The
opportunities page has a "verified only" filter; otherwise unverified units are ranked normally. (This settles the
badge question from the earlier review: no options needed.)

The admin can edit the market price estimate and set the "لقطة" deal tag (English label "Lokta deal", approved 2026-11-17);
both are logged.

**Default sort** on opportunities: units whose seller accepts less first (as aqarexit), then newest. The unit page
shows the lowest accepted amount when the seller opted in.

**Unit states:**

```
draft → submitted → changes_requested → submitted → … → published → reserved → sold
                  ↘ rejected            published / changes_requested → withdrawn
                                        reserved → published (deal cancelled)
```

`verified` and the "لقطة" tag are flags on a published unit, not states.

#### 2.2.7 After publishing (seller)

- My account shows each unit's state, its documents' review status and the next step.
- Withdraw at any time (reason optional); the admin is notified. While a deal is open on the unit, the button sends a
  withdrawal request that the admin handles (approved 2026-11-17, 2.2.9 point 5).
- E-mails to the seller: received · changes requested · rejected · published · verified · a deal started on your unit
  · deal completed · withdrawn. To the admin team: new unit submitted · resubmitted after changes · documents
  re-uploaded · seller withdrew a unit.

**Editing a published unit (approved 2026-11-17: tiers as below, option A):**

| Tier | Fields | What happens |
|---|---|---|
| Free | description, photos (add, remove, reorder, cover), floor plan, features, façade | live at once, logged; changed photos and descriptions go to an admin "check after edit" list, and the admin can revert |
| Review | every money field (paid to date, next due date, years left, installment amount and frequency, annual extra, overdue, maintenance, market estimate, accepts less and the lowest amount), size, garden, roof, floor, bedrooms, bathrooms, finishing, delivery status and year | saved as a pending change; the admin approves or rejects it; the unit stays live with the old values meanwhile (option A below) |
| Locked | developer, compound, area, main type and sub-type, contract number, unit number, contract year, total contract price | the seller cannot change them; the admin can (logged), or the seller withdraws and submits again |

New documents (for example new receipts) can be uploaded at any time; they are reviewed but change nothing on the
listing.

How "back to review" behaves:

| Option | Cost | Risk |
|---|---|---|
| **A. Unit stays live with the old values until the admin approves the change (approved 2026-11-17)** | one pending-changes table | buyers briefly see older figures (paid to date grows every month, so this happens often) |
| B. Unit is unpublished until the admin approves | none extra | every monthly installment update takes the unit off the market |

#### 2.2.8 Unit code and ID retention (approved 2026-11-17)

**Unit code** `LK-{area code}-{serial}`, e.g. `LK-NC-0124`; area codes live in the areas table. One global
serial (4 digits, grows past 9999), assigned at first submit; the e-mails before publishing use the serial as the
reference (`#0124`); the full code is formed at publish, when the area is certain (a seller's "other" area is mapped
by the admin first), and it never changes after that, even if the area is corrected.

**National ID retention:**

| Option | Rule | Cost | Risk |
|---|---|---|---|
| **A. 90 days (approved 2026-11-17)** | ID files deleted 90 days after the unit is sold, withdrawn or rejected; drafts never submitted lose their ID files after 180 days without activity; the record stays (type, sha256, reviewed by and when, deleted at); both periods are settings | a daily scheduled job | none known; 90 days covers a late dispute about a completed deal |
| B. 30 days | same, shorter | same | a dispute after 30 days has no ID copy |
| C. Kept until the client's lawyer sets a period | none now | ID copies pile up with no end date |

Contract, schedule, receipts and statement are kept until the client sets a period (they back the commission record).
The privacy policy (client text, section 6, row 8a) must state this rule.

#### 2.2.9 Points settled in the spec (each approved 2026-11-17)

1. **Fully paid contracts.** "paid < total" blocks a contract that is fully paid but not yet delivered, while "years
   left: 0 if finished" allows it. Rule: paid ≤ total; when paid = total, the installment fields are hidden and
   "installments finished" is shown.
2. **Overdue and the next due date.** With overdue installments the next due date can be in the past. Rule: the
   date must be in the future unless "overdue" is yes.
3. **Delivery payment.** Many Egyptian contracts have a lump sum due at delivery (دفعة الاستلام), which breaks the
   installment × installments-left warning. Rule: an optional "payment due at delivery" field on step 3, counted
   in the check and shown to buyers.
4. **Duplicate check on step 1.** The message must not reveal which unit matched; checks are rate-limited per user and
   every hit is logged for the admin.
5. **Withdrawing during an open deal** (2.2.7): a request to the admin rather than an immediate withdrawal.
6. **Contact details in the description.** Rule: phone numbers, e-mails and links are refused in the description
   (owner-only rule, no going around the platform).
7. **Photos of units under construction.** The seller may have none of the unit itself: project photos or
   renders are allowed, and each such photo carries a visible label "صورة من المشروع / Project image", set by the
   seller at upload and editable by the admin (Michael's note on the approval).
8. **Exit report before the market research.** The step 6 preview needs calculator settings, which phase 6 researches.
   Rule: the settings are loaded with clearly marked provisional values in phase 1 and researched before launch.

#### 2.2.14 Uploads, declarations and the exit report wording (decided by Michael 2026-11-18)

- **Photos (step 5):** JPG, PNG or WebP, up to 10 MB each (`upload_max_mb`), at least 800 px on the long side
  (`photo_min_px`). The server stores a WebP of at most 2000 px and strips all EXIF. HEIC photos (the iPhone default)
  are converted to JPG in the seller's browser before upload; the library loads on step 5 only.
- **Documents (step 4):** PDF, JPG or PNG up to 10 MB per file (2.2.13 point 8). Files per type per unit, as settings:
  contract 15 (`doc_max_contract`), schedule 5 (`doc_max_schedule`), receipts 30 (`doc_max_receipt`), developer
  statement 3 (`doc_max_statement`); national ID front 1 and back 1, fixed.
- **Declarations:** owner not broker, data matches the documents, terms and privacy; accepted on the first submit and
  again on every resubmit (after "changes requested", or after editing a published unit's figures). Each acceptance is
  stored with the text version, time and IP; a wording change applies to new submits only. The no-over confirmation
  stays per unit on step 1 (2.2.1).
- **Exit report wording:** every heading and explanation is a site text flagged placeholder, holding a neutral label
  and no legal or advisory sentence. While any placeholder text or provisional calculator value is used, each page
  carries a visible band "Draft: texts and rates not final". The client's texts replace them in the dashboard (PLAN 6
  rows 10 and 11).

#### 2.2.15 Upload and wizard security (Michael's rules and answers, 2026-11-18)

Michael's rules: type from the content only; photos re-encoded and the original never kept; documents outside the web
root, served only to the owner or staff, random names; nothing executable, blocked at server level too; size, count
and pixel limits before processing; PDFs checked; rate limits per user and per IP; ownership on every endpoint; tests
for each. This replaces "served only through admin-only signed routes" in 2.2.2: the owner may download their own
documents. As built (core, `app/Support/Uploads`, `app/Support/Seller`):

- **Type:** magic bytes and libmagic must agree (JPEG, PNG, WebP for photos; PDF, JPEG, PNG for documents); the name,
  extension and client Content-Type are never read. A PDF must start with `%PDF-` at byte 0.
- **Images (photos and image documents, Michael's answer):** the header is read first (no decode); over 8000 px a side
  or 25 MP (`image_max_side_px`, `image_max_mp`) or over the memory left is refused; then decoded and written as a new
  file: photos as WebP of at most 2000 px, image documents in their own format at full size. EXIF and any trailing
  bytes do not survive. The browser shrinks photos to 2560 px and scans to 4000 px before upload (web side).
- **PDFs (Michael's answers):** refused if they hold JavaScript, embedded files, file attachments, launch actions, XFA,
  rich media or embedded go-to actions, anywhere: the plain file, compressed object streams, encrypted object streams
  (decrypted in memory with the empty password: RC4-40/128, AES-128, AES-256 R5 and R6), or objects hidden in another
  stream's bytes. Refused too: a password needed to open, anything not readable with certainty, decompression over
  16 MB per object stream or 32 MB per file. Accepted with the reviewer flag `encrypted`: files that open without a
  password. The flag is never shown to the seller.
- **Storage:** everything on the private disk under 40 random hex characters; the uploaded name is kept for display
  only. A photo gets a public copy (new random name) only when its unit is published and it is not hidden; hiding
  deletes the copy. Laravel's own private-file serving is switched off.
- **Serving:** owner routes and staff routes (`view-documents`: both staff roles, every document opening logged; a
  draft's files answer "not found" to every staff role, Q26, 2026-11-28) stream
  with `nosniff`, a sandbox CSP, `no-store` and a generated file name; PDFs always as downloads.
- **Server level:** `php artisan uploads:harden` writes the `.htaccess` files (docs/DEPLOY_NOTES.md section 1).
- **Limits (Michael's answer, settings):** uploads 100 per hour per user and 200 per IP; submit 5 per user and 10 per
  IP; draft saves 120 per user; duplicate checks 20 per user. File 10 MB; counts as 2.2.14.
- **Ownership:** every seller route looks the row up by its public ID (ULID) and the owner in one query; anything else
  answers 404. Tested for each route with another seller's token, a guessed ID and a sequential number.
- **Account limits (Michael 2026-11-18):** stored uploads at most 300 MB per account, all units together
  (`upload_max_account_mb`); at most 10 open drafts per account (approved).
- **HEIC in the browser (Michael 2026-11-18):** heic-to 1.6.6 (LGPL-3.0), a separate chunk loaded only when a HEIC
  photo is picked; its licence notice and source link go in the site credits (web/THIRD_PARTY_NOTICES.md until the
  credits page exists).
- **Staff rule (Michael 2026-11-18):** documents are opened only in an up-to-date viewer; there is no antivirus on
  shared hosting (docs/ADMIN_GUIDE.md).
- **Smaller choices made while building (reversible, each a line or two):** submit also requires the no-over confirmation on record for the unit; documents can be
  uploaded while a unit is submitted, published or reserved (new receipts, 2.2.7) and then notify the team, but are
  deleted only while the steps are editable.

#### 2.2.12 Overdue installments: settlement (decided 2026-11-17)

When overdue = yes, the seller chooses `overdue_settlement`:

- `self`: the seller pays the arrears before the transfer. The amount they receive is unchanged; the review step
  and exit report say "the transfer happens after you settle the arrears (X EGP)".
- `deduct`: the arrears are deducted from the amount the buyer pays the seller; the buyer pays that part to the
  developer. **The buyer's total does not change.**

Where it shows:

- Calculator and exit report: with `deduct`, the seller's net = received − transfer fee − arrears; with `self`, the
  net is unchanged and the note above is shown.
- Unit page (public): with `deduct`, under the amount for the owner: "of which X goes to the developer to settle
  arrears" (as on the board's unit detail).
- Dashboard: shown in unit review and on the deal screens.
- Data: `units.overdue_settlement` (`self` | `deduct`, null when there are no arrears), added by a new migration in
  phase 4; the public unit resource gains it (and the whitelist test with it).

#### 2.2.13 Final board (docs/design) against this section (decided 2026-11-17)

The board in `docs/design/Lokta Blueprint Identity.dc.html` (section 07) is final. Michael's answers on where it
differed from 2.2:

1. **Description moves to step 5**, "الصور والوصف / Photos & description", as on the board.
2. **Transfer fee typed by the seller:** an optional % on step 3. If entered it applies to that unit; if not, the
   developer policy; then the global setting. The admin sees it in review and can edit it (logged). New unit field
   `transfer_fee_bp` (nullable); not public (it is the seller's cost, never in the buyer's figures).
3. **Lowest accepted amount < paid** (strictly less), as in 2.2.2.
4. **Contract date and delivery date as month + year:** new unit fields `contract_month` and `delivery_month` (1–12)
   beside the years.
5. **No separate request reference:** the confirmation and every e-mail use our unit code: `#0124` before publishing,
   `LK-xx-0124` after. Our serial has no link to the real unit number.
6. **Default sort** as in 2.2.6: sellers who accept less first, then newest.
7. **Card labels at 11px minimum** (the board's 10px labels go up to 11px).
8. **Documents:** PDF, JPG, PNG up to 10 MB per file; "Next" on step 4 stays blocked until every required file has
   finished uploading.

The home copy "we show the unit to serious investors" stays (copy only, not an investors section).

Phase 4 migration (with 2.2.12): `transfer_fee_bp`, `contract_month`, `delivery_month`, `overdue_settlement` on
`units`; `is_hidden` + `hidden_reason` on `unit_photos` (2.5).

#### 2.2.10 Not building

Construction progress %, inspection dates, per-unit reviewer names or dates, developer-approval status on the unit
page, a public revision log, architect-annotated plans, inspection report uploads, SMS or WhatsApp.

#### 2.2.11 Against the agreement (note for Michael)

- The agreement's seller line names "رفع العقد وإيصالات السداد" (contract and receipt uploads). Receipts stay
  uploadable, optional by default with a "required" setting, so the line is met.
- Clause 2 lists the site pages and says "nothing else"; a `/buyers` page (Q12) is not on that list, and clause 9
  calls any unlisted page extra work. **Michael absorbs it at no extra charge (decided 2026-11-17).**
- Nothing in the spec is on clause 9's excluded list (AI assistant, investors page, buyer alerts, units map, logo,
  social designs, ads and tracking, online payment, WhatsApp, SMS).

### 2.3 Buyer flow

**Register a budget** (login required). Fields from aqarexit's buyer form:

| Group | Fields |
|---|---|
| Capacity | Cash available now (EGP, ≥ 0), Maximum comfortable installment (EGP, ≥ 0), Installment frequency |
| Preferences | Areas (multi, up to N), Compounds (optional, multi), Unit types (multi), Target contract price / budget (optional), Minimum bedrooms (optional), Delivery: ready / under construction / either |

The budget can be edited any time; matching is done by the admin (2.4). No automatic alerts (out of scope).

**Favorites:** a heart on cards and unit pages; login asked on first use, then the favorite is saved.
"My favorites" lists them, marking units no longer available.

**Request a unit** (login required): on the unit page, "Request this unit" with: a question for the team (optional,
max 500), readiness (ready now / within 1–3 months / just looking), **fee consent** showing the exact 1% amount, then
submit. Limit: 5 open requests per buyer (Q15, decided 2026-11-17). Contact details typed into the question are
masked.

Request states: `new → contacted → matched (deal opened) | closed (reason)`.

**E-mails to the buyer:** budget saved (optional) · request received (reference) · a deal was opened with you · deal
stage changed (selected) · deal completed. **To the admin team:** new unit request · new budget registered.

### 2.4 Admin flow

| Area | What the admin does | Result |
|---|---|---|
| Units review | Open a submitted unit, check fields against documents, edit typos (logged), approve each document or ask for a replacement, then one outcome: request changes, reject, publish, publish as verified (2.2.6) | state change + e-mail to seller |
| Verification | Add or remove "verified" at any time, with a reason (2.2.6) | badge on card and page; logged |
| Market price and "لقطة" tag | Edit the seller's market estimate; set or clear the deal tag | logged |
| Pending changes | Approve or reject edits made after publishing (2.2.7) | live values updated |
| Duplicates | See blocked attempts (contract key blocks) and warnings (same contract file sha256); an admin can override a block with a reason (Q23, D113-D115) | logged |
| Compounds / developers / areas | Create, edit, merge "other" entries typed by sellers into the managed lists | compound pages fill up |
| Matching | For a unit: buyers whose budget fits (cash ≥ cash required, installment fits, area/type match), ranked; for a buyer: units that fit. Open a deal from a pair | deal created, unit `reserved` when the seller accepts (Q16) |
| Deals | Move a deal through its stages with a date and note; cancel with a reason | history, e-mails |
| Commissions | Each deal carries its commission record; mark invoiced / collected with date and reference | commission report |
| Requests and messages | Unit requests, partnership requests, contact messages: assign, note, close | |
| Content | Reports and indicators; site texts (placeholder list); calculator settings | public pages update |

**Deal stages (Q16, as recommended, decided 2026-11-17):**

```
opened (buyer + unit linked) → buyer confirmed (viewing / call done) → seller accepted
→ documents and developer approval → signing and payment → completed
                                   any stage → cancelled (reason)
```

E-mails go to both parties at: opened, developer approval obtained, completed, cancelled.

**Commission record:** deal, base amount = **total contract price** (Q3, decided 2026-11-17, as aqarexit), rate
(from settings, 1% today, frozen on the deal), amount, VAT (setting `vat_bp` = 0: the client confirmed no VAT on the
1%, decided 2026-11-17), status `expected → due (on completion) → invoiced → collected | waived (reason)`, dates,
reference, notes. The developer's transfer fee is paid by the seller to the developer and is not part of the
commission record.

**Roles (Q5, decided 2026-11-17):** `admin` (everything, settings, users) and `reviewer` (units, documents, requests,
deals; no settings, no commissions). Every write is in the activity log. The dashboard is in Arabic and English.


### 2.5 Privacy of the unit's identity, and the public fields per page (decided 2026-11-17; table approved 2026-11-18)

A buyer must never be able to find the unit or its owner and go around Lokta.

**Never public**, on any page, card, API answer, sitemap, structured data, image or e-mail to a buyer:

- the real unit number, contract number, building or block number, plot number;
- the seller's name, phone, e-mail, or any document (or its file name or path);
- an exact address or a map location;
- photo location data: EXIF is stripped on upload; in review the admin checks photos for visible building numbers,
  signs or documents and can hide a photo (logged, with a reason);
- contact details in the description: refused on the seller form, and the same check runs on the admin's edits;
- the seller's free text for "other" developer, compound or area (the admin maps it to the managed list before
  publishing);
- the seller's own transfer fee (`transfer_fee_bp`), review notes, who verified and when.

**Public:** governorate, area, district, compound, developer, type, size, floor, finishing, delivery, orientation,
features, the money figures, and our unit code.

**Enforcement:** `Unit::PRIVATE` lists the private columns; the API answers only through `UnitResource` (hand-listed
fields); `tests/Feature/Api/PrivateFieldsTest.php` fills every private column, the seller's name, phone and e-mail and
a document path with sentinel values and fails if any appears in any keyed API answer. Phase 5 adds the same scan
over the built public pages, the sitemaps and the structured data (crawler check), and phase 7 over buyer e-mails.

**Public fields, page by page** (approved by Michael 2026-11-18, with the exact floor shown on the unit page; the admin
checks photos in review for building numbers, signs or documents and can hide a photo, logged):

| Where | Fields shown |
|---|---|
| Unit card (opportunities, compound page, home "لقطات الأسبوع") | cover photo (not hidden; "Project image" label if set); unit code; main type and sub-type; size m²; orientation; title built from sub-type, bedrooms and district (e.g. "شقة 3 غرف في التجمع الخامس"); district, area; delivery month.year; contract price (gold); similar unit today (market estimate); paid to owner and remaining (dimension line, %); installment count × amount and frequency; verified badge; "لقطة" tag; "owner accepts from X" when the seller accepts less |
| Unit page | everything on the card, plus: governorate; compound and developer (linked); garden m², roof m², floor, bedrooms, bathrooms, finishing, delivery status; features; description; all photos (not hidden) and the floor plan; contract date month.year; money: contract price, paid, remaining, market estimate, installment amount, frequency, next due date, years left, the computed schedule, annual extra payment, delivery payment, maintenance due, overdue count and amount with "of which X goes to the developer to settle arrears" when the settlement is `deduct`; lowest accepted amount when opted in; the 1% fee as an amount; published date. No map: the location block names governorate, area, district, compound only |
| Opportunities filters | main type; area and district; "you pay the owner up to"; installment up to; verified only; sort |
| Compound page | compound name, developer, governorate / area / district, intro text, its unit cards |
| Developer page (partnership) | page text and the partnership form only (no unit data) |
| Sitemaps | URLs of static pages, published units (slug ends with the unit code), compounds; `lastmod` |
| Structured data | `RealEstateListing` with name (the card title), URL, images (not hidden), offer (amount to the owner, EGP), `address` with `addressRegion` (governorate) and `addressLocality` (area, district) only; never a street, building or coordinates |
| Social preview (Open Graph) | card title, unit code, cover photo |
| E-mails to a buyer | unit code, card title, compound, district / area, money figures; never seller details |
| Public API (`UnitResource`) | the unit-page fields above, as codes plus labels; phase 4 adds district, `contract_month`, `delivery_month`, `overdue_settlement` and the whitelist test with them |

### 2.6 Listings, requests and public forms (phase 5, 2026-11-22)

**Michael's answers (2026-11-22):**
- "You pay the owner up to X" compares X with the lowest amount the owner accepts: what he paid, or his lowest
  accepted amount when he opted in.
- Form limits, as settings: contact 5 per hour per IP, partnership 3 per IP, unit requests 10 per user and 20 per IP;
  messages at most 2,000 characters (`form_message_max`); the request question stays at 500. Honeypot on every form.
- Contact form: name, e-mail, mobile (optional), message. Partnership form: company, contact person, job title
  (optional), e-mail, phone, number of projects (optional), message. No automatic e-mail to the sender; a thank-you
  on screen.
- Listings: numbered pages of 24 with their own URLs, plus "show more" that adds the next page in place.

**Choices made while building (for review; each reversible in a few lines):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D21 | A unit request needs a confirmed e-mail | RUN D15 notes Q13 covers units and requests; the team answers by e-mail | 1 check |
| D22 | Sorts: suggested (2.2.6: accepts less first, then newest), least to the owner, lowest installment, newest | the board shows a sort menu without its list | 1 list |
| D23 | Listing answers are cached 60 seconds on the web | a published unit shows within a minute; every visitor shares one answer per filter set | 1 constant |
| D24 | One open request per buyer per unit; the 1% amount the buyer saw must equal today's, else the request is refused; the consent text is versioned like the declarations | a consent never attaches to a stale figure | 2 checks |
| D25 | Contact and partnership messages go to the team mailbox in full until the phase 7 inbox exists; a unit request notice carries only the reference, unit code and readiness | the team has no other way to read them yet; buyer details stay out of mail | template |
| D26 | A filled honeypot gets the same "thank you" and nothing is stored or sent | a bot learns nothing | 1 line |
| D27 | Partnership phone: an Egyptian mobile, or a landline or number abroad (7 to 15 digits); contact phone optional (Egyptian mobile) | companies often give a landline | 1 function |
| D28 | Home "لقطات الأسبوع": units with the لقطة tag; when none is tagged, the newest three under the existing "recent" text | the section is never empty while units exist | 1 query |
| D29 | The area filter takes a governorate, an area or a district, each with the levels under it | the three-level list of 3.3 | 1 function |
| D30 | A compound intro is not shown while flagged placeholder; compound pages are noindex at 0 published units (Q14) | no placeholder text in front of visitors on a page meant to rank | 1 condition |
| D31 | The unit page's heart does not look up whether the unit is already saved (saving twice is harmless) | the page stays shared and cached | a session read |
| D32 | The request form shows on published units only; a reserved unit shows "a deal is open" | a reserved unit is in a deal (Q16) | 1 condition |
| D33 | `UnitCode` forms the code and slug (2.2.8, 5.2) for phase 7 to use at publish; SampleSeeder publishes 12 invented units, scratch and test only | the pages can be seen and tested before phase 7 | none needed |
| D34 | Filter amounts are fixed steps (to owner 0.5 to 5 million; installment 25,000 to 250,000) | a select works without JavaScript | 2 lists |
| D35 | The card shows district then area, and the title "type N rooms in place" (2.5) | the board's card | lang lines |
| D36 | The structured data offer is the amount the owner asks (paid), as 2.5 says "amount to the owner" | 2.5 | 1 field |

**Choices made while fixing the audit of 2026-11-22 (Michael's decisions 1 to 8 of 2026-11-23; for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D37 | The visitor's address is the entry the host's proxy appends to X-Forwarded-For (right-most; `TRUSTED_PROXY_HOPS`, default 1); a short or malformed list counts as the Next server's own address | the first entry is whatever the visitor sends (H1); failing to the shared address is stricter, never looser | 1 helper |
| D38 | Sign-in lock (decision 1A): 20 failures within 60 minutes from any address lock the e-mail for 15 minutes, even for the right password; unknown e-mails lock the same way without a mail; a password reset lifts the lock; all three values are settings | the lock must not reveal which accounts exist, and the owner always has a way back in | 3 settings |
| D39 | PDFs (decision 2A): an open action may only show a page (destination, go-to or named page); remote go-to, form submission, data import, media, sound and additional actions are refused anywhere; a link must be http, https or mailto; an open action we cannot follow is refused as unsupported | contracts never need these; "we cannot read it with certainty" was already the rule | 1 list |
| D40 | Typed developer and compound names are matched to the lists after dropping company words (Developments, Group, شركة, للتطوير العقاري ...); two entries with the same name are never guessed between | decision 3A; a wrong match would block an honest seller | 1 word list |
| D41 | A pending change that an edit puts back to the live values is marked `withdrawn` (a fourth state next to pending, approved, rejected) | the team should not review a change that no longer exists; the history stays | 1 state |
| D42 | A next due date that passed after publishing does not block a live edit; a newly entered date must still lie ahead | M6; time passing is not the seller's mistake | 1 parameter |
| D43 | Contact details: text is NFKC-normalised, invisible characters dropped, a letter O inside a digit run read as 0, a mobile without its 0 caught unless written as a grouped amount; social handles caught; numbers spelled in words stay with the review | M7 without refusing prices such as 1,000,000,000 | 1 class |
| D44 | Request references are "R-" plus six random characters of the public id | L3: a running number shows the site's volume | 1 line |
| D45 | Account writes (profile, favorites, budget): 120 per user per hour (`rl_account_write_user`) | L4: far above a person, low for a script | 1 setting |
| D46 | Core answers no cross-origin request at all | L7: only the Next server calls core | config/cors.php |
| D47 | Security headers on both apps: frame protection (X-Frame-Options and CSP frame-ancestors), nosniff, strict-origin-when-cross-origin, a Permissions-Policy turning off camera, microphone, location, payment and USB, COOP same-origin, HSTS one year in production without subdomains | decision 7A; subdomains stay out of HSTS because the host's mail and panel subdomains are not ours | 2 lists |
| D48 | Money is set in Alexandria with tabular figures; IBM Plex Mono stays for codes, dates in tables and dimension-line annotations; the contract price on the unit page is 42 px gold (32 px under 640 px) | tokens: mono for annotations only; decision 5/6 "price typography" | classes |
| D49 | Stamp "LOKTA" text at 11 px (token minimum) instead of the board's 10 px; the menu arrow is a drawn chevron, not a 10 px glyph | decision 5: what reads best at real size | 2 classes |
| D50 | The loading line is only on /opportunities: a loading boundary higher up made unknown pages answer 200 instead of 404 | a real 404 status matters for search engines and for monitoring | 1 file |
| D51 | The phone request bar shows "you pay the owner now", the amount, "accepts from" when set, and opens the request form in place | board 06.4; the amount the buyer acts on is the paid amount, not the contract price | 1 block |

**Choices made while building the three approved layouts (Michael 2026-11-24; for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D52 | The seller form hides the site header and footer with CSS (`body:has([data-wizard])`) instead of a second route layout; the wizard bar carries its own skip link | no page moves between folders; the site chrome still renders for every other page | 1 CSS rule |
| D53 | Filters apply on change on wide screens; on phones the fields behind "تصفية" wait for "اعرض النتائج" (type and sort apply at once); without JavaScript a button submits | a phone picker should not reload the page at each tap | 1 handler |
| D54 | The phone filter panel opens with a CSS-only toggle (a checkbox without a name), so it works without JavaScript and never flashes | no layout jump on load | 1 input |
| D55 | The week's لقطة is the first deal-tagged unit, shown wide on page 1 of the plain list and left out of the grid below it | the same unit twice on one screen reads as a mistake | 1 filter |
| D56 | The filter address carries only what is set (no empty fields, no default sort); fields are re-enabled when the page comes back from the history | clean, shareable addresses | 1 rule |
| D57 | Gallery viewer: a native modal dialog (Escape closes, focus returns to the picture), arrows follow the reading direction, the floor plan last; without JavaScript each picture links to its file | the platform does focus and Escape right; nothing extra to maintain | 1 component |

**Second security pass fixes (Michael 2026-11-24, decision A; for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D58 | Staff sign-in gets the public account-wide lock with the same three settings but its own counters; an active staff member is e-mailed (template admin.login_locked, link to the dashboard sign-in page); unknown and switched-off accounts lock without a mail; the lock ends only when its time runs out (staff have no password reset) | staff can open national ID copies; one e-mail on both sides must not let a public lock block a staff member or the reverse | 1 guard scope |
| D59 | Every call to core builds its address in one helper (`coreUrl`) that turns any language value other than "en" into Arabic | server actions take the language from the browser; nothing can be added to core's query through it | 1 helper |

**Phase 6, tools (plan approved 2026-11-24 with J1-J12; values answered by the client 2026-11-25; for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D60 | The numbers stay in `settings`; `market_values` holds per value the date checked, an internal note and the client's confirmation; `market_value_sources` the sources (internal, J10); `config/market_values.php` groups the settings of each value. Confirming a value clears the provisional flag of its settings; switching it off sets it again | one place for each number (typed, validated, logged); sources never travel with a setting the public API reads | 1 migration |
| D61 | Client 2026-11-25 (relayed by Michael), loaded as confirmed: cancellation 15% of the total price, one value (min = max); refund in one payment (new rule `lump`); transfer fee a fixed EGP 50,000 (`transfer_fee_mode` = fixed); late-payment penalty 1% of each late installment, charged once, line on; maintenance deposit moves to the buyer (a yes/no setting shown as a note). The 5% transfer fee loaded earlier the same day is replaced; the 1-5% and 8-10% research ranges were dropped from settings and stay in the register | the client's answers replace the research starting points | settings |
| D62 | The late-payment penalty applies on both exits (Michael 2026-11-25): it lowers the refund on a cancellation, and on a transfer it is settled with the arrears (deducted from the proceeds, or included in what the seller settles first). 1% of each late installment equals 1% of the overdue amount, so the formula keeps one share of `overdue_amount` | the penalty is owed to the developer either way | 2 lines in ExitCalculator |
| D63 | A seller's own transfer fee in step 3 is a share or an amount, never both (new private column `units.transfer_fee_fixed`; "not sure" keeps the default); edits after publishing wait for review like the share (Michael 2026-11-25) | most developers charge a fixed amount | 1 migration, step 3 |
| D64 | The 50% deep-loss line (a display threshold, J6) and the discount rate while the present-value line is off never mark figures provisional; the exit report band reads "texts and rates not final" only while a rate the figures use is provisional, "texts not final" while only placeholder texts remain (Michael 2026-11-25) | every value the client answered is confirmed; placeholder texts keep the band | 1 list, 1 site text |
| D65 | A developer policy applies only when the client approved it and the developer is active (J3); only then does the public calculator list that developer. A policy's own share or amount carries its method, whatever the market default | J3; a policy giving 2% must not be ignored because the market default is a fixed amount | scope |
| D66 | Public calculator: two tabs as links (`?tab=buyer`), forms post to server actions, so both work without JavaScript; core computes, stores nothing (J12) and limits 60 calculations per address and hour (`rl_calculator_ip`, Michael 2026-11-25). Overdue installments on the seller tab are paid from the proceeds (the public calculator has no settlement choice). The years-paid field shows only while the refund rule follows the payment period | J12; the wizard keeps the choice | 1 route |
| D67 | Public values list (calculator and reports): each value in words with "checked <month year>", "provisional" or "under review" (12 months, J8); never a source, link, note or unapproved developer name (J10, J3). The reports page shows the client's indicators only once one is published (J9); their source stays internal | J8-J10 | 1 component |

**Decisions after Phase 6 (Michael 2026-11-25, after the Phase 6 commit a530e12; recorded only, nothing built yet;
to build in the next session):**

- K1, areas: the client approves the list in 3.3 as it is. One change: wherever governorates are offered as a
  choice (seller wizard, the listing filters, the dashboard), they are shown as a single vertical list, one under
  the other. Michael 2026-11-26: the wizard and filter dropdowns already list them one under the other and stay;
  the buyer budget form goes to one column; the dashboard's area screens (Phase 7) follow the same rule.
- K2, legal notes from the research: the client raised no objection, so they are treated as approved: a full
  refund when the developer is at fault, and no automatic cancellation once 75% of the price is paid. Texts may
  now rely on them (the legal texts still go to legal review, K7).
- K3, deep-loss warning: the threshold changes from 50% to 25% (`deep_loss_ratio_bp` 2500), confirmed by Michael,
  dated 2026-11-25; it stays editable in the dashboard (J6). Replaces the 50% line of D64.
- K4, maintenance deposit: shown as confirmed with the wording "usually 8% to 10% of the unit price, moves to the
  buyer with the transfer". Replaces the note-only wording of D61; the 8-10% range is now public.
- K5, transfer conditions (V5): one line in the calculator and in the wizard's transfer-fee area (step 3) telling
  the seller that some developers set conditions before approving a transfer, and to check with their developer.
- K6, developers: no developer names on the public site. Developer policies stay internal. Replaces the public
  naming in J3 and D65 (an approved developer listed in the public calculator). Michael 2026-11-26, answer B: the
  public calculator uses the market values only; an approved developer policy applies in the seller wizard (when
  the seller picks their developer, the figures follow that policy, and no page shows the developer's name next to
  them) and in the dashboard. Scope (Michael 2026-11-26): policies only; unit cards, unit and compound pages, the
  filters and structured data keep the developer name as decided in 2.5.
- K7, texts: every placeholder text is written by us, in Arabic and English, in the next session; the client
  reviews later. The legal ones (disclaimer, terms, privacy, fee consent: PLAN 6 rows 6, 7, 8a, 9, 10) are marked
  "awaiting legal review" for Eng. Enas before launch. Michael 2026-11-26: row 8 (seller notices and declarations)
  is marked "awaiting legal review" too. Scope (Michael 2026-11-26): the site texts (the dashboard's placeholder
  list); e-mail and interface messages are only corrected where they still say "placeholder" or promise what PLAN
  does not support. Compound intros only for compounds in the data. The About page uses what exists for now (PLAN
  facts and the founders' paragraph on the home page); the client's founders' bios and platform story, sent at the
  start, come from Michael next and replace it. Michael pasted them the same day; the About page is built from them.
- About page and exit report band (Michael 2026-11-26, on the K1-K7 report):
  - The About page keeps the client's wording exactly as they wrote it; none of our suggested rewrites (the
    sentences that read as promises are the client's text and the client's call). Only spelling, punctuation and
    spacing typos are fixed; "تطلبتهم" reads "متطلباتهم". The page is marked as the client's own text (`client`),
    not "awaiting legal review".
  - Eng. Enas's story is in the feminine throughout ("كنت مؤمنة", "أنا مؤمنة", "كنت عايزة"); nothing else changes.
    Her role caption on the About page is "الشريكة المحامية". On the home page too (Michael 2026-11-26): her
    portrait caption reads "الشريكة المحامية" and the review table line "بإشراف الشريكة المحامية"; the English
    ("Lawyer partner", "Led by our lawyer partner") carries no gender and stays.
  - Everywhere a text refers to Eng. Enas it is in the feminine (Michael 2026-11-26): the home review paragraph reads
    "ومحامية تحوّلت لمستثمرة عقارية" and the menu hint under About "المعماري والمحامية اللي ورا لقطة."; nothing
    else changes. The design board in docs/design (a reference file, not on the site) is left as it was.
  - The English of the About page follows the Arabic and stays marked as our draft for the client to review.
  - Exit report band: answer A. "Draft: texts not final" stays on the PDF until Eng. Enas has reviewed the exit report
    disclaimer (D69).

**K1-K7 built (2026-11-26; choices for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D68 | Site text states in `site_texts.source`: `placeholder`, `ours`, `legal_review`, `client`; `is_placeholder` is true for placeholders only. The seeder writes our rows as `ours`, the rows marked legal (PLAN 6 rows 6, 7, 8, 8a, 9, 10, FAQ pair 10) as `legal_review`, the About page (the client's own text, Michael 2026-11-26) as `client` | the dashboard and the PDF band need to tell "written, client to review" from "waiting for the lawyer" | 1 enum, seeder |
| D69 | The exit report band counts a text awaiting legal review as not final: today only the exit report disclaimer (row 10) keeps "Draft: texts not final" on. Michael 2026-11-26, answer A: the band stays until Eng. Enas has reviewed the disclaimer | his decision | 1 method (`ExitReportPdf::textsNotFinal`) |
| D70 | A site text body may carry structure as plain text: "## " a heading, lines starting "1. " or "- " a list, "**lead:**" a bold lead; rendered as React elements, never as HTML (`web/src/lib/blocks.ts`) | the legal pages and the About page need headings and lists, and the client edits plain text in the dashboard | 1 function |
| D71 | The deposit range is two settings (`maintenance_deposit_min_bp` 800, `maintenance_deposit_max_bp` 1000) in the maintenance value, a pair the editor checks like the cancellation range | the client may change the range; K4's wording reads from it | 2 settings |
| D72 | The dashboard overview shows the site texts by state and lists every text awaiting legal review (key and where it is used); the site texts editor stays a later screen | "mark the legal texts in the dashboard" without building the editor now | 1 card |
| D73 | The public calculator ignores a developer field and answers without `policy` (K6); the market-values answer has no `developers` list. Developer policies still apply to a seller's own unit in the wizard and the exit report, which stay private to the seller | K6 answer B | 1 route |

### 2.7 Dashboard operations (phase 7; plan approved by Michael 2026-11-27)

Parts, built in this order, each ending with the checks, a browser run (Arabic and English, 1280 and 390), a pause
save and a commit script rehearsed on a throwaway clone: 7.1 staff and safety; 7.2 unit review and publishing; 7.3
after publishing; 7.4 buyers (users, budgets, matching, the request inbox); 7.5 deals and commissions; 7.6 inboxes and
content (contact and partnership inboxes, areas, compounds, developers, site texts); 7.7 closing pass (the privacy scan
over buyer e-mails, a security review of every phase 7 route, docs).

Every new route checks the staff role on the server, and every staff write is in the activity log. Two roles (Q5):
admin and reviewer. Design: the dashboard shell copied from Watchizer (section 9) in the Lokta tokens; a unit's
history and a deal's stages read as a drawing's revision block.

**Michael's decisions (2026-11-27):**

| # | Decision |
|---|---|
| G1 | Only an admin publishes a unit as verified or turns "verified" on or off. |
| G2 | National ID copies: both roles while the unit is under review (submitted, changes requested) or in an open deal; admin only otherwise. Every opening is logged. |
| G3 | A figure the team changes during review needs a reason; it is logged and shown to the seller in "My account". |
| G4 | Sellers and buyers: view, plus an admin-only suspend with a reason that blocks sign-in and takes the person's units off the site; logged and reversible. |
| G5 | The team e-mail for a contact or partnership message keeps the full message and the sender's details (name, e-mail, phone, message), as today. Handled messages are deleted after 12 months (a setting). |
| G6 | CSV exports, admin only: deals, commissions, requests, buyers, sellers and units, with every data field. Document files and national ID copies are files, not fields, and stay out. Every export is logged with who and when. |
| G7 | The commission uses the exact amount the buyer consented to on the request; a deal opened without a request uses the rate on the day it opens. |
| G8 | Commissions are recorded only: status and reference; no invoice document, no part-payments. |
| G9 | Matching, cash needed: the amount to the owner (the lowest accepted amount when the seller opted in, otherwise what was paid) plus the 1% due on completion. |
| G10 | Matching: cash, installment (both as a monthly figure), type and area (an area includes its districts) must fit; compound, bedrooms, delivery and target price rank the results. |
| G11 | One open deal per unit; other interested buyers wait as requests. |
| G12 | When a unit is sold, the other open requests on it close as "unit sold" and each buyer gets a short e-mail. |
| G13 | Staff passwords: each staff member changes their own (with the current one); an admin can send a one-use set-password link by e-mail (60 minutes) for a forgotten password; no one types another person's password; a change signs that person out everywhere. |
| G14 | New staff are invited from the dashboard with the same link; `admin:create` stays for the first admin. |
| G15 | A pending figure change: the seller is e-mailed when it is rejected (with the reason); an approval shows in "My account". |
| G16 | Areas, compounds and developers are added and edited by an admin; a reviewer maps a seller's "other" entry to an existing one during review. An area code never changes once a unit uses it. |
| G17 | "Check after edit": a description can be put back from the log; a changed photo can only be hidden. |
| G18 | A deal moves forward one stage at a time, or back one with a note; cancelled at any stage with a reason; completed is final. |
| G19 | The "after review" exit report is attached to the "published" e-mail and stays downloadable in "My account". |
| G20 | We write the new e-mails in Arabic and English, marked as ours for the client to review. |

No one can switch off or demote themselves, or the last active admin.

**Part 7.1 built (2026-11-27; choices for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D74 | Set-password links in their own table (`admin_password_links`): only the sha256 of a 64-hex token is stored, one use, 60 minutes; a new link ends the earlier ones; switching an account off ends its links. The page shows one neutral message for a wrong, used or expired link, and ten bad links an hour pause an address | a leaked database row cannot be used as a link; nobody can tell whether an e-mail is staff | 1 table |
| D75 | "Signed out everywhere" by a mark in each session: the staff id plus an HMAC of the password hash, written at sign-in and checked on every request; a new password changes it, so every other session ends on its next request (the person's own session gets the new mark) | works with the database sessions as they are, no session table scan | 1 middleware |
| D76 | A changed password needs at least 12 characters (as `admin:create`); five wrong current passwords in ten minutes pause "My account" | the same floor for every way a staff password is set | 1 constant |
| D77 | Staff accounts are never deleted, only switched off; the staff history shows the last ten events per person, sign-ins left out | the activity log keeps pointing at the person | 1 query |
| D78 | Security tests for every later part: RoutePermissionTest fails on any signed-in dashboard route without a `can:` ability unless it is on the short list open to both roles (overview, sign-out, own account); LogCoverageTest makes every model either log itself or say which named log lines cover it | a new screen cannot slip in unchecked or unlogged | 2 tests |

**Part 7.2 built (2026-11-28, unattended run; choices for review; open questions Q23 and Q24 in 8.2):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D79 | The team corrects figures (G3) only while the unit waits for review: every review-tier field of 2.2.7, the total price and the description, checked by the seller's own step rules; after publishing only the market estimate (2.2.6), the rest is part 7.3. Contract and unit numbers are never corrected by the team (they make the duplicate keys): a wrong number goes back to the seller with "request changes" | a corrected figure must pass the same checks as the seller's; changing a key field from the dashboard could slip a duplicate past the block | 1 list |
| D80 | "Publish" opens only when: developer, compound and area are mapped to the lists and the area has a code (2.2.8), steps 1-5 are complete, each required document is approved, no document waits for review or for a clearer copy, and one photo is not hidden. The screen lists what is missing | Q10: documents before publishing; a unit code needs a mapped area | 1 method (`publishBlockers`) |
| D81 | Publishing forms the code and slug, gives every photo that is not hidden (the floor plan too) its public copy, and makes the "after review" exit report in both languages; the seller's language is attached to the e-mail (G19) | 2.2.8, 2.2.15, Q8 | 1 method |
| D82 | G2 in one place (`DocumentAccess`): a reviewer opens national ID copies while the unit is submitted, back with the seller, or reserved (part 7.5 adds any open deal); an admin always, until the copy is purged. A refused opening is logged as `document.view_refused` | every attempt on an ID copy should leave a trace, not only the successful ones | 1 class |
| D83 | The "لقطة" deal tag: both roles, logged, reason optional. "Verified" switched on e-mails the seller; switched off sends nothing (the reason stays in the history) | 2.2.6 lists a "verified" e-mail only; losing the badge needs a conversation, not a form mail | 1 condition |
| D84 | Mapping a seller's "other" place (G16): both roles, only while the unit waits for review; the contract keys are worked out again, and a mapping that makes the unit match another active unit is refused, naming that unit to the team | the duplicate block must hold after mapping too | 1 check |
| D85 | Reject works from "submitted" and "changes requested", releases the contract keys and sets `rejected_at`, which starts the ID retention clock (2.2.8) | a seller who never answers a change request can be closed | 1 list |
| D86 | Request changes: a reason (required), up to 20 notes on named fields, and every document marked "clearer copy" listed with its note; the seller sees them above the wizard step and in the e-mail | 2.2.6 "reason per field or document" | 1 form |
| D87 | Drafts never open in the dashboard (404) and are not in the queue | a draft is the seller's work in progress; nothing in it is for review yet | 1 check |
| D88 | Field names for staff, the seller's "changed by the team" list and the e-mails are the wizard's own words, copied into core (`seller.field_labels`) | one name per field everywhere | lang lines |
| D89 | (Changed by Michael's answer to Q24, 2026-11-28: admin only, D116.) A withdrawal request (reserved unit) is decided by either role: approved = withdrawn as if the seller did it (keys released, photos off the site, waiting changes closed, "withdrawn" e-mail); declined needs a reason, e-mailed to the seller. Part 7.5 adds closing the deal (Q24) | 2.2.7 "a request that the admin handles" | 1 route |

**Part 7.3 built (2026-11-28, unattended run; choices for review; open question Q25 in 8.2):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D90 | A figure change sent after publishing is approved or rejected whole, by either role. Approving runs the seller's step-2 and step-3 rules again on the live unit with the change; a change that no longer passes cannot be approved and must be rejected with a reason | the live unit may have moved since the seller sent it (market estimate corrected by the team, time passing) | 1 check |
| D91 | An approval sends no e-mail; My account shows the last decision with the fields and the Cairo date (G15). A rejection e-mails the reason and each field as old → new | G15 | template |
| D92 | "Check after edit" lists the seller's free edits since the team last marked the unit checked (description and feature edits, photo uploads, deletions and reorders). "Put this description back" takes the text from that edit's own log line, on the same unit only, and runs the contact-details check again; a photo is hidden from the unit screen (G17). "Mark as checked" ends the list entry, logged | G17; a text taken from the log must pass today's rules | 1 class |
| D93 | Documents a seller adds after publishing are listed on the same screen until they are reviewed on the unit screen | they change nothing on the listing (2.2.7) but must not be forgotten | 1 query |

**Part 7.4 built (2026-11-28, unattended run; choices for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D94 | A suspension (G4) keeps each unit's state and sets `units.held_at`; every public query reads it (`Unit::scopePublic` for open units, `Unit::scopeListed` for listings, compound pages and new requests), and the public photo copies are removed. Lifting clears it and puts the photos back. Staff still open the unit | "reversible": lifting must restore the units exactly as they were, a deal included | 1 migration, 2 scopes |
| D95 | Sign-in of a suspended account is refused with a plain message, and only after the right password, so the message reveals nothing to someone guessing; every token is revoked at suspension. Lifting needs a reason too; both are admin only, on their own routes (`can:suspend-users`) | G4 | 1 check |
| D96 | Matching (G9, G10): cash needed = the amount to the owner + the 1% as the request consent computes it (`UnitFacts::buyerFee`); a monthly figure = amount × payments a year ÷ 12, rounded; a fully paid contract owes no installment; a budget with no types or areas accepts any. Ranking points: wanted compound 3, enough bedrooms 2, delivery as wanted 2 ("either" scores none), within the target price 2; ties go to the newest. A seller is never matched with their own unit; suspended buyers are left out; the best 50 are shown | G10 lists the ranking fields, not their weights | 1 class |
| D97 | Request inbox (both roles): assign to an active staff member, a team note never shown to the buyer, "contacted" from new only, "close" needs a reason and sends nothing to the buyer (2.3 lists no such e-mail); "matched" is set when a deal opens (part 7.5). New columns `unit_requests.assigned_to` and `staff_note` | PLAN 2.4 "assign, note, close" | 1 migration |
| D98 | Sellers and buyers: drafts are not counted as units (shown as a separate count); the person's history shows the account's own log lines (registered, e-mail confirmed, profile, password reset, sign-in locks, suspension) | a draft is the seller's work in progress (D87) | 1 query |

**Part 7.5 built (2026-11-28, unattended run; choices for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D99 | G11 is held by the database: `deals.open_unit_id` is filled only while the deal is open and is unique, so two staff opening at once cannot both succeed. A deal opens only on a published unit that is on the site, never for its seller or a suspended account, from a request (the request becomes "matched") or from a matching pair (both roles) | the same pattern as the active contract keys | 1 column |
| D100 | The unit follows its deal: reserved from "seller accepted" to "signing and payment" (Q16); a step back before the acceptance or a cancellation puts it back on the market; completion makes it sold (sold date, contract keys released, public photos removed, waiting figure changes closed) | Q16, 2.2.6 states | 1 method |
| D101 | The commission is written when the deal opens (G7): the request's exact consent amount and rate, or today's `buyer_fee_bp` × total price without a request; VAT at `vat_bp` (0). Expected → due at completion; a cancelled deal's commission becomes "waived: deal cancelled". An admin moves it due → invoiced → collected (a date and a reference each) or waives it with a reason; nothing else (G8). A reviewer sees no commission figures | G7, G8; 2.4 roles | 1 table |
| D102 | E-mails to both parties (template `deal.notice`) at opened, developer approval obtained (the move into "signing and payment"), completed and cancelled; a buyer's e-mail names the unit by code, card title, compound and area only (PLAN 2.5), a seller's by code; neither carries the other party's details. Other buyers get `buyer.request_closed_sold` when the unit sells (G12) | 2.3, 2.4, 2.5 | templates |
| D103 | A cancelled deal puts its request back to "contacted" so the team follows up; other requests on the unit stay open during a deal (G11) and close as "unit sold" only at completion (G12) | the buyer of a cancelled deal may still want a unit | 1 line |
| D104 | Any open deal, not only a reserved unit, turns the seller's withdrawal into a request to the team (2.2.7 "while a deal is open"); approving the request cancels the deal first, with the team's reason or "the seller withdrew" | before this part a seller could withdraw a published unit at once while an early-stage deal was open on it | 1 condition |
| D105 | Arrows in a history line point to where the deal went in each reading direction (← in Arabic, → in English); note and event text in the revision block are isolated so an English note reads right in an Arabic table | found in the browser run | 1 line |

**Part 7.6 built (2026-11-28, unattended run; choices for review):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D106 | Contact and partnership inboxes (both roles): read, a team note, "handled" (who and when) or reopen. `messages:purge` runs daily at 04:15 Cairo and deletes messages handled more than `handled_message_retention_months` (12) ago; messages never handled are kept; each run logs the counts, never the contents; `--dry-run` counts only (G5) | G5 | 1 command, 1 setting |
| D107 | Areas, compounds and developers: both roles see them, an admin adds and edits (`can:manage-lists`). Nothing is deleted, only hidden from sellers. A slug is made from the English name when the entry is created and never changes (public links). An area's code (2 to 4 letters, unique) is fixed once a sent unit uses the area or a district under it (G16); an area never moves to another parent | G16; a moved area would change what its units mean | 1 controller |
| D108 | A compound intro written in the dashboard shows on the public compound page only when both languages are filled; otherwise it stays flagged as a placeholder (D30) | D30 | 1 line |
| D109 | Site texts (admin): Arabic, English and the state, chosen on each save; `is_placeholder` follows the state; plain text with the D70 marks only; the model logs before and after | K7, D68 | 1 form |
| D110 | CSV exports (G6, admin): each of the five lists exports what it shows (search and filters) with every data field: units with every column except the duplicate keys and the public id, plus the seller's details and the place names; sellers and buyers are one export of Sellers and buyers (filter Sellers or Buyers) with their budgets; deals, commissions and requests in full. No document files. Column names in the dashboard's language, choices as codes, times in Cairo time; the copied CSV guard against formula injection stays. Every export is logged as `export.csv` with the list, the filters, the search and the row count | G6 | 1 class |
| D111 | Export file names carry Cairo time (they carried UTC) | the Cairo-time rule | 1 line |

**Part 7.7 (2026-11-28, unattended run; closing pass; open question Q26 in 8.2):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D112 | The privacy scan over buyer e-mails (2.5) drives the real routes (two buyers' requests, a deal taken through every e-mailing stage, a cancelled deal, a sale closing the other request) on a unit filled with sentinels in every private column, its seller, a document and a staff name; every e-mail a buyer got is rendered with its subject in its language and must hold none of them, and its payload must hold none either. The seller's deal e-mails must hold none of the buyer's details (`tests/Feature/Api/BuyerMailPrivacyTest.php`) | a template change that leaks a field fails the suite | 1 test |

**Michael's morning review (2026-11-28):** D79 to D112 accepted as built, the matching weights in D96 included. Answers
to Q23-Q26 are in 8.2. Build choices for Q23, Q24 and Q26:

| # | Choice | Why | Reversing |
|---|---|---|---|
| D113 | Duplicate override (Q23): one record per blocked unit and the unit it matched (`duplicate_overrides`, unique pair: attempt, unit, matched unit, reason, admin, time). Only an admin (new ability `override-duplicates`), with a reason of 3 to 500 characters, logged as `duplicate.overridden` on the blocked unit (who, when, the attempt, the matched unit, the key). Allowed only on a blocked attempt whose unit is a draft or back with the seller and whose matched unit still exists. Not lifted from the dashboard | Michael's answer to Q23 | 1 migration |
| D114 | The override excuses only the unit that was matched: any other active unit holding the same contract still blocks. A unit with an override stores its active keys with a `#u<id>` suffix, so both units can be active under the unique columns, and every key check compares by prefix, so a third listing of that contract is still blocked by either unit (seller checks, submit, and the team's place mapping) | one guard against the same contract listed twice stays in force | 1 class |
| D115 | The seller is told nothing new: no e-mail and no new text. The block message already says "contact us", and the team answers in that conversation. No seller answer carries anything about overrides or the matched unit. Both roles see the override (who, when, reason) on the duplicates screen and the unit screen | Q23: "the seller is never told which unit matched"; no new client text | 1 screen line |
| D116 | Withdrawal requests during a deal (Q24): a new admin-only ability `decide-withdrawals` on the route; the reviewer still sees the request, with "waiting for an admin" | Michael's answer to Q24 | 1 route |
| D117 | A draft's files (Q26): every staff role gets "not found" for a draft's documents and photos, before any other check. A refused document is logged as `document.view_refused` with `draft: true`; photo openings were never logged and still are not. The seller's own file routes are unchanged | Michael's answer to Q26 | 2 lines |

### 2.8 English, SEO and quality (phase 8; plan approved by Michael 2026-11-28)

Parts, built in this order, each ending with the checks, a browser run (Arabic and English, 1280 and 390), a pause
save and a commit script chained after the previous one and rehearsed on a throwaway clone: 8.1 baseline and tools
(own crawler, page weight, load time on simulated 4G, Lighthouse); 8.2 English review (site, dashboard, e-mails, exit
report); 8.3 page weight (text catalogue per page); 8.4 SEO; 8.5 images and fonts; 8.6 accessibility (site and
dashboard); 8.7 Content Security Policy (site, dashboard, API); 8.8 closing pass against the baseline and the budgets.
Basic SEO only, as agreed: no blog, no IndexNow, no analytics or pixels.

Michael's answers (2026-11-28): all A.

| # | Decision |
|---|---|
| H1 | Indexing is an environment flag, off by default, switched on only in production at launch (a Phase 9 step) |
| H2 | Filtered and sorted listing pages: `noindex, follow` with a canonical to the clean page, not blocked in robots.txt; numbered pages stay indexable and self-canonical (changes 5.2 point 4) |
| H3 | Open Graph: one static branded image per language; unit pages use their first public photo, compound pages the project image |
| H4 | Organization markup now with the name in both languages, the site address (URL) and the logo; phone, postal address, legal name and founding year when the client supplies them (section 6 rows 15, 16) |
| H5 | The unit markup's Offer price stays the paid amount (what the buyer pays the seller, shown on the page) |
| H6 | No llms.txt now |
| H7 | Client texts whose English is our translation: literal phrasing fixed in our English only, the Arabic never touched, every change listed for the client |
| H8 | Texts awaiting legal review: English problems listed for Eng. Enas, nothing changed |
| H9 | Meta descriptions written by us in both languages in the message files, marked ours for the client to review |
| H10 | CSP: cached public pages get a strict policy with scripts from the site itself plus Next's inline start-up scripts; pages built per request (account, selling, sign-in) and the dashboard get per-request nonces |
| H11 | The CSP is enforced at launch, after a local sweep shows nothing blocked on any page |
| H12 | WCAG 2.2 AA; a failing colour token gets the smallest change that passes, before and after in the report |
| H13 | Touch targets at least 24 px everywhere, 44 px for main actions and navigation on phones |
| H14 | Targets (local production builds, Lighthouse median of 3): performance desktop 95+, mobile 85+; accessibility 100 (95 at least); best practices 95+; SEO 100 (indexing switched on locally); HTML 60 KB or less compressed; first-load JS 200 KB or less compressed; mobile first view 500 KB or less (unit page 700 KB); simulated 4G: LCP 2.5 s or less, CLS 0.1 or less, TBT 200 ms or less |
| H15 | Lighthouse 12 from npm in a scratch folder outside the repository |

**Part 8.1 (2026-11-28; baseline and tools):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D118 | Our crawler in the repository (`scripts/seo/crawl.mjs`): GET only, same origin, paced, one retry, an honest user agent, no cookies. Seeds: both home pages and the sitemaps; follows the links in the server HTML. Per page PASS/FAIL: status, lang and dir, title (60 characters at most, unique), one h1, valid structured data; indexable pages: description (50 to 165 characters), self canonical, the three hreflang links (reciprocal), Open Graph; private pages: noindex; filtered pages: `noindex, follow` and a canonical to the clean page (H2). `--expect-index` fails a noindex public page (after launch, H1) | reused for the live checks in phase 9 (handover 6, 8) | 1 file |
| D119 | Measuring: local production builds (core on 8061, the site built and started without a host flag), cold cache, one page at a time. Weight and load time by our own headless Chrome script (desktop 1280 unthrottled; mobile 390 with Lighthouse's slow 4G and a 4x slower CPU: LCP, CLS, TBT as long tasks after the first paint); Lighthouse 12 median of 3 per page and form. Scripts and results in the pause folders, outside the repository (handover 5.4) | numbers that compare like with like | none |

**Part 8.2 (2026-11-28; English review, register `docs/ENGLISH_REVIEW_2026-11-28.md`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D120 | The Egyptian market word "over" (a price above what the owner paid) becomes "markup" in every text of ours and in our English of the client's texts (H7); the legal texts keep it and are listed for Eng. Enas (H8). «» quotation marks become "" in English | the site already said "No markup"; English readers do not know "over" | text only |
| D121 | Site-text changes go into the seed data (`database/data/site_texts*.php`); the seeder only adds rows, so scratch's existing rows got the same English changes by a script that touches a row only while it still holds the old wording. The first production deploy seeds fresh, so no deploy step | the seeder never overwrites a text someone may have edited (K7) | 1 script on scratch |
| D122 | Exit report: English turns standard Latin ligatures off (they had no text mapping, so "Difference" copied as "Dierence", PLAN 4.4); a lump refund row is "Refund period"; a one-value difference is one value; "EGP 0" and "EGP 50,000" as every amount. The HTML step is a public `html()` so a test reads the wording | found by reading the rendered English PDF | template lines |
| D123 | Removed what was out of date: the My-account notice saying selling and requests open "in later phases" (both are live) and the unused coming-soon page; the dashboard sidebar's "Built in a later phase." on Features and Settings is now "Not available yet." (both screens are still open, phase 9 report) | staff and users read the screens as they are | 3 files |
| D124 | The English listing page scrolled sideways by 134 px on phones: the type tabs sit in a fieldset, which browsers keep at least as wide as its content, so the strip grew instead of scrolling; and the tabs' hidden radio inputs were positioned against the page, not the strip, so the strip could not clip them. The fieldset may now shrink (min-width 0) and is the inputs' positioning box (relative) | found by the 8.1 browser run | 1 class |

**Part 8.3 (2026-11-28; page weight):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D125 | The browser gets only the text groups its client components use (5.3 point 1): the root layout sends the error, not-found and loading texts; each section's own `layout.tsx` (account, the manage-unit page, calculator, contact, developers, sign-in pages, sell, the wizard steps, the unit page) sends its groups through `ClientMessages`. An unknown group path fails the build. A test follows every page's imports to its client components and fails when a group they ask for is not sent | the whole catalogue (44 KB in Arabic) was in every page's HTML; HTML is now about half | delete the section layouts |
| D126 | Pages that render no text-using client component (home, listing, compounds, how it works, FAQ, about, legal pages) get only the base groups. Render modes are unchanged (static pages stay static) | the catalogue was there only for the client components | none |

**Part 8.4 (2026-11-28; SEO):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D127 | H1 as built: `SITE_INDEXABLE` ("true" only) in the web's environment at build and run; every page gets its robots from its kind (public, variant, private): before launch all noindex, nofollow; after it, public pages `index, follow, max-image-preview:large` (handover 5.1) | a preview or local build can never be indexed by mistake | 1 helper |
| D128 | H2 as built: any query parameter other than `page` makes a variant (filters, sort, the list view, the calculator's buyer tab, the open request panel, an error notice): noindex, follow, canonical to the clean page; a numbered page keeps `?page=n` in its canonical | one rule for every page | 1 helper |
| D129 | Metadata always in the head of the server HTML (`htmlLimitedBots: /.*/`): Next streamed it into the body of per-request pages for user agents it does not know as bots, which our crawler caught (titles "missing" on units and the listing) | many crawlers read only the raw HTML (handover 5.1) | 1 line |
| D130 | Descriptions (H9) in `meta.descriptions` of both message files, 86 to 151 characters; a unit's and a compound's built from its own names and figures; every description fitted to 160 characters at a word | the crawler's 50-165 range | text only |
| D131 | Unit titles: "{title} · {code}" with the site name when it fits 60 characters, without it when that makes it fit, cut at a word only beyond that (2 of 52 local units); the code is never cut | 5.2 point 2, handover 5.1 | 1 function |
| D132 | Structured data: Organization and WebSite on the home page (H4: the names in both languages, the site address and the logo; no SearchAction), BreadcrumbList on every page below home, FAQPage on the FAQ (plain text answers), ItemList of unit pages on the listing and compound pages and of compound pages on the index; RealEstateListing kept with the paid amount (H5) | 5.2 point 5 | 1 file |
| D133 | Open Graph (H3): `public/og/lokta-ar.png` and `lokta-en.png` (1200 x 630) drawn by headless Chrome from the site's own fonts and colours (so the Arabic is shaped by the browser), and `public/logo.png` (512 px) from the current mark for the Organization logo; units use their first public photo, compound pages the first unit's photo. All three files are to be redrawn when the client's final logo arrives | a generated image would shape Arabic badly | 3 files |
| D134 | Sitemaps: `/sitemap.xml` (index) and six files `/sitemaps/{pages,units,compounds}-{ar,en}.xml`, each entry with its hreflang alternates; units (published and reserved, not held) with their date and public listing photos; compounds with at least one unit and the latest date of the compound or its units; static pages without a date (none invented). Data from a new core route `GET /api/v1/sitemap` (server key; public slugs, dates and photo copies only; covered by the private-fields scan) | 5.2 point 3 | 1 route, 2 web routes |
| D135 | robots.txt: everything allowed except `/api/`, no prefix rules, the sitemap index named; private and filtered pages say noindex in the page itself, so they are not blocked (H2) | 5.2 point 4 | 1 file |
| D136 | The language link goes straight to the other language's address (Arabic without a prefix): next-intl's link went through `/ar/...`, which redirected (307) to the same page, 50 times in the baseline crawl | real links (5.1 point 6), no redirect hop | 1 component |
| D137 | Crawler rules: a numbered page keeps `?page=n` in its canonical; "https://site" and "https://site/" are the same address; a public page that says noindex on purpose (a compound with no unit, Q14) is noted, and fails only if the sitemap lists it; every sitemap URL must answer 200, be public and (after launch) be indexable | the rules match H2 and Q14 | script |

**Part 8.5 (2026-11-28; images and fonts):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D138 | Every public photo gets a second public copy at most 800 px wide (same WebP quality, its own random name; `unit_photos.public_card_path`, `card_width`, `card_height`), written at publish and deleted with the full copy on hiding, withdrawal or deletion. `php artisan photos:card-copies` (with `--dry-run`) makes it for photos published before; it skips a photo that has one | cards showed the up-to-2,000 px copy about 400 px wide (5.3 point 3: fixed widths) | 1 migration |
| D139 | Cards use the card copy; the unit gallery gives tiles and the phone strip a `srcset` of the card and the full copy (the browser picks by width), the first photo eager with high priority, the rest lazy; the enlarged viewer and Open Graph keep the full copy | phones fetch the small copy | markup only |
| D140 | Fonts stay self-hosted, one file per script by unicode-range (the Latin-ext file is never fetched for our texts); only the two Alexandria files a page needs are preloaded; IBM Plex Mono (annotations) is fetched when used, no longer preloaded ahead of the main fonts and the first image | 91 KB of fonts per page, now with the right priority | 1 line |

**Part 8.6 (2026-11-28; accessibility, WCAG 2.2 AA, H12, H13):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D141 | The audit: axe-core 4.10.2 (the engine inside Lighthouse; scratch install) on 48 pages (18 public, 11 of the seller's, 19 of the dashboard) in Arabic and English at 1280 and 390, with a touch-target scan at 390 and a keyboard walk (40 Tab stops a page: a visible focus mark, not under a fixed bar); and a check that every screen-reader name is in the page's language. Results before and after in the pause folder | one repeatable measure for both apps | none |
| D142 | Contrast (H12): no colour token changed. Every text token passes AA on every surface it is used on (axe: 0 contrast findings on rendered pages). The only pairs under AA are not used as text on that colour: text-3 on surface-3 (surface-3 is never a text background), line-strong on surface-2 and 3 (the hover state of outlined buttons, which carry visible text, so their border is not what identifies them, 1.4.11), and paper-line on paper (a decorative rule) | H12: the smallest change that passes is none | none |
| D143 | Touch targets (H13): site: the logo link, the compound breadcrumb and the wizard's photo and document controls are 44 px on phones (32 px from md up); dashboard: the shared button is 44 px on phones (36-40 from md up), the account menu 44, and sort headers, date presets, breadcrumbs, links in tables, source links and the matching list's links at least 24 px. What stays under 44 on phones are 24 px table controls (sort headers, date presets, toggle switches, links in tables), which meet the 24 px rule and are not main actions | AA everywhere, 44 for main actions and navigation on phones | classes |
| D144 | Names and focus: the logo link was named "Main menu" (the navigation's label); now "Lokta, home page" / "لقطة، الصفحة الرئيسية". The listing's phone filters switch has its own name and is out of the way on wide screens (axe). The history table's sideways scroll area is reachable and named (axe). A keyboard-focused date input matches only `:focus-within` in Chrome: both apps outline it there, outside the CSS layers so no utility hides it. The dashboard overview's badges no longer carry the internal setting key as a tooltip (read out by screen readers) | found by the audit | lines |
| D145 | Both apps honour `prefers-reduced-motion` (animations and transitions cut to nothing) and set `touch-action: manipulation`; the dashboard gets `theme-color` (the site had it) | web interface guidelines | CSS |

**Part 8.7 (2026-11-28; Content Security Policy, H10, H11, enforced):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D146 | Site, cached pages (static or ISR): `script-src 'self' 'unsafe-inline'` (Next's inline start-up scripts), styles `'self' 'unsafe-inline'`, images from the site, `data:`, `blob:` and the core's public address, fonts and connections to the site only, workers `'self' blob:`, no frames, objects or media, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests` in production. No `unsafe-eval` in production (development only, for Next's dev build) | H10 | 1 file (`web/src/lib/csp.ts`) |
| D147 | Site, pages built per request for one person (account, the sell page and wizard, sign-in, registration, password reset, e-mail confirmation): the same policy with a fresh 16-byte nonce and `'strict-dynamic'` instead of `'unsafe-inline'`. The proxy (`web/src/proxy.ts`) sets it on the request it hands to the render (Next puts the nonce on its scripts) and on the answer; a policy header sent by the visitor is dropped first. "Forgot password" is prerendered, so it keeps the cached-page policy (the sweep caught its scripts blocked under a nonce) | H10 | 1 file |
| D148 | The wizard's HEIC converter uses heic-to's CSP build (the same version, 1.6.7, without `new Function`); it runs in a `blob:` worker. Checked with an invented HEIC photo uploaded through step 5 under the enforced policy (converted, uploaded, nothing blocked; the test photo removed again) | eval is never allowed | 1 import |
| D149 | Dashboard: every page gets a fresh nonce from Laravel's Vite helper, which puts it on its tags: `script-src 'self' 'nonce-…'` (no inline script, no eval), styles `'self' 'unsafe-inline'` (React style attributes), images `'self' data: blob:`, no frames or objects, `base-uri` and `form-action 'self'`, `frame-ancestors 'none'`; the Vite dev server is allowed only outside production while it runs. Every other core answer (the API, redirects, errors) gets `default-src 'none'`; a file download keeps its own sandbox policy | H10 | 1 middleware |
| D150 | Enforced from the start (H11): the sweep (public pages, the seller's pages and the dashboard in both languages, plus calculator, gallery, filters, language link, sign-in, favorite, request panel, wizard autosave and HEIC upload, dashboard sorting, navigation and dialogs) found nothing blocked after D147's fix | H11 | none |

**Part 8.8 (2026-11-28; closing pass):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D151 | Closing measurements as the baseline (D119), on a build with indexing on (H14): weight and 4G load time three times, the median per page and metric, with the best of three for TBT; Lighthouse 12 median of 3. Another project's session ran on the machine at the same time: CPU load was logged every 30 s (18:41 to 19:43 Cairo) and the timing figures are marked as measured under load | Michael 2026-11-28: report TBT under load, median and best | none |
| D152 | The compound page gets a hidden level-2 heading (the unit count) above its cards, whose own headings are level 3: Lighthouse's heading-order audit (accessibility 98 on that page) | H14 accessibility 100 | 1 line |
| D153 | Review against the React and Next.js practices (vercel-react-best-practices): render modes of every page unchanged from the baseline build (static stays static; robots and sitemaps added); texts per section (8.3), the HEIC decoder loaded only when needed, fonts and the first photo with priority, no new client-side waterfalls; no change needed | the closing review of the plan | none |

### 2.9 Open items, design and user experience, security test (unattended run 2026-11-29)

Michael's brief of 2026-11-29: three stages in order. Stage 1, his decisions on the open items of the phase 8 report;
stage 2, design and user experience on every screen, within the Lokta identity, split by area (public site, seller
wizard, My account, dashboard); stage 3, a full security test, as a report (no fixes). Small choices are D items; a
choice that would normally be Michael's, taken because it is safe and reversible, is a Q item for his review.

**Stage 1, Michael's decisions (2026-11-29):**

| # | Decision |
|---|---|
| S1 | 4G TBT (H14, measured under load in 8.8, D151): re-measured in phase 9 on the real host; nothing built now |
| S2 | The unit page's favourite button: fixed. The page stays cached; after load the button asks whether the signed-in visitor saved the unit and shows "Saved" or "Save", with a test |
| S3 | The dashboard's Features and Settings screens, which have no page yet: out of the sidebar until they exist |
| S4 | Lighthouse desktop on the English FAQ (8.8): re-checked in phase 9 on the real host; nothing built now |

| # | Choice | Why | Reversing |
|---|---|---|---|
| D154 | S2 as built: a core route `GET /api/v1/me/favorites/{code}` answers `{saved: true/false}` about the signed-in user's own list only (a unit that is not public, or does not exist, answers false like any unit not saved; server key and token required). On the site, a server action asks it once per unit and tab after load (signed out it answers at once without calling core); every heart for the same unit shares the state, so the unit page's two hearts (header and phone bar) change together; the save and remove action answers the new state, so the button shows it at once and still works as a plain form without JavaScript. My favorites passes "saved" and does not ask | the page keeps its cache (no per-person data in the HTML) and the button tells the truth | 1 route, 2 files |
| D155 | S3 as built: the two entries leave the sidebar's list, and the list now takes a route for every entry (the "later" entry without a page is gone from the server side; the sidebar component still draws one if it ever came). The shell test checks that every entry links to a page | Michael's decision | 2 lines |

**Stage 2, design and user experience (2026-11-29).** Research register: `docs/design/UX_RESEARCH_2026-11-29.md`
(principles U1 to U21, each with its source). The identity was not touched: no token, font, colour, radius or mark
changed, gold stays on the contract price, the primary action and the Lokta tag. No client text, legal text, money
rule, privacy rule or public unit field changed; every new string is ours, in both languages. Built in five parts
with their own commit scripts: shared parts, public site, seller wizard, My account, dashboard. The four areas share
no file, so any of them can be left out (each script also accepts the commit before it).

Questions for Michael (taken because each is safe and reversible):

| # | Question | Taken tonight, and why |
|---|---|---|
| Q27 | The site header said "Sign in" to a signed-in visitor (cached pages are the same for everyone). To show "My account" without making pages per person, the sign-in now also sets a second cookie, `lk_signed_in=1`, readable by the page, holding nothing but that 1 (no name, no token; removed at sign-out; same 30 days and SameSite as the session). It proves nothing: every account page and action still checks the token with core. Keep it, or show "Sign in" everywhere as before? | **Kept.** It removes a wrong label on every page and lets the unit page's heart skip its request for signed-out visitors. The privacy policy (legal text, not changed) does not list cookies; if it should, that is a line for Eng. Enas. Reversing: drop the cookie in `session.ts` and the header goes back to "Sign in" |
| Q28 | The unit card's "Open the sheet" link turns gold on hover, while the theme reserves gold hover for links inside content blocks (`.lk-content`). Keep the gold hover, or make it text-1? | **Not changed** (it was there before the pass; a colour rule is Michael's) |

| # | Choice | Why | Reversing |
|---|---|---|---|
| D156 | The research register (U1 to U21): NN/g heuristics, response times, error messages, empty states, progressive disclosure and trust; WCAG 2.2; GOV.UK validation; Baymard on inline validation, mobile forms and galleries; Carbon notifications and empty states; Polaris tables; Material and Wikimedia bidirectionality; Laws of UX; Vercel's Web Interface Guidelines; Apple's target size | Michael's brief: research first | 1 file |
| D157 | The audit: every screen (18 public, 12 of the seller, 22 of the dashboard) in Arabic and English at 1280 and 390, read by eye from screenshots, and a script that counts in the rendered page what the register flags (short actions broken over two lines, text in capitals, a lone word on a heading's last line, fields without a label, e-mail fields with spell-check, money fields without a number keyboard, three dots, images without a size, targets under 24 px). Before and after: screenshots and counts in `D:\coding\lokta-pause-2026-11-29-design`. Ideas the screens disproved were dropped: the unit page's deal panel, the wizard's exit report and the dashboard's decision box already stay in view while scrolling | one measure for both apps; build only what the screens show | none |
| D158 | Shared: the header's sign-in link reads "My account" and leads there once signed in (desktop and phone menu), from the hint cookie of Q27, read again on every page change; the server still draws "Sign in", so cached pages stay the same for everyone | U3, U4 | 1 component, 1 cookie |
| D159 | Shared: headings break into balanced lines and prose avoids a lone last word (`text-wrap: balance` and `pretty`, both apps); selected text uses surface-3 | U16; the audit found single words left on heading lines in both languages | CSS |
| D160 | Shared and per area: after a form comes back with errors, focus moves to the first field in error (sign-in, registration, password reset, profile, budget, contact, partnership, unit request, both calculator tabs); in the wizard, a refused Next moves focus to the first field in error (on a phone the seller is at the bottom of the step) and the Next button shows it is busy while the step is checked | U7 (GOV.UK, NN/g), U1 | 1 hook |
| D161 | Shared: the heart has its own dark ground, so it stays readable where it sits on a photo (the phone gallery); it asks for its saved state only when the hint cookie says signed in | U12, D154 | 2 classes |
| D162 | Public site: the card's "Open the sheet" stays on one line (it broke into two at three columns); an empty listing result offers "Clear filters" right there; when the home page has fewer finds than columns, the empty slot becomes a quiet index sheet with the number of units and the link to all of them | U10, U20, U21 | markup |
| D163 | Seller wizard: each field and document the team asked about links to the step that holds it; the saved stamp shows on phones too (it was on wide screens only); the note that contract and unit numbers are never public sits right under those two fields; the form's own inputs are kept out of the browser's autofill and spell-check (codes, numbers); photos carry their size | U1, U7, U12, U9 | markup |
| D164 | My account: the five account links stay on one row on phones and scroll sideways with a fade at the edge, the current one brought into view, sign out kept at the end (they wrapped onto two rows with sign out between them); the overview's budget and favourites boxes show they are links (an arrow, hover); e-mail fields have no spell-check or capitals | U4, U9, U14 | markup |
| D165 | Dashboard tables: column heads in sentence case like the rest of the dashboard (they were in capitals, which Arabic does not have, so the two languages read differently); amounts aligned at the end with tabular digits (budgets, commissions); "1 row", not "1 rows"; on phones the search, filters and export fill the width instead of stopping at uneven widths; eight tables that were empty said only "Nothing to show yet": each now says what will appear there and how it gets there | U15, U17, U10 | 2 components, 16 strings |
| D166 | Dashboard screens: on the overview each unit count opens the review list filtered to that state, and the "in review" count is in the warning colour while there are units waiting; the unit review's decision box lost a double rule under its title | U5, U21 | markup |
| D167 | Checked and left as they are: the wizard steps, the documents and photos steps, the calculator, the request panel and the account forms already show pending, success and error states; tables already show a loading row and a load error. The dashboard review page's photos have a fixed-ratio frame (no layout shift) and no stated size; their empty alt text is noted for a later pass | the brief: improve what the audit shows, no change for its own sake | none |

**Stage 3, security test (2026-11-29):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D168 | The report stays outside the repository (`D:\coding\lokta-pause-2026-11-29-security\SECURITY_TEST_2026-11-29.md`, with its scripts and raw results), like the audits of 2026-11-22 and 2026-11-24; the progress note gives only the summary. Nothing was fixed: each finding has a suggested fix for Michael to decide | a list of weaknesses does not belong in the code history | none |
| D169 | The test ran against the local servers and the scratch database only: attack scripts sign in as invented accounts, send writes only where they must be refused, and every record they made was removed or switched off afterwards (the activity log keeps its rows) | the run's rules | none |

### 2.10 Screenshot set and redesign (2026-11-29, after the run)

Michael's brief of 2026-11-29 (after the morning report): a complete, organised set of screenshots of everything
built so far, for a redesign in Claude Design. Screenshots only, no code change.

| # | Choice | Why | Reversing |
|---|---|---|---|
| D170 | Invented data added to the scratch database for the set: 5 buyers, 18 units (12 more sub-types; rejected, withdrawn, a withdrawal request, new submissions, one sent back), one deal at each stage (which made units reserved and sold), 13 requests, contact and partnership messages, budgets and favourites; one draft (unit 61) filled step by step for the wizard's empty and error steps. The seed script and a manifest of every record it made are outside the repository (`D:\coding\lokta-screens-tools`, `seed-manifest.json`) | every screen and state with realistic data and no real person | delete the records in the manifest (Q29) |
| D171 | The set: `D:\coding\lokta-screens-2026-11-29` (658 images: public site, accounts, seller wizard, My account, dashboard as admin and as reviewer, every e-mail template, every page of the exit report, the Blueprint marks up close), each named `area-screen-state-lang-width.png`, with `INDEX.md`, a contact sheet and a zip per area, and the tokens and Blueprint boards in `00-identity` | Michael's brief | none |
| D172 | Found while shooting, recorded and not fixed: dashboard 404 pages are blank (for example a staff set-password link that is no longer valid). The response carries the deny-all content policy (`SecurityHeaders.php` lines 84-86), which blocks the page's own CSS and JS; the likely cause is that the error response (`bootstrap/app.php` lines 58-66) has no HTML content type yet when the middleware runs. 403 pages render normally | a defect for the fix batch before launch (Q30) | none |

**The redesign (in progress, not built).** It is being designed in Claude Design from the set: direction A
"Gallery", softened, with a merged skyline and elevation hero; the phone hero is still being refined. A later
session receives the final design boards and change lists and builds them area by area. Until those arrive, the
identity and every rule of 2.9 stand; any token change goes through Michael.

Questions for Michael (open):

| # | Question | State |
|---|---|---|
| Q29 | Keep the invented scratch data of D170 for future screens, or remove it (by the manifest)? | **Closed 2026-12-05**: kept (Michael: the scratch test photos stay for the client's review; the live site starts empty, D224, D225, `launch:check-clean`) |
| Q30 | When to fix the blank dashboard 404 page of D172: now on its own, or in the security fix batch before launch? | **Now, decided by Michael 2026-11-30** (in the security fix batch, D215) |

Q27 (the `lk_signed_in` cookie, and the privacy policy not listing cookies) and Q28 (gold hover on cards, likely
settled by the redesign) also stay open: the choices taken in 2.9 stand until Michael decides.

### 2.11 Public-site redesign (unattended run 2026-11-30)

Michael's brief of 2026-11-29 (23:27 Cairo): build the whole public-site redesign from the Claude Design exports
(direction A "Gallery", softened) without stopping, in parts, each with its checks, a browser run in both languages at
1280 and 390 with before and after screenshots, a pause save and its own commit script. My recommendation is taken on
every decision: build choices are D items, his choices Q items (options, recommended first, and why). The words come
from the repository; the boards are a layout guide. New words: only the ones he approved (the chapter titles
"المشكلة" / "The problem" and "الفكرة" / "The idea", the photo-review strip copy, "لازم توافق على العمولة" / "You
need to agree to the fee", "الرسالة مطلوبة." / "Message is required."). No money rule, privacy rule, legal text or
public unit field changes. The progress of the run is in `docs/PROGRESS_2026-11-30.md`.

Questions for Michael (each taken because it is safe and reversible):

| # | Question | Options (recommended first) | Taken, and why |
|---|---|---|---|
| Q31 | Where the five exports live (37.6 MB, 28 MB compressed; the repository is 11 MB) | A. On disk in `docs/design/redesign-2026-11/` but git-ignored, with a README that lists them and their sha256, and a second copy in `D:\coding\lokta-design-2026-11` (no repository growth; a lost disk loses them unless backed up elsewhere). B. Commit them (the repository grows about fourfold, and every later export again). C. Commit only the components board (0.3 MB) and keep the rest outside | **A.** They are reference files that change with every export; the README keeps the record of which ones the build followed. Reversing: drop the ignore line and commit them |
| Q32 | The export has the boards but not the identity changes table, the photo safeguards board or the per-board change lists | A. Read every value from the boards (they carry each colour, radius, shadow, size and motion inline, and the components board's notes) and record them as REV 5 of the tokens. B. Stop the identity part until the table is exported | **A.** The boards are the agreed design and agree with the brief's list (gold #D4B06A, Alexandria 200, display 300, finer line, one ambient shadow, focus halo, slower motion). If the table differs, the tokens are one file per app plus the reference |

**Part X1 (tokens and shared components):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D173 | Tokens REV 5 (`docs/design/tokens/lokta-tokens.css`, copied into the site's theme and the dashboard's token file; the check now covers 31 colours): bg-0 #0A0D12, bg-1 #0D1117, surfaces #10151C / #161C25 / #1D2530; lines become hairlines (rgb(174 185 200 / 0.11)) with a new measure line (38%) and a 55% frame; text #E8ECF2 / #A9B4C3 / #8390A3; gold #D4B06A (gold-bright #D9BF8C only for links in written content; buttons fade to 82%), on-gold #11151C; verified #7CCFDB on a dark tint with a 55% ring; scrim 70%. Radii: chips 6, controls 10, photos 14, panels 16, dialogs 20, the code block 4; marks stay sharp. Type: headings weight 300 (hero 88/44, story titles 76/36, section titles 56/32, page titles 54/30, h2 34/26, h3 20 at 400), the quieter hero line weight 200, prices weight 300 (52 page, 34 card), card labels 12px. Gutters 64/24, section rhythm 160/96, buttons 56/52. Dimension segment 2px, frame 1px. One ambient shadow (0 24px 60px, 35%). Focus: a 2px light ring 3px out with a 7px gold halo. Motion 400ms on one ease, photos to 103% over 1.2 s, all off under reduced motion | Q32; the brief's identity list | the three token files |
| D174 | The shared components are CSS classes in the site theme's components layer (`lk-btn`, `-gold`, `-line`, `-ink`, `-sm`, `lk-link`, `lk-field`, `lk-tabs`/`lk-tab`, `lk-badge-verified`, `lk-tag`, `lk-chip` with success, warning, error, `lk-panel`, `lk-photo`, `lk-dialog`, `lk-rows`), so utilities still adjust them per place. The 27 repeated button and field class strings (site, wizard, My account, forms) were moved onto them by a script that changed only exact matches; `ArrowButton` and the state pages' two action classes use them too; the arrow is the boards' thin drawn arrow | one place for each component; areas not yet redesigned pick them up without layout changes (brief) | classes |
| D175 | One dimension line component (`DimensionLine`) for the card, the ledger row and the week's find: everything about the paid part at the reading-start edge (figure above, 2px segment from the start, label and share below), the remaining part at the end. This fixes the live defect: the card's figures row was forced left to right while its heavy segment started at the other edge, so in Arabic the heavy segment sat under the remaining amount. The unit page's plan line, the wizard's progress and the exit drawing keep their layout and get the 2px segment and the 38% base line | brief: fix the dimension line everywhere | 1 component |
| D176 | The compound number flipping in Arabic ("مشروع تجريبي 1-2" shown as "2-1": after Arabic letters the digits count as Arabic numbers and the hyphen between them is neutral): numbers joined by a hyphen, dash or slash in names read from core's public answers (keys name, title, label and the place list) are wrapped in a left-to-right isolate (U+2066 ... U+2069, invisible) as they are read, so every page, select option and title shows them right; structured data strips the marks. Signed-in reads (forms that send values back) are not touched; the dashboard is not changed (not part of the public site). Test `tests/bidi.test.ts` | brief: fix the live defect | 2 lines in `lib/core.ts` |
| D177 | The unit card and the ledger row rebuilt on the board: no borders; photo at 4:3, 14px, a fade under its badges; verified badge, the notched لقطة tag and status chips; meta line and code, title 400/20, place; a price panel (surface-1, 16px) with the contract price in gold and the dimension line; footer with installments and the open link (44px). Ledger: a 148px thumbnail and columns from lg, a hairline between rows; on phones the thumbnail beside the title and figures below. A unit with no usable photo shows the drawn plate (`DrawnPlate`: grid, corner ticks, unit code). The open link fades on hover like every link (board), which settles Q28 | components board | 2 components |
| D178 | The dashboard takes only the tokens, the radius steps (6, 10, 16, 20), the ambient shadow and the focus halo; no layout changes until its own design | brief | 2 CSS files |
| D179 | Before screenshots are the set of 2026-11-29 (`D:\coding\lokta-screens-2026-11-29`, taken at the same code as the run's start); after screenshots per part in `D:\coding\lokta-pause-2026-11-30-xN\after`, taken by the same capture script and plan entries (scratch only; the signed-in shots use temporary random passwords that are made unknown again at the end of the run) | like with like, and no second identical "before" set | none |

**Part X2 (header, phone menu, footer, home):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D180 | Header: 104px from 1280 px and 72px below, no rule under it; the wordmark (30px), nav items as 40px pills with 10px corners, the current page filled with surface-2 in weight 500 (no underline); dropdowns as a surface-2 panel with the ambient shadow; the audience link, the outlined "Sell your unit" (44px), the language link and sign-in or "My account" (board "Header signed in": the same header with "حسابي") | REV 5 boards | 3 components |
| D181 | Phone menu as on the board: the links large on hairlines, Tools and About as rows that open in place (`<details>`, no script), "For buyers", then at the foot the outlined "Sell your unit" across the width and two tiles, language and sign-in. The privacy and terms links left the menu: they are in every page's footer, as on the board | board "Menu open" | 1 component |
| D182 | Footer: no heavy rule; the wordmark, the site's line and the two addresses; four columns under hairline heads with 44px links on phones; the legal row on one hairline | REV 5 boards | 1 component |
| D183 | Desktop hero (from 1280 px): one ruled sheet, a rule every 80px floor across the page and the contract floor in gold; faint skyline blocks under the headline; the Lokta building at the reading end drawn to scale from the example figures (its height is today's price, its body the contract price, the gold-tinted top floors the find, rounded to whole floors), a vertical dimension and the three figures beside it, the stamp on its corner and the لقطة tag at the contract floor; the headline's two lines and the lead stand on floors (54px Arabic, 36px English as on the English board), the actions follow the lead so a longer text can never cover them; the sheet's code and "illustrative example" under it. The motion is the page's one orchestrated moment, CSS only, once on load, nothing under reduced motion | board home 1280 | 1 component |
| D184 | Phone and tablet hero (board version 2, "the façade"): the building on its side as a frame holding the headline (35px) and today's figure, its find floors at the reading end in gold tint, the stamp on the frame, the tag at the boundary; a horizontal dimension under it with the contract price and the find, then the full-width gold button, the lead and the sell link | board phone hero | same component |
| D185 | The page keeps exactly one `<h1>`: the phone façade's (what search engines read first); the wide sheet's identical heading has `role="heading" aria-level="1"` and only one of the two is ever displayed | the crawler's one-h1 rule; screen readers hear one heading | markup |
| D186 | "Similar unit today" is light (weight 200) with a thin outline but a solid text-3 fill, not the board's hollow numerals: hollow text has no colour to pass AA | contrast AA | 1 class |
| D187 | Home sections on the boards with the same texts: the trust section (the stamp, the heading in two weights split at its last clause, the two partners at the same size, the "how we work" table as a panel with hairline rows), the owners' paper band (ink button, hairline steps), the week's finds (section title, the link to all units with its count, cards 24px apart). The hero's old photo slot and its caption are gone (the board has no photo there), which closes the phase 8 item "home photo caption to confirm"; the text stays in the seed data, unused. `HeroFigure` is removed | boards; one gold action per screen (the hero's button; the band uses the ink button) | markup |

**Part X3 (opportunities and compounds):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D188 | The filter bar is one surface (surface-1, 16px) with no outlines: the type choice is a segmented control (the checked type filled with surface-3), the other cells sit between hairlines with their label small above the value, the verified switch is round (44 × 24) in the verified colour. On phones the same surface holds the type tabs, the "Filters · n" toggle with sort beside it, and the open panel with full fields and the gold "Show results". The no-script apply button keeps its place. The form, its names and its behaviour are unchanged | boards "Opportunities", "Filters" | classes |
| D189 | The results row: the count and place, "Clear filters" as a text link, the page count, and the grid or list switch as the boards' segmented control; the current page number in pagination is filled with surface-3 (it was text-1 on dark) | boards | classes |
| D190 | The listing grid is two columns from 768 px with 56px between cards (the boards; home keeps three); the ledger list has a hairline between rows; the week's find puts its reading and price panel at the reading start and the photo large at the end, with the page's one gold button | boards | classes |
| D191 | An empty result is a quiet panel whose "Clear filters" is the screen's one gold action (it was outlined): nothing else on that screen is gold | board "Opportunities empty" | 1 class |
| D192 | The listing's loading state is a still skeleton of the filter bar and two cards, replacing the travelling hairline: nothing moves, so reduced motion sees the same | board "Opportunities loading" | 1 file |
| D193 | Compounds index: the 76px title, section heads at 34px, each compound a panel (20px) with its name, developer and place, a hairline and the count with an arrow. Compound page: the title at 64px, developer and place under it, the two-column cards | boards "Compounds" | markup |
| D194 | The drawn plate frames the unit code in a small box (1px frame at 55%, 4px corners) with the corner ticks set in from the edges | board grid | 1 component |

**Part X4 (unit page and photo safeguards):**

Questions for Michael:

| # | Question | Options (recommended first) | Taken, and why |
|---|---|---|---|
| Q33 | The approved photo-review strip copy: the export carries only its two chips ("دقّة ضعيفة", "إضاءة ضعيفة"), not the strip's sentence, and no English | A. Build the chips now (English "Low resolution", "Poor lighting", ours) and add the sentence when Michael sends it (one text). B. Wait for the copy before showing anything | **A, then decided by Michael 2026-11-30:** the chips are "دقّة ضعيفة" / "Low resolution", "إضاءة ضعيفة" / "Too dark" and "اطلب صور جديدة" / "Request new photos"; a photo below the floor is not published (the good ones still show, the drawn plate only when none is left), with two strip sentences, the counts filled in (D207) |
| Q34 | "The 4:3 crop and grade on upload" | A. Keep 4:3 as a display rule (cards, list thumbnails and gallery tiles crop to 4:3 on screen; the viewer shows the whole photo) and do not grade; add a stored crop or grade later from the photo safeguards board. B. Crop the public copies to 4:3 at publishing. C. Also grade them | **A.** A stored 4:3 crop cuts a portrait phone photo to about half of its height in the viewer, and a grade changes how the owner's photo looks; both change what buyers see, and the board that specifies them was not in the export. Reversing: both would sit in `PhotoPublisher` |

| # | Choice | Why | Reversing |
|---|---|---|---|
| D195 | Unit page on the board: the code block with a 55% frame, the verified badge on phones, the deal panel as a 20px surface with the price at 52/40px and hairline money rows, the payment plan inside a panel, the schedule's next installment as a tonal row (not bold between rules), section titles at 34px after their marks, the location rows beside a north-arrow panel, feature chips, the description at lead size, the phone bar as a raised surface with the ambient shadow; a unit with no public photo shows the drawn plate in place of the gallery; the gallery's tiles have 14px corners | board "Unit" and its states | markup |
| D196 | The approved words: "لازم توافق على العمولة" / "You need to agree to the fee" (the request form's fee consent, required or not accepted) and "الرسالة مطلوبة." / "Message is required." (contact and partnership forms) as field messages in core's validation language files, where the forms' errors come from; a test pins both in both languages | brief: the approved words | 2 lang files |
| D197 | The photo floor: each listing photo's mean brightness (0 to 100) is measured once at upload from the sanitized pixels and stored (`unit_photos.light_pct`, one nullable column, migration `2026_11_30_100000_add_photo_light`, rollback proven on scratch); a photo under 1200 × 900 (long × short side) or outside 18% to 85% is marked, never refused or hidden (`PhotoFloor`; changed by D207: too dark only, and not published); floor plans are never marked. The marks reach the seller (step 5) and the team (unit review) as warning chips; nothing public carries them. `php artisan photos:measure-light` (with `--dry-run`) measures photos uploaded before; scratch: 135 measured | brief: photo floor at review | 1 migration, 1 class, 1 command |
| D198 | Security review of the run's changes (security-review skill, its criteria applied by hand, no sub-agents): no finding at its bar. The measure reads only pixels already decoded and size-checked; the backfill reads only sanitized private files; the flags go to the unit's own seller and to staff only; the name isolation keeps the structured data's escaping | brief: security review on the photo pipeline | none |

**Part X5 (calculator, sell, developers):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D199 | Calculator: the seller and buyer tabs as a segmented control; fields on the shared field; each answer one 20px panel with a 34px title; "Calculate" outlined, so the free exit report (or the listing link) in the answer is the screen's one gold action (the shared submit button got a `tone`); the difference at 44px weight 300 with the currency small beside it; the empty answer a quiet panel | board "Calculator", four states | 2 files |
| D200 | Sell (signed out and in): the larger title, the three facts as panels, the six steps on hairlines, the owner-only note and the drafts as panels; gold sign-in and outlined registration, as before | board "Sell" | 1 file |
| D201 | Developers: the partnership form as one panel with its fields in two columns from 768 px (the message and the button across the width); the page text keeps the shared text page (restyled in X6) | board "Developers" | 2 files |

**Part X6 (story and text pages):**

Question for Michael:

| # | Question | Options (recommended first) | Taken, and why |
|---|---|---|---|
| Q35 | The FAQ board groups the ten questions in four topics (A Fees, B The transfer, C Documents, D The exit report); "Fees" and "The transfer" are not words of the repository | A. Approve four topic titles (the board's, or his own) as site texts; the grouping is then one small change. B. Keep one numbered list | **B, built; then A, decided by Michael 2026-11-30:** the four topics were approved in Claude Design, so the FAQ is grouped into الرسوم / Fees, التنازل / The transfer, المستندات / Documents, تقرير الخروج / The exit report, in the board's order (D208) |

| # | Choice | Why | Reversing |
|---|---|---|---|
| D202 | The shared text page (how it works, buyers, FAQ, contact, privacy, terms; and developers' page text): the label, the title at 76px (36 on phones), a larger intro, the sheet's rule across the page (a hairline with end ticks), and the body at reading size in the second column; FAQ answers numbered on hairlines; titled sections at 34px | REV 5 part 3 boards | 2 components |
| D203 | About as four chapters of one drawing sheet, the client's words unchanged: each chapter with its sheet number, its title at the reading start and its text beside it; 1 "المشكلة" / "The problem" and 2 "الفكرة" / "The idea" hold the two halves of the story by paragraph (the first in a larger, lighter voice); 3 "how Lokta works" has each audience as a row and the closing paragraphs as a large statement; 4 the founders as two signatures on one sheet: one frame, two equal columns, a drawn portrait plate, name, role, title line and story each. The two chapter titles are new site texts (`about.chapter_problem`, `about.chapter_idea`, approved by Michael 2026-11-29; added on scratch by the add-only seeder). The board's exit drawing inside the first chapter was not added: it puts example money figures on the client's page | brief; the client's text stays as written | 1 page, 2 texts |
| D204 | Scroll-driven motion, CSS only: blocks ease up and rules draw in as they enter the view (`animation-timeline: view()`), only inside `@supports` and `prefers-reduced-motion: no-preference`; elsewhere everything is still and shown at once. Transform and opacity only; no script, so the content policy is unchanged | brief: scroll-driven motion, CSS only | CSS |
| D205 | Reports: indicators as panels, section titles at 34px; 404 and error pages: a drawn empty sheet above the sheet code, the title at 64px, the same gold and outlined actions | boards | 3 files |

**Part X7 (closing pass, 2026-11-30):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D206 | Closing measurements as in phase 8 (D119, D151), on a build with indexing on: the crawler (210 pages, 0 failing, 116 sitemap URLs), page weight with simulated 4G (one run, 34 pages), Lighthouse median of 3 on 12 pages, and the axe, touch-target and keyboard sweep. Claude Code stopped the measuring run (and core's start wrapper) at about 03:05 Cairo because the machine was low on memory: Lighthouse had finished the home page only and the accessibility sweep had not started. Following the notice, the run was not started again; the rest is open for Michael (see the progress note) | the brief's no-regression list; the memory notice | none |

**Follow-up of 2026-11-30 (Michael's decisions after the run; commit script `commit-x8-followup.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D207 | The photo floor publishes nothing below it (Q33): `PhotoFloor::meets` and `PhotoFloor::constrain` (the same rule as a query: plain comparisons, portable) keep a listing photo under 1200 × 900 or darker than 18% out of `Unit::visiblePhotos` and `Unit::coverPhoto`, and `PhotoPublisher` makes no public copy of it; `photos:measure-light` takes the public copies off a photo it finds too dark. The unit shows its other photos, the drawn plate when none is left (already the no-photo state). The upper brightness bound (85%) is dropped: the approved chip says "Too dark" and there is no word for too bright. The seller's "cover" mark follows the public cover. The dashboard's photos section shows the strip when a listing photo is below the floor: "صورتين من 3 أقل من الحد الأدنى ومش هيتنشروا لحد ما المالك يبعت صور جديدة." / "2 of 3 photos are below the minimum and won't be published until the owner sends new photos." while good ones remain, the approved "… أقل من الحد الأدنى. الوحدة هتتنشر بلوحة مرسومة لحد ما المالك يبعت صور جديدة." / "… The unit will be published with a drawn plate until the owner sends new photos." when none is left; the counts are filled in (Arabic: صورة / صورتين / 3 صور / 11 صورة; one photo "is", more "are"). While the unit awaits review, "اطلب صور جديدة" / "Request new photos" opens the existing Request changes dialog with a Photos note holding the marks found (the team writes the reason and sends it; nothing is sent by the chip). Admin-hidden photos are not counted | Michael 2026-11-30 (Q33: hide only the weak photos, two sentences; the chip opens Request changes) | 3 core classes, 1 command, 1 dashboard page, 2 tests |
| D208 | The FAQ in four topics (Q35), the board's order: A الرسوم / Fees (questions 1, 2, 5), B التنازل / The transfer (6, 7, 8), C المستندات / Documents (3, 4), D تقرير الخروج / The exit report (9, 10). A topic index under the intro (letter, title, number of questions; links to the topics), then each topic as a sheet of its own: the rule, the large letter and the title at the reading start (sticky on wide screens), the questions on hairlines beside them. The four titles are site texts (`faq.topic_*`, added on scratch by the add-only seeder). The FAQ structured data keeps all ten pairs | Michael 2026-11-30 (Q35); board "FAQ" | 1 page, 2 components, 4 texts |
| D209 | The language link is a plain link, not `next/link`: the other language has its own root layout, so the link is always a full page load and its prefetch is never used. From an English page the prefetch of the Arabic address (served through the language rewrite) never settled and repeated: on `/en/faq` 4,754 requests and 22 MB in about 30 seconds before (4,718 of them for `/faq`), 36 requests and 327 KB after, the same as the Arabic page. This was the "2 MB of prefetches" of the open list: the weight tool stops after 2.5 seconds, so it saw only the start of the loop; it is also the likely cause of the low memory in the night's measuring run. The header links keep Next's default prefetch (about 39 KB of the main pages a visitor goes to next) | Michael 2026-11-30: no prefetch of what is not needed; measured before and after (prefetch probe, 10 pages) | 1 component |
| D210 | The scroll reveal (`lk-sc-up`, D204) rises without fading: a scroll-driven fade leaves text that rests near the bottom of the view half faded, and axe and Lighthouse measured it at 2.2 to 4.4 : 1 on the text pages (accessibility 96 on `/en/about` and `/en/faq`). Transform only now; still CSS only, still off under reduced motion | H14 accessibility 100; contrast AA | 1 CSS rule |
| D211 | The closing measurements finished (D206), on builds with indexing on, Lighthouse one page per process with the free memory checked before each page (it stayed above 2.7 GB). Scratch's invented photos are dark placeholder drawings (127 of 135 below the floor), so for the measurements their brightness was set aside (unmeasured) and put back afterwards, value for value: the pages load photos as they will with real ones. The first card of a listing (compound page, opportunities) loads its photo at once with high priority: it is the phones' largest paint, and lazy loading made the compound page's 4G LCP 2.68 s; now 1.69 s. The weight script's TBT was fixed (v2): v1 could skip the long task when it was reported before the first paint was known, so its TBT jumped between 0 and the real figure on the same page; v2 computes it after the load. Results: `D:\coding\lokta-pause-2026-11-30-x8\regress\RESULTS.md` (summary in the progress note) | Michael 2026-11-30: finish X7, one page at a time; fix any LCP or TBT over target | 1 component, 2 pages |

**Security fix batch and the photo placeholder (2026-11-30, commit script `commit-x9-security.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D212 | M1: `core/config/inertia.php` published from the package with `devtools.enabled` fixed to `false` (not read from the environment): the package switched DevTools on whenever APP_ENV was "local" and then served every recorded dashboard page with its data, without a sign-in. Test: off even with the environment set to "local", `/_inertia/devtools/entries` 404; launch check in DEPLOY_NOTES 6; the local recordings (128 files in `core/storage/inertia-devtools`, git-ignored) deleted | security test M1; Michael 2026-11-30 | 1 config file |
| D213 | L1: registration counts every valid attempt before the "already registered" answer (kept, decision 4A): settings `rl_register_ip` (10 an hour) and `rl_register_email` (5 an hour, the address hashed in the key); over a limit, 429 "too many attempts" | security test L1; Michael 2026-11-30 | 2 settings, 1 controller |
| D214 | L2: `composer update "symfony/*"` only (composer.json unchanged): 11 Symfony packages to 7.4.24 or 7.4.25; `composer audit` clean. L3: the proxy skips only the file extensions the site serves (txt, xml, ico, images, fonts, js, css, json, pdf), so a page path with a dot gets the full policy; files still served as files. L4: the site's global header rule leaves `/api/seller/...` without a policy of its own, so core's sandbox policy reaches the browser; the file proxy adds the same sandbox policy should core ever send none | security test L2 to L4 | lock file, 3 site files |
| D215 | The blank dashboard 404 (D172, Q30): the error handler's response had no content type when the security middleware ran, so it got the deny-all policy and its own CSS and JS were blocked; the type is set now. An address matching no dashboard route also never ran the dashboard middleware, so the page showed its keys ("errors.404.title"): the handler now gives the page its words, direction and site name itself. 404 and 500 render with the page policy; an expired set-password link shows its "link not valid" page | Q30, Michael 2026-11-30: fix it now | bootstrap/app.php |
| D216 | The photo placeholder replaces the drawn plate wherever a unit has no good photo (cards in grid and list, the week's card, the unit page, compound pages, the home finds): the wordmark centred on a calm zone, a fine building elevation behind it in the Blueprint language (1 px hairlines at any size, the dimension lines with their ticks, the paid segment in soft gold; mirrored in Arabic), and one line, "صور الوحدة قيد المراجعة" / "Unit photos under review" (site text `listing.photos_review`, approved by Michael 2026-11-30, added on scratch by the add-only seeder). Static SVG, no motion; on small frames the line drops and the wordmark scales down. On the unit page it is an image named by its line; a unit with only a floor plan shows the placeholder above the plan. The unused message `listing.card.noPhoto` is removed | Michael 2026-11-30 | 1 component (DrawnPlate removed) |
| D217 | Scratch only: the 50 scratch units carry two to four of five Pexels photos (free licence; never the live site or the repository's seed data), covers cycling so neighbours differ. The AVIF files were converted to JPEG outside the repository; at 1280 x 854 their short side is under the photo floor (900), so a real upload of those exact files would be marked "Low resolution" and kept off the site: for a realistic review they were enlarged 5% to 1349 x 900 before the upload. Then the real pipeline: UploadService::photo (WebP, no EXIF, brightness 44 to 56%) and PhotoPublisher (public and card copies) on the 38 live units: 149 photos, 111 public. The old rows are kept in `D:\coding\lokta-scratch-photos\scratch-photos-manifest.json` (their files untouched) and `PHOTOS_MODE=undo` of `D:\coding\lokta-tools-r30\scratch-photos.php` puts them back | Michael 2026-11-30: real photos for the local review | scratch only |

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q36 | 4G TBT (H14: 200 ms) is over on 13 of the 14 pages measured with the fixed script (medians 181 to 297 ms). The cause is one long task of about 300 to 370 ms at start-up on every page: React DOM hydrating and the Turbopack runtime starting the modules, under a 4x slower CPU; our own client code is about 8 KB of the 170 KB, and no page is heavier than another. It was the same before the redesign (phase 8: up to 327 ms, S1). Lighthouse's own TBT is 56 to 116 ms on all 12 pages | A. Keep S1: measure 4G TBT again on the real host in phase 9, and keep the client JS from growing. B. Trim the shared client code now: page words passed from the server instead of the client message formatter (about 12 KB), smaller header islands; likely 20 to 50 ms, not enough alone. C. Try a webpack production build beside Turbopack, measure only, to see whether the start-up task splits | **A, decided by Michael 2026-11-30:** kept as the Phase 9 item S1; 4G TBT is measured again on the real host (Phase 9 list) |

Open after the run (none of them a money, privacy or legal change):

- Closing measurements finished in the follow-up (D211): Lighthouse on all 12 pages meets every H14 score (desktop
  99 to 100, mobile 91 to 98, accessibility, best practices and SEO 100), the axe, touch-target and keyboard sweep is
  clean, 4G LCP is under 2.5 s on every page (at most 2.18 s), CLS 0, weight within budget. Open: 4G TBT (Q36).
- The English prefetch weight was a prefetch loop on the language link, fixed (D209).
- Q31 to Q36 are decided (Q36: 4G TBT measured again on the host); the photo-safeguards board, the identity table and the change lists, if Michael has them, to
  compare against REV 5 (Q32).
- The English filter labels on Opportunities are cut off at 1280 ("Any am..." under "You pay the owner" and
  "Installment"); from X3, found in X9, not fixed yet.
- Q37 below (the photo floor's strictness).

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q37 | The photo floor (D197, D207: long side 1200, short side 900, brightness 18%) decides what is published. Ordinary photos can miss it: the Pexels test photos at 1280 x 854 (a common 3:2 export) fail the 900 px short side by 46 px and would be kept off the site | A. Review it with real seller photos once the client sends some, then decide. B. Lower the short side to 800 now (3:2 photos from 1200 px wide pass; 4:3 phone photos are far above either line). C. Keep 1200 x 900 | **Closed 2026-12-05**: Michael asked for the best threshold so that decent phone photos and WhatsApp's 1280 x 720 and 1600 x 900 pass: D232 (short side 675) |

The hand-off of 2026-11-30 (`docs/HANDOFF_2026-11-30.md`) lists where things stand, what is open, what the client
still has to send and the local review setup (the core relay); the redesign of the other areas (accounts, the seller
wizard, My account, the dashboard, the e-mails, the exit report) was built on 2026-12-05 (X12 to X15); the hand-off of
2026-12-05 (`docs/HANDOFF_2026-12-05.md`) replaces it.


### 2.12 Client assets, client decisions and the rest of the redesign (run of 2026-12-04/05)

Michael's briefs of 2026-12-04: the client's assets (logo, the founders' photos, the company facts, the legal review),
then an unattended run: the client's decisions, the redesign of the remaining areas, the open items and a UI and UX
pass. Narrative: `docs/PROGRESS_2026-12-05.md`. Client files are worked on outside the repository
(`D:\coding\lokta-client-assets-2026-12-04`); the SIM photo never enters it (only its two numbers are used).

**Part X10 (client assets, commit script `commit-x10-assets.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D218 | The logo set, redrawn as clean vector from the client's PNG (no source file exists; Michael 2026-12-05). Every edge is measured from the original at sub-pixel precision, then drawn as geometry: the roof one shape whose outer and inner edges are straight least-squares lines (apexes at their intersections), the chimney a true rectangle on the right slope, the walls two parallelograms of equal width with tops parallel to the roof's inner edges, the window four equal gold squares on a 10 px grid, the swooshes each isolated and smoothed before tracing; the wordmark "لقطه" keeps the client's letterforms, retraced from a smoothed mask so its strokes are even; "Real Estate" in Tinos (OFL, a Times-style serif like the original), each letter centred on the original's; the gold rules exact and equal on both sides. Checked against the original: the house within 0.7% of its ink, the wordmark within 0.4%. Six SVGs (icon, full Arabic, full English with "Lokta" in Alexandria 700, the site's font), each for light backgrounds (ink #14120E, gold #B58F51) and dark ones (the ink becomes the logo's cream #F9F0E6). Tools and the preview page: `D:\coding\lokta-client-assets-2026-12-04` (`tools\redraw.py`, `logo-set-v2`, `preview\index.html`); a first, traced set (`logo-set`) was replaced by this one before any commit | Michael 2026-12-04, 2026-12-05 | the files |
| D219 | Where the logo goes: the full logo in the header (52 px on phones, 76 px from 1280), the phone menu and the footer, the Arabic logo on Arabic pages and the English one on English pages (the image is named "لقطه"/"Lokta", or left unnamed inside a link that carries the name); the house mark alone in the wizard's bar, on small photo placeholders and in the collapsed dashboard sidebar; the full logo on the dashboard's sidebar, sign-in, set-password and error pages. Favicon: an SVG whose ink follows the browser's colour scheme, plus .ico (16, 32, 48) and the Apple and manifest icons (the house on the site's dark ground; the mark fills 94% at 48 px and below, 78% above). Open Graph images redrawn with the logo; the Organization logo is the full Arabic logo for light backgrounds. E-mails carry the logo as an embedded image (cid:), so it shows without "load images"; the exit report prints it at the top | Michael 2026-12-04 | the components |
| D220 | The founders' portraits: one geometry for both (a 4:5 frame where the detected face box is half the width and the eyes sit at 29% of the height; Enas's photo, with little room above the head, sets these numbers), one grade (CIELAB lightness only, so skin tones keep their hue: highlights above L 62 rolled off, a 10% vignette), WebP q82 at 240 and 384 px with no metadata, named by name and role from the site texts in each language. They sit below the first view, so they load lazily | Michael 2026-12-04: equal treatment | the image files |
| D221 | The company facts as site texts (group `company`, editable in the dashboard): legal name, address, two numbers, founding year. Shown under the footer's line, and as a block under the text of the contact, privacy and terms pages (the approved legal texts have no slot for a name or address, so they are not rewritten); each number has a call link (`tel:+20…`) and a WhatsApp link (`wa.me/20…`). Four new labels, "العنوان / Address", "التليفون / Phone", "اتصال / Call", "واتساب / WhatsApp", from Michael's request for call and WhatsApp links. The Organization structured data carries legalName, address (country EG), telephone, contactPoint per number and foundingDate | Michael 2026-12-04 | site texts, 1 component |
| D222 | Legal review: the 15 texts that awaited it are client texts with the note "legal review: approved by Eng. Enas, 2026-12-04" (seed data and scratch). The exit report's "Draft: texts not final" band therefore no longer shows (no text is a placeholder, and no rate a unit's figures use is provisional). The cookie paragraph (Q27) is a new text, `legal.privacy.cookies`, after the ID paragraph of the privacy policy, and the only one awaiting legal review | Michael 2026-12-04 | seed data |

**Part X11 (client decisions of 2026-12-05, commit script `commit-x11-client.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D223 | The brand is spelled "لقطه" wherever the platform's name appears: the site name (config, page titles, meta descriptions, the structured data, the manifest, the logo images' names), the navigation, footer and home link, every "فريق / عمولة / منصة / على / عن / من خلال لقطة", "للقطة" and «لقطة» in the site texts (the legal texts included: the name is the client's), the e-mails and the exit report's labels: 96 lines in 13 files, each listed in `D:\coding\lokta-tools-r30\brand-spelling-log.tsv`, and 24 stored texts on scratch. Rule: "لقطة" becomes "لقطه" unless it follows "ال". Not changed: the common noun "a bargain": "لقطات الأسبوع", "اللقطة" and "الفرص اللقطة" in the client's story, and the deal tag (Q38) | Michael 2026-12-05 (the client's decision) | seed data, messages, config |
| D224 | The English legal name "Lokta Real Estate Marketing" is confirmed: `company.legal_name` is a client text | Michael 2026-12-05 | 1 site text |
| D225 | The live site starts empty: the sample data runs only on a local `*_scratch` / `*_test` database AND outside production (either alone used to suffice); `db:seed` skips it elsewhere instead of stopping; `php artisan launch:check-clean` (read-only) fails on any invented account, sample developer or compound, any unit, photo, document, request, budget or message, or any stored upload file; DEPLOY_NOTES gives the rule and the check. The test tools stay outside the repository | Michael 2026-12-05 | 1 command, 2 seeders |

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q38 | The deal tag on cards and the home's "لقطة الأسبوع": is "لقطة" there the brand or the common noun "a bargain"? Its English is "Lokta deal" / "Deal of the week" | A. The noun: keep "لقطة" (like "لقطات الأسبوع"), as the brief says for the common noun. B. The brand: "لقطه" there too | **A, taken (reversible: 6 strings).** In Arabic the tag reads "a bargain"; the brand's "ه" spelling would turn it into the name |

**Part X12 (accounts and My account, commit script `commit-x12-accounts.ps1`):** the remaining areas were designed by
us in the public site's language (Michael 2026-12-05: Claude Design designed only the public site).

| # | Choice | Why | Reversing |
|---|---|---|---|
| D226 | The sign-in pages (sign in, register, forgot and reset password, e-mail confirmation, the locked state) share one frame: the label, the title and intro at the reading start, the sheet's rule, the form on a panel; from 1024 px a drawing sheet beside it (the photo placeholder's elevation on the sheet grid, corner ticks, the label and a scale; decorative and still), so each reads as one of the site's sheets. The forms keep their fields, words, order and behaviour | one product; the forms unchanged | 1 component |
| D227 | My account: the text pages' header (label, the title at 56 px, the intro, the sheet's rule), the account navigation as the site's tab strip (still one sideways-scrolling line on phones, sign out at the end), and the site's borderless panels for every box (overview figures, details form, units, requests, the unit page's blocks); outlined tags become the shared chips. The red outlined withdraw action stays outlined (a destructive action stands apart) | one product | 2 frames, 5 pages (classes only) |

**Part X13 (the seller wizard, commit script `commit-x13-wizard.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D228 | The seller wizard in the public site's language, its flow untouched: each step opens with the text pages' header (the sheet number "03 / 06", the title at 44 px, the intro at reading size, the sheet's rule; the round number badge is gone); the rail marks the current step with a gold tick and carries the commission note on a panel; every bordered box is a borderless panel or a tinted notice (22 places); the fields are the site's shared field (the same focus ring as every other form, instead of the wizard's own); the no-over modal is the site's dialog (a bottom sheet on phones) and its cancel is a 44 px target (it was bare text under 24 px). The dashed upload zones keep their dashes: they say "drop here" | one product; touch targets | 8 files (classes and the step header) |

**Part X14 (the dashboard, commit script `commit-x14-dashboard.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D229 | The dashboard follows the public site's language at the kit level, so every screen and both roles change together and no screen's content, order or behaviour moves: cards are borderless panels (surface-1, 16 px, no shadow; a soft hairline under a card's header); alerts are tinted notices without a border; the outlined button is the site's inset line; badges take the chip's 6 px corner; dialogs are the site's dialog (surface-2, 20 px, the ambient shadow); menus round to 16 px; the sidebar's current item is marked in gold (as the wizard's rail) on a rounded row; each page title is larger with the sheet's rule under it. The dashboard keeps its density (a work tool: the site's 56 px buttons and display titles would cost rows on every screen), and the review sheet's revision block keeps its drawing-style top rule | one product; every screen at once | 9 kit files |

**Part X15 (the e-mails and the exit report, commit script `commit-x15-mail-pdf.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D230 | The e-mails take the site's colours and shapes: the site's ground (#0A0D12) and panel (#10151C), the panel borderless with a 16 px corner (clients that ignore the corner show a square panel: harmless), hairlines in the site's line colour, the text in the site's grey steps, and the buttons in the site's gold with its 10 px corner and padding. Words, links, the logo and the layout's structure are unchanged; the 560 px width stays (phones and desktop clients) | one product | 1 layout, 3 button styles |
| D231 | The exit report (a printed paper version of the site): the sheet's rule with its end ticks under the title block, as under every page title on the site; the logo's alt text in the report's language (لقطه in Arabic). Figures, words, order and the draft-band logic are unchanged | one product | 1 template |

**Part X16 (open items and the UI and UX pass, commit script `commit-x16-ux.ps1`):**

| # | Choice | Why | Reversing |
|---|---|---|---|
| D232 | Q37 closed: the photo floor's short side is 675 px (was 900); the long side stays 1200 and the brightness 18%. 675 is a 16:9 photo at the 1200 px long side, so every usual shape (4:3, 3:2, 16:9, square, and each of them upright) passes exactly when its long side reaches 1200: phone photos (4000 x 3000 and up), WhatsApp's compressed photos (1600 x 1200, 1600 x 900, 1280 x 720), 3:2 exports (1280 x 854) and 16:9 portraits (900 x 1600) are published. Under 1200 on the long side stays marked: a card is up to about 600 px wide on a 2x screen and the unit page's gallery wider, so smaller photos show soft. The short side now only catches strips wider than 16:9 (1600 x 600), which the 4:3 frames would crop to a sliver. Upload limits unchanged (the long side at least 800 px, setting `photo_min_px`). Scratch: nothing changes (all 149 test photos are 1349 x 900, resized in X9; checked with the review's own publish call, 112 public copies before and after); the live site starts empty | Michael's brief: decent phone and WhatsApp photos must pass | 1 constant |
| D233 | The home hero (Michael's brief: the header above the hero's top line, then the text on the floor lines, balance and motion): 40 px of clear space between the header and the sheet on wide screens (the roof came within about 15 px of the header) and 40 px above the façade on phones; every line of text stands on a floor rule (CSS text-box trimming puts the baseline exactly on the rule in Chrome and Safari; other browsers show the same layout a few px off): the two headline lines, the lead's first line (then two lines a floor; the English lead moves from 32 to 40 px lines to keep that rhythm), and the three figures (today's price one floor above the contract floor, the find on the gold contract floor, the contract price one floor below; the gold rule used to run through the find); the find always takes at least two floors so each figure has its own rule; on phones the headline keeps clear of the verified stamp (it covered "not today's" in English at 390 px); the load sequence is shorter (everything has landed by about 1.4 s, was 2.9 s), same single moment, still off under reduced motion. Words, figures, links and the drawing's meaning unchanged. Phone LCP (H14 method, median of 3): 2.08 s Arabic, 1.83 s English (2.27 s at X10) | the brief; the floors were the design's idea, now exact | 1 component, 2 CSS rules |
| D234 | Opportunities filter bar from 768 to 1535 px: the type tabs take the bar's first row and the filters its second (one row again from 1536 px, where everything fits); labels never wrap. At 1280 the English bar needed about 1,260 px and had about 1,150, so "Any amount" was cut to "Any am", "You pay the owner" wrapped and Sort fell to a lone second row. Same layout in both languages; the loading skeleton matches the two rows | the open item; one layout for both languages | 2 files (classes only) |

**Part Y1 (review round of 2026-12-05, Michael's notes 1 to 18, commit script `commit-y1-review-round.ps1`):** the site felt empty and poor; this round makes every area denser and richer from real data only, and works through the eighteen notes. Every number on the new blocks comes from core (counts, facets, units) or from approved text; nothing is invented.

| # | Choice | Why | Reversing |
|---|---|---|---|
| D235 | Density everywhere (notes 7 and 11): smaller section spacing and display type (tokens REV 6), one page width from the gutter token (84rem, 1344 px), page heads compacted, blocks that only added scrolling merged or removed; account pages, the sign-in frame and the seller wizard take the same tighter spacing (titles at the text pages' h1, panels 20/28 px). Touch targets and contrast unchanged (24 px, 44 px for the phone's main actions, AA) | the review's first note: the site felt empty | tokens and classes |
| D236 | Home finds (note 8): 4 a row on desktop, 2 on tablet, 1 on phones as a swipe row with the next card peeking; the row is topped up with the newest published units so it is always full (the team's tagged units first, D28) | note 8; a half-empty row read as empty | 1 query, 1 grid |
| D237 | Home richness: the figures block (published units, compounds, developers, and the units by type as one bar, all counted by core), compounds with their available units, previews of the calculator, how it works and the FAQ, and the founders with the same portraits as About, side by side and equal (note 4). The hero's lines stand on the figures' floors with no empty band above (note 2); the verification block puts the "موثّقة" stamp beside its heading next to the table (note 3); the table's sub-labels "بإشراف الشريكة المحامية" / "الشريك المعماري" and their English are removed (note 5; the three seed texts deleted, scratch synced) | notes 2 to 5; real data only | page sections |
| D238 | Footer (note 9): the logo and one line, four link columns, a contact block (address, both phones each with call and WhatsApp, e-mail) and a bottom bar with the credit "تصميم وتطوير: مايكل خلف" / "Designed and developed by Michael Khalaf" linking to https://michaelkhalaf.com in a new tab (rel="noopener", the new tab announced to screen readers); changed by D254 | note 9 | 1 component |
| D239 | Header menus (note 13): open on click, or on hover after 140 ms; the panel's top padding is the hover bridge; they close only on a click outside or Escape (leaving with the pointer does not close); a click right after a hover-open keeps the menu open; opening one closes the other; keyboard as before | note 13: menus closed under the pointer | 1 component |
| D240 | Opportunities filters (note 10): a side panel on wide screens and a full sheet on phones with a sticky "show results · count" (works without JavaScript: the sheet is a checkbox toggle and the panel a GET form). Areas as a searchable checklist grouped governorate › area › district; several unit types; min and max for the amount to the owner, the instalment and the total contract price; bedrooms (5 = 5 and more), delivery year or state, compound and developer (searchable); the verified switch and the sort; removable chips and "clear all"; a live count; every filter in the URL (lists comma-joined, at most 40 values each); filtered pages stay noindex; cards 3 a row. Core takes the same lists and ranges (validated against active slugs and enums; a min instalment leaves out fully paid units) and serves the facets. Replaces the bar of D234 | note 10 | API + 1 page |
| D241 | Exit calculator (note 14): the inputs as one panel, then the result led by the difference (large, in the success colour), the cancel-vs-sell comparison drawn as two bars on one track, the details, then the main action after the result | note 14 | 3 files |
| D242 | Developers page as a B2B page (note 12): what Lokta offers (three cards from the approved developers text), live figures (units, compounds, developers), how a deal goes (four steps), and the partnership form with both phones. Words from the approved texts and the new labels only | note 12 | 1 page, labels |
| D243 | About (note 15): every company-voice text in the first person plural ("من نحن", "من خلال عملنا… لاحظنا"); the founders' own stories unchanged in their own voice; the problem and the idea side by side, the how-list as three cards, the founders' portraits beside their names | note 15 | 1 page, 2 texts |
| D244 | Passwords (note 17): every password field has a show/hide button; new passwords show their rules live and the confirmation says at once whether it matches. Site accounts: the server rule is now stricter (8 characters, at least one letter and one number) and the live rules are exactly that rule; errors in both languages. Staff (dashboard): the live check shows the staff rule (12 characters; after Q41 also a letter and a number) and the match. No server rule weakened | note 17 | 2 rules, 3 components |
| D245 | The sign-in sheet's drawing (note 16): a front elevation of a residential block in the Blueprint language (hairlines, levels at the reading start, a dimension chain with the paid segment in gold, one unit picked out in gold, a scale bar); numbers only, so it reads the same in both languages; decorative and hidden from screen readers. The dashboard's sign-in has no drawing and keeps none | note 16 | 1 component |
| D246 | Seller wizard (note 18), steps 1 and 2: the questions in numbered groups (where the unit is, its type, the contract; sizes and rooms, finishing and delivery, facade and features), each with one helper line and a check once its required answers are given; a required field left empty says so as soon as focus leaves it (core's error still wins). The rail, the progress line and the saved stamp were already there and stay. Same fields, same order, same saving, same data | note 18 | 3 files |
| D247 | Plain Arabic (note 6): every Arabic text we wrote is now clear, simple, professional MSA with the same meaning: 224 site strings (messages and 2 error pages), 65 seeded site texts (synced on scratch) and 87 core strings (e-mails, accounts, requests, seller, uploads, validation, 5 dashboard lines). Not touched: the client's texts (the platform story, the founders' stories, the company facts) and the legal texts Eng. Enas approved. Every change, before and after: `D:\coding\lokta-tools-r31\rewrite-log.tsv`. Two terms kept on purpose: "أوفر" (the market's own word, now "بلا أوفر") and "رقم اللوحة" for the unit code (the unit page's label) | note 6 | texts only |
| D248 | The privacy policy's cookie paragraph (note 1) is now the one sentence "نستخدم ملفات تعريف ارتباط ضرورية لتسجيل الدخول فقط، ولا نستخدمها للإعلانات أو لتتبّعك." / "We use only essential cookies for signing in, never for advertising or tracking.", still marked awaiting legal review (Q27 stays open) | note 1 | 1 seed text |
| D249 | The round is one commit part (Y1): the notes share files (the messages, the listing helpers, the home), so the parts cannot be cut apart after the fact without making up intermediate states | honest history | — |
| D250 | The dashboard keeps its spacing: it was already compact (cards 20/16 px, pages 24 px); only its password pages changed (D244) | checked, nothing to cut | — |
| D251 | Checks after Michael's review (Y1, second pass): the phone filter sheet's toggle (a hidden checkbox) is removed on wide screens, where the panel is always open, so it is no longer an invisible keyboard stop; unit card titles get 3 px of inline padding so their tap area is 26 px, not 20 (H13, 24 px minimum; the line does not move); the dashboard's show-password button and its field are 44 px on phones | accessibility sweep, H13 | 3 class changes |
| D252 | The sweep's covered-focus test counted a control as covered by the sticky filter panel it sits in; its copy for this round (`cdp-a11y-r1.mjs`, outside the repository) ignores a sticky container that holds the focused control itself. Checked by a probe first: the pills were visible and unobstructed | tool fix, not a site change | none |
| D253 | Lighthouse on this machine, one page at a time with 1 run (median of 3 where a page fell short): accessibility and best practices 100 everywhere; SEO fails only is-crawlable because scratch runs with indexing off (and the sign-in page has no meta description: it is noindex by design). Opportunities mobile scores 86 (budget 85) with TBT 207 ms (target 200; last round 182), measured while the machine was short of memory; re-measured on the real host with S1 | H14, S1 | none |
| D254 | The footer credit opens a WhatsApp chat with Michael (https://wa.me/201274550956) instead of michaelkhalaf.com, which has no website yet; same words, new tab, rel="noopener", the new tab still announced to screen readers | Michael 2026-12-05 | 1 line |

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q39 | Note 1 replaced the privacy policy's two-cookie paragraph (it named "lk_session" and "lk_signed_in", what each holds and when they are deleted) with one sentence | A. Keep the one sentence (built). B. Add the two names and the 30-day deletion back under it, for transparency | **A, built (reversible: 1 seed text).** Eng. Enas reviews it with Q27. **Michael 2026-12-05: A, keep the general sentence. Closed** |
| Q40 | Note 6 rewrote about 376 approved Arabic strings into MSA (D247) | A. Keep them (built). B. Revert any string from the log | **A, built.** The log lists each before and after so any one can be restored. **Michael 2026-12-05: A, keep them. Closed** |
| Q41 | Staff passwords require 12 characters but no letter or number; site accounts now require both (D244) | A. Keep the staff rule (built; the length is the stronger guard). B. Add letters and numbers to the staff rule too | A was taken first (safe, reversible). **Michael 2026-12-05: B. Built: StaffPasswords::rule() (12 characters, a letter and a number) on the set-password link and on changing your own password, admin:create checks the same, the dashboard's live checks show all three, tests in StaffTest and ReferenceDataTest. Closed** |

**Part Z (design round of 2026-12-06, Michael's brief: stage A quick fixes, speed and three directions; stage B after his choice):**

| # | Decision | Source | Change |
|---|---|---|---|
| D255 | Password fields (site sign-in, register and reset; dashboard sign-in, set-password link and own account): the input and its show/hide button share one left-to-right box, so the input's end padding and the button are on the same side (the right) in both languages and the icon never covers the text; Edge's own reveal and clear buttons are hidden so there is only one eye | Michael 2026-12-06 (A1) | 2 components, 2 style rules |
| D256 | The home hero's contract-floor rule is no longer gold: it was the one line crossing the whole hero; it is now the same faint rule as the other floors (the find, the tag and the building's top floors keep the gold) | Michael 2026-12-06 (A1) | 1 line |
| D257 | Unit cards prefetch on intent (pointer rest, keyboard focus, touch), not on sight: a list of 24 cards no longer asks the site for 24 unit pages before a choice, which queued ahead of the visitor's click (IntentLink) | Speed pass 2026-12-06 (A2) | 1 component, 2 cards |
| D258 | Signed-in pages and the wizard read the account and their data side by side (one Promise.all), not one after the other | Speed pass 2026-12-06 (A2) | 6 pages |
| D259 | Instant feedback: the heart turns at once while core saves (the form still posts without JavaScript); a filter dims the results with a thin gold bar along their top while the new list loads (aria-busy); a header or account tab shows a short gold rule under itself while its page is on its way (after 120 ms, still under reduced motion); saving a favourite re-renders My favourites only when it is sent from there | Speed pass 2026-12-06 (A2) | 3 components, 2 style rules |
| D260 | Dashboard: one chunk per screen (the main bundle 648 KB to 364 KB); the sidebar prefetches a screen on hover (kept 10 s, emptied after any save); commissions totals in one grouped query; the review sheet's duplicate rows load both units with the rows (it was one read per row) | Speed pass 2026-12-06 (A2) | app.tsx, Sidebar, 2 controllers, 1 relation |
| D261 | E-mail goes out after the answer: in a web request the outbox row is still written first, and the send runs once the response has gone out (PHP-FPM and LiteSpeed finish the response first), from the row as it then stands, so the visitor no longer waits for the mail server and a rolled-back row is never sent; commands and the scheduler still send at once; the every-minute retry is unchanged | Speed pass 2026-12-06 (A2) | Outbox, 1 test |
| D262 | The activity log and the outbox list their columns ($fillable) instead of guarding the id: a guarded model reads the table's columns from the database before its first write in every request | Speed pass 2026-12-06 (A2) | 2 models |
| D263 | Deploy: OPcache on, and php artisan optimize after every deploy (DEPLOY_NOTES section 2): measured locally, an empty request takes about 300 ms without OPcache and about 30 ms with it | Speed pass 2026-12-06 (A2) | DEPLOY_NOTES |
| D264 | Three direction previews for Michael's choice: `/preview/a` (paper and ink), `/preview/b` (the city at dusk), `/preview/c` (the schedule). Arabic only (`/en/preview/*` is a 404), noindex and nofollow whatever the site setting, linked from nowhere and absent from every sitemap; static, refreshed hourly. Their colours live only in `components/preview/preview.css` under `[data-preview]`: no live token changes until a direction is chosen (stage B) | Design round 2026-12-06 (A3) | web `app/[locale]/preview`, `components/preview`, `lib/preview.ts` |
| D265 | Gold marks key numbers only (the contract price, what the seller keeps, the difference, what the buyer pays now): never headings, labels or counts. On light surfaces gold is `#7D5B1D` (the logo's gold deepened: 5.50 on the cream, at least 4.95 on every second paper); on dark surfaces each direction has its own light gold. All 71 text and background pairs of the three directions pass AA (lokta-tools-r32/z3/contrast.py). Surface colours are inherited variables, so the nearest surface decides | Design round 2026-12-06 (A3) | `preview.css` |
| D266 | The worked example comes from the exit calculator's engine with the live settings (one cached call for the seller, one for the buyer: total 6,000,000, paid 1,500,000, 3 years): cancelling refunds 600,000 after the 15 % deduction on the total; selling through Lokta leaves 1,450,000 after the 50,000 transfer fee the seller pays the developer (Lokta 0); the difference 850,000; the buyer pays the owner 1,500,000 plus 1 % (60,000) and carries 4,500,000 on. It never says the seller gets everything back. The comparison with the brokers' market is new copy, marked on the page as a draft for approval, with no figures on the brokers' side | Design round 2026-12-06 (A3) | `lib/preview.ts`, `components/preview/Shared.tsx` |
| D267 | Open for Michael (stage B): two approved texts promise the seller back what they paid (`home.hero.cta_secondary` "لديك عقد؟ اعرضه واسترد ما دفعته" and `home.seller.body` "بِع عقدك واسترد ما دفعته"), while the seller pays the transfer fee. The previews use "بيع وحدتك"; rewording the two texts needs his approval | Design round 2026-12-06 (A3) | site texts (not changed) |

**Part Z, stage B (2026-12-07, Michael's answer to stage A: merge preview B with the live design; step 1 is one merged preview, /preview/d, for his approval before any rollout):**

| # | Decision | Source | Change |
|---|---|---|---|
| D268 | Stage A answered: the direction is preview B merged with the live design. `home.hero.cta_secondary` and `home.seller.body` stay exactly as approved, previews included (closes D267): preview B's hero now shows `home.hero.cta_secondary` as its second button (the sticky bar keeps the menu's label), and /preview/d shows both texts as stored (checked against the database text on the page). From now on only B and D are worked on; A and C are left exactly as they are (files kept, not deleted) | Michael 2026-12-07 | `DirectionB.tsx` 1 line, `lib/preview.ts` |
| D269 | `/preview/d`: the merged preview, built on the same terms as D264 (Arabic only, noindex and nofollow, linked from nowhere, absent from every sitemap, static, hourly). The strips of B and D link to each other; A and C keep their A, B, C links. D adds the live home's seller band (approved texts as they are) to B's sections | Stage B step 1 | `DirectionD.tsx`, route, `Shared.tsx` |
| D270 | D's colours live only under `[data-preview="d"]` (no live token changes): cream `#F9F0E6` base and paper `#F1E4D2`; one night-teal band (`#0B1F26`, panels `#12303A`); teal `#0B6B70` / `#5FD0D3` is the owner who sells and lilac `#5741BF` / `#C2B4FF` the buyer (B); gold `#D4B06A` fills the main action and the deal tag (live); gold text is `#7D5B1D` on cream and paper, `#E9C57E` on the night; the verified stamp is ink, never gold or teal; focus rings are ink on light and light on dark. 29 text and background pairs, all AA (`lokta-tools-r33/contrast-d.py`) | Stage B step 1 | `preview.css` |
| D271 | The live site is dark only (REV 6: base `#0A0D12`, one paper band per page at most), not cream: D's cream base follows the brief's readability rule (no dark base), so approving D means the rollout turns the site's base from dark to light, not a softening of the live colours (Q42) | Found 2026-12-07 | none |
| D272 | D's hero is the live hero redrawn on cream: on wide screens the ruled sheet with the Lokta building drawn to the price (its gold floors are the find), the three figures on their floors, the stamp and the tag; B's towers with their window grids replace the live plain blocks as the neighbours under the headline. On phones the live façade (the building on its side). B's single gold window is not drawn: the building's gold floors already are the lit find | Stage B step 1 (Q43 A) | `DirectionD.tsx` |
| D273 | D's parts: the worked example is B's bars on the page's one night band (Q44 A, Q45 A); the comparison keeps B's dark Lokta panel; cards are paper with the photo inset (radius 14 in 16), the contract price in deep gold, "pay the owner" and the card link in the buyer's lilac; the sticky bar is cream at 92 % with a hairline, its sell button outlined in the seller's teal; the seller band is paper with teal step numbers and a teal button; radii follow the live tokens (10 controls, 14 photos, 16 panels) | Stage B step 1 | `DirectionD.tsx`, `preview.css` |

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q42 | The base surface of the merged design (the live site is dark, D271) | A. Cream base, night teal only for accent sections (built in D). B. Keep the live dark base and add B's teal and lilac | **A, built.** It follows the readability rule; B keeps the live look but stays a dark page, B's weakness |
| Q43 | The hero, wide screens and phones | A. The live ruled sheet and building on cream, B's windowed towers as neighbours, the façade on phones (built). B. The same sheet and building on a dusk sky (a dark hero). C. B's skyline with one gold window, as in B | **A, built.** The building carries information (the price in floors); B and C put the first screen on dark |
| Q44 | The worked example | A. B's bars of what the owner paid (built). B. The calculator's current result layout (two columns, cancel and sell, the difference) | **A, built.** The bars show the 600,000 against 1,450,000 at a glance; B repeats the calculator page |
| Q45 | How many night-teal sections per page | A. One band (the worked example) plus dark panels (built). B. Two bands: the example and the seller band. C. None: dark panels only | **A, built.** One dark moment keeps the page light to read; B gives the seller a stronger colour block |
| Q46 | Buttons and the colour coding | A. Gold fills the main action; teal and lilac mark the sides (tags, labels, links, the seller's buttons) (built). B. B's coding on the buttons too: lilac fill for the buyer's action, teal for the seller's. C. Ink fill for the main action, gold for numbers and the tag only | **A, built.** Gold stays the brand's one action colour; B makes three button colours on one screen |

**Part Z, stage B round 2 (2026-12-07, Michael's answers on /preview/d: dark base, no cream sheet in the hero, the numbers first; /preview/e for his review):**

| # | Decision | Source | Change |
|---|---|---|---|
| D274 | Michael on D: Q42 is B, the live dark base (`#0A0D12`); the brief's "cream base, readability first" rule is withdrawn (readability on the dark base comes from contrast and type size); the cream ruled sheet leaves the hero; Lokta's numbers must be the star (the fees, high on the page, and the seller's reason to sell); Q43 to Q46 otherwise stand (Q45 no longer applies); the two home texts stay exactly. `/preview/d` is kept untouched: its full-page and first-screen shots are byte-identical to round 1 | Michael 2026-12-07 | none to D |
| D275 | `/preview/e` on D264's terms (Arabic only, noindex and nofollow, linked from nowhere, out of every sitemap, `/en/preview/e` a 404). Its colours live only under `[data-preview="e"]`: the live base `#0A0D12`, card surface `#161C25`, section surface `#10151C`, text `#E8ECF2` / `#A9B4C3`; B's night teal `#0B1F26` (panels `#12303A`); teal `#5FD0D3` the owner who sells, lilac `#C2B4FF` the buyer; the live gold `#D4B06A` for money figures and the main action; amber `#F0A452` only for the competitor placeholders; the live paper band `#E6E1D6` (teal `#0B6B70`) for the seller. 37 pairs, all AA (`lokta-tools-r33/contrast-e.py`) | Stage B round 2 | `DirectionE.tsx`, `preview.css`, route, strip |
| D276 | E's hero: the headline, lead and actions at the reading start; at the reading end Lokta's two fees as the largest type on the page (Alexandria ExtraLight, up to 144 px): 0% for the seller in teal, 1% for the buyer in lilac, both from the engine (the seller's Lokta fee on the example, the buyer's `buyer_fee_bp`), over the approved FAQ answer on fees; across the foot, B's skyline with every tower's window grid and the Lokta tower (the live building's roof box) lit gold, standing on the numbers band. Phones: the same order (headline, the two fees side by side, the button, the lead, the second action, the skyline strip cropped to keep the Lokta tower); the façade is not used (Q48) | Stage B round 2 (Q47 A, Q48 A, Q49 A) | `DirectionE.tsx` |
| D277 | Straight after the hero, on the night band: the worked example (6,000,000, 1,500,000 paid, 3 years) as three large figures from the engine, cancelling 600,000, selling through Lokta 1,450,000 (teal), the difference +850,000 (gold, the largest), each over its bar of what was paid (B); then the buyer's four figures (1,500,000, 60,000, 1,560,000 now, 4,500,000 to the developer) and the four rules (cancellation 15 %, refund, transfer fee 50,000, late fee 1 %) | Stage B round 2 | `DirectionE.tsx` |
| D278 | The comparison names Lokta, aqarexit and the brokers, with Lokta's own figures only (0 %, 1 %, due only when the transfer completes, 1,450,000 kept in the example). Every competitor cell (8) is a marked placeholder, "يحتاج تأكيد", never an estimate. For Michael's reference only, not used: PLAN 8.1 records aqarexit's own published fees as read 2026-11-17 (buyer 1.25 %, seller 0 %), so on those figures the seller's 0 % is not an edge over aqarexit and the buyer's 1 % is | Stage B round 2 (Q50) | `DirectionE.tsx` |
| D279 | E's section rhythm on the dark base: the hero on the base, fading to the night at its foot; the numbers on B's night teal; the comparison back on the base; the cards on the section surface; the seller on the live paper band (the page's one light band, as on the live home) | Stage B round 2 | `DirectionE.tsx`, `preview.css` |

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q47 | E's hero on wide screens (the cream sheet is gone) | A. The two fees as the centrepiece, B's skyline across the foot with the Lokta tower lit gold (built). B. The live Lokta building drawn large and lit gold at the reading end, the two fees and +850,000 written on its floors (the building as the figure board). C. B's skyline full height behind the headline, with the seller's +850,000 as the hero figure and the fees in a strip under the actions | **A, built.** The fees are the first thing read and the skyline keeps B's mood without competing; B keeps more of the live drawing but crowds the figures; C leads with the seller only, where the fees speak to both sides |
| Q48 | E's hero on phones | A. The same order as wide screens: headline, the two fees side by side, the button, the skyline strip (built). B. Keep the live façade (the building on its side) with the two fees inside it in place of today's price | **A, built.** The fees fit the first screen at 72 px; in the façade they would share the frame with the headline and shrink |
| Q49 | The colour of the two fee figures | A. Each side's colour: 0 % in teal (seller), 1 % in lilac (buyer); gold for money figures (built). B. Both in gold, as every key number (D265) | **A, built.** The fees are where the colour coding is learnt; gold then stays for the money the seller keeps |
| Q50 | Naming a competitor on the public site | A. Keep the aqarexit and brokers columns, filled by Michael with sourced figures, and have the comparison read by Eng. Enas before launch (built as placeholders). B. Compare with "other platforms" and "brokers" without a name | **A, built as placeholders.** A named, sourced comparison is the strongest; a legal read first because it names a company |

**Part Z, stage B round 3 (2026-12-07 and 08, Michael's answers on /preview/e: keep it, no competitor named, the paid-share bar back on the cards):**

| # | Decision | Source | Change |
|---|---|---|---|
| D280 | Michael on E: he likes it; the hero, the night numbers band, the section order and the side colours stay (Q47 A, Q49 A); Q48 stays as built (no sideways building on phones). Q50: no mention of aqarexit anywhere, by name, as "other platforms" or as a column; D278's competitor column and its 8 placeholders are removed. The two home texts stay exactly | Michael 2026-12-07 | `DirectionE.tsx`, `preview.css` (`.pe-tbc` removed) |
| D281 | The comparison is now Lokta against the regular resale market (brokers and classified ads): two columns, "سوق إعادة البيع المعتاد" and "لقطه", in Lokta's own words, rows price, numbers, procedure, commission, plus "ما يبقى للبائع" (Q51). The market's side is words only: no broker rate or amount is stated anywhere. Lokta's side carries 0 % (teal), 1 % (lilac) and 1,450,000 (gold) from the engine in the band's figure type (Alexandria ExtraLight, up to 48 px). Marked as a draft for the partner lawyer. "قبل نشر الوحدة" was dropped from the numbers row: verification is its own status (`verified_at`), so not every published unit has been checked. Phones: one card per row, the market's words then Lokta's under a hairline | Stage B round 3 | `DirectionE.tsx`, `preview.css` |
| D282 | The paid-share bar is back in every card: the original Phase 5 card's paid-against-remaining line (`1772883`, `UnitCard.tsx`), not preview C's 20-cell strip (Z3, 2026-12-06). Redrawn for the dark base: 8 px, round ends, the paid part from the reading start (the original was anchored at the end, which put it under the remaining amount in RTL, fixed later by `DimensionLine`) in the seller teal `#5FD0D3` over a muted track `#2E3846` outlined in the live `line-strong` `#5C6B80`; above it, as text, "دفع المالك 35% من سعر التعاقد" and "2,940,000 من 8,400,000", so the colour never carries it alone. Real data: each unit's `paid_percent`, `paid_amount` and contract price | Stage B round 3 (Q52) | `DirectionE.tsx`, `preview.css` |
| D283 | Contrast for round 3: 39 pairs, all AA; the bar (non-text, 3:1): teal on track 6.47, track outline on card 3.15, teal on card 9.33 | Stage B round 3 | `lokta-tools-r33/contrast-e.py` |
| D284 | A rollout plan is drafted, not built: `docs/ROLLOUT_PLAN_DRAFT_2026-12-08.md` (tokens first, then home, opportunities, unit page, calculator, about, developers, auth, the seller wizard, My account redesigned, the dashboard, then e-mails and the exit report; the bar's path into the dashboard and e-mails; risks; estimates) | Stage B round 3 | docs only |
| D285 | `next dev` writes `web/AGENTS.md` on every start; it is neither ignored nor committed today and was removed by hand after each drafting server (Q53) | Stage B round 3 | none |

| # | Question for Michael | Options | Recommended |
|---|---|---|---|
| Q51 | The comparison's fifth row, "ما يبقى للبائع" (1,450,000 in the example) | A. Keep it as its own row (built). B. Drop it and keep 1,450,000 only in the numbers band above | **A, built.** The brief asks for 1,450,000 to stand out in Lokta's column, and no other row is about what the seller keeps; the market's cell stays qualitative |
| Q52 | The colour of the card's paid-share bar | A. The seller teal (built). B. Gold | **A, built.** Gold already means the contract price on the same card, so a gold bar would read as part of the price; teal is the owner's side, and the share is what the owner has paid |
| Q53 | `web/AGENTS.md`, generated by `next dev` | A. Ignore it (`web/.gitignore`). B. Commit it. C. Keep removing it by hand | **A.** It is generated and rewritten on each start, tied to the Next version; nothing in the repository depends on it |

---

## 3. Data model (Q6: option A in 3.1, 3.2 and 3.3; in 3.4 A blocks and B warns; decided 2026-11-17)

Per the handover, listings and lead forms are designed with Michael. The options are kept for the record.

### 3.1 Units: one table or case + listing

| Option | Shape | Cost | Risk | Changes |
|---|---|---|---|---|
| **A. One `units` table (recommended)** | the seller's submission and the public listing are the same row; public fields are whitelisted by one API resource | fewest tables, simplest queries | a private field could leak if a resource is written carelessly: covered by a test that fails on any non-whitelisted field | private columns (unit number, contract number, documents) never leave core |
| B. `cases` + `listings` (aqarexit's shape) | the private case and its public listing are separate rows | more tables and syncing | the two drift apart (aqarexit shows inconsistent figures) | allows several listings per case, which we do not need |

### 3.2 Compounds and developers

| Option | Shape | Cost | Risk |
|---|---|---|---|
| **A. Managed lists + "other" (recommended)** | `developers`, `compounds` (developer, area, names AR/EN, slug, intro text, published flag); the seller picks from the list or types "other", and the admin maps it on review | admin work per new name | a wrong mapping, mitigated by a merge tool and the log |
| B. Free text, normalised later | as aqarexit | none at first | compound pages impossible to build cleanly; duplicates ("Palm hills" vs "palm Hills") |

Compound pages (in scope) need A.

### 3.3 Areas (decided 2026-11-17: three levels)

Governorate > area > district (e.g. Cairo > New Cairo > Fifth Settlement), one `areas` table with `parent_id`
(already in place). Compounds belong to the most specific level known; a unit stores the most specific level the
seller picked.

**Which level carries the unit code (proposal, recommended): the area.** A district takes its area's code (a unit in
Fifth Settlement is `LK-NC-…`). Codes stay short and few (42 today), the board's example `LK-NC-0124` keeps working,
and a code never says more about the location than the page already does. Alternative: a code per district (more
codes to invent and keep unique, and longer unit codes).

The revised list (`core/database/data/areas.php`; 10 governorates, 42 areas, 19 districts), approved by the client
as it is (2026-11-25, K1: governorates offered as a choice are shown as one vertical list):

| Governorate | Area (code) | Districts |
|---|---|---|
| القاهرة / Cairo | القاهرة الجديدة / New Cairo (**NC**) | التجمع الخامس / Fifth Settlement · التجمع الأول / First Settlement · التجمع الثالث / Third Settlement · الرحاب / El Rehab · القطامية / Katameya · النرجس / El Narges · الياسمين / El Yasmeen · اللوتس / El Lotus · الأندلس / El Andalus · بيت الوطن / Beit El Watan · المربع الذهبي / Golden Square |
| القاهرة / Cairo | العاصمة الإدارية الجديدة / New Administrative Capital (**AC**) | الحي السكني الثالث (R3) / Residential District 3 (R3) · الحي السكني الخامس (R5) / Residential District 5 (R5) · الحي السكني السابع (R7) / Residential District 7 (R7) · الحي السكني الثامن (R8) / Residential District 8 (R8) · داون تاون / Downtown · حي المال والأعمال / Central Business District |
| القاهرة / Cairo | مدينة المستقبل / Mostakbal City (**MC**) | – |
| القاهرة / Cairo | مدينتي / Madinaty (**MD**) | – |
| القاهرة / Cairo | الشروق / El Shorouk (**SH**) | – |
| القاهرة / Cairo | مدينة بدر / Badr City (**BD**) | – |
| القاهرة / Cairo | هليوبوليس الجديدة / New Heliopolis (**NH**) | – |
| القاهرة / Cairo | مصر الجديدة / Heliopolis (**HL**) | – |
| القاهرة / Cairo | مدينة نصر / Nasr City (**NS**) | – |
| القاهرة / Cairo | المعادي / Maadi (**MA**) | دجلة المعادي / Degla Maadi · زهراء المعادي / Zahraa El Maadi |
| القاهرة / Cairo | المقطم / Mokattam (**MK**) | – |
| الجيزة / Giza | الشيخ زايد / Sheikh Zayed (**SZ**) | – |
| الجيزة / Giza | زايد الجديدة / New Zayed (**NZ**) | – |
| الجيزة / Giza | السادس من أكتوبر / 6th of October (**OC**) | – |
| الجيزة / Giza | حدائق أكتوبر / October Gardens (**OG**) | – |
| الجيزة / Giza | القرية الذكية / Smart Village (**SV**) | – |
| القليوبية / Qalyubia | العبور / El Obour (**OB**) | – |
| الشرقية / Sharqia | العاشر من رمضان / 10th of Ramadan (**TR**) | – |
| الإسكندرية / Alexandria | سموحة / Smouha (**SM**) | – |
| الإسكندرية / Alexandria | سيدي جابر / Sidi Gaber (**SG**) | – |
| الإسكندرية / Alexandria | سان ستيفانو / San Stefano (**ST**) | – |
| الإسكندرية / Alexandria | المنتزه / Montaza (**MZ**) | – |
| الإسكندرية / Alexandria | العجمي / Agami (**AG**) | – |
| الإسكندرية / Alexandria | كينج مريوط / King Mariout (**KM**) | – |
| الإسكندرية / Alexandria | برج العرب الجديدة / New Borg El Arab (**BA**) | – |
| الدقهلية / Dakahlia | المنصورة الجديدة / New Mansoura (**NM**) | – |
| مطروح (الساحل الشمالي) / Matrouh (North Coast) | الساحل الشمالي / North Coast (**SL**) | – |
| مطروح (الساحل الشمالي) / Matrouh (North Coast) | العلمين الجديدة / New Alamein (**NA**) | – |
| مطروح (الساحل الشمالي) / Matrouh (North Coast) | سيدي عبد الرحمن / Sidi Abdel Rahman (**SA**) | – |
| مطروح (الساحل الشمالي) / Matrouh (North Coast) | الضبعة / El Dabaa (**DB**) | – |
| مطروح (الساحل الشمالي) / Matrouh (North Coast) | رأس الحكمة / Ras El Hekma (**RH**) | – |
| مطروح (الساحل الشمالي) / Matrouh (North Coast) | مرسى مطروح / Marsa Matrouh (**MM**) | – |
| السويس / Suez | العين السخنة / Ain Sokhna (**SK**) | – |
| السويس / Suez | الجلالة / Galala (**GL**) | – |
| البحر الأحمر / Red Sea | الغردقة / Hurghada (**HG**) | – |
| البحر الأحمر / Red Sea | الجونة / El Gouna (**GN**) | – |
| البحر الأحمر / Red Sea | سهل حشيش / Sahl Hasheesh (**HS**) | – |
| البحر الأحمر / Red Sea | مكادي / Makadi Bay (**MB**) | – |
| البحر الأحمر / Red Sea | سوما باي / Soma Bay (**SB**) | – |
| البحر الأحمر / Red Sea | مرسى علم / Marsa Alam (**MR**) | – |
| جنوب سيناء / South Sinai | شرم الشيخ / Sharm El Sheikh (**SS**) | – |
| جنوب سيناء / South Sinai | دهب / Dahab (**DH**) | – |

Changes from the first draft: El Obour moved to Qalyubia and 10th of Ramadan sits in Sharqia (their real
governorates); Borg El Arab reads New Borg El Arab; added Badr City, Heliopolis, Maadi, Mokattam, Smart Village,
Sidi Gaber, San Stefano, Montaza, Agami, King Mariout, New Mansoura, El Dabaa, Marsa Matrouh, Makadi Bay, Marsa
Alam, Dahab and the districts of New Cairo, the New Capital and Maadi.

### 3.4 Duplicate contract key

| Option | Key | Catches | Misses |
|---|---|---|---|
| **A. Developer + normalised contract number, with developer + compound + normalised unit number as a second key (recommended)** | unique among active units | the same contract listed twice, even with other photos or prices | a contract number typed wrongly, caught by the second key |
| B. sha256 of the uploaded contract file | exact file | re-uploads of the same file | any re-scan or photo |
| C. Both A and B | | most cases | |

Decided 2026-11-17: A blocks, B (file sha256) only warns the admin.

### 3.5 Money and enums

- Money as integer EGP (no piastres) in `BIGINT UNSIGNED`; percentages as basis points (`100` = 1%).
- Every choice (type, finishing, frequency, state) stored as a **code**, translated per language: avoids aqarexit's
  Arabic values on the English site.
- Monthly-equivalent installment computed in one place (for matching, sorting, compare).

### 3.6 Tables for the rest of the platform (option A everywhere)

| Table | Key columns |
|---|---|
| `users` | name, email, password, phone, locale, email_verified_at |
| `admin_users`, `admin_roles` | separate from public users (handover 2.3: roles in their own table) |
| `developers` | name_ar, name_en, slug, published |
| `areas` | parent_id, name_ar, name_en, slug |
| `compounds` | developer_id, area_id, name_ar, name_en, slug, intro_ar, intro_en, published |
| `units`, `unit_photos`, `unit_documents`, and the other seller-flow tables | superseded by the seller spec: see 3.7 |
| `buyer_budgets` | user_id, cash_available, max_installment, frequency, target_price, min_bedrooms, delivery_pref |
| `buyer_budget_areas`, `buyer_budget_compounds`, `buyer_budget_types` | pivots |
| `favorites` | user_id, unit_id |
| `unit_requests` | unit_id, buyer_id, note, readiness, fee_consent_amount, fee_consent_at, state |
| `deals` | unit_id, buyer_id, seller_id, stage, opened_at, completed_at, cancelled_reason |
| `deal_stage_events` | deal_id, from, to, note, admin_id, at |
| `commissions` | deal_id, base_amount, rate_bp, amount, vat_bp, vat_amount, status, invoiced_at, collected_at, reference |
| `settings` | key, typed value, group (calculator, fees, contact facts), updated_by |
| `developer_policies` | developer_id, overrides of calculator settings (penalty range, refund rule, transfer fee) |
| `report_indicators`, `report_issues` | admin-edited figures with sources and dates; optional PDF issues |
| `site_texts` | key, ar, en, is_placeholder, source (client / placeholder), updated_by |
| `partnership_requests`, `contact_messages` | form data, state, notes |
| `activity_log` | who, what, before/after |
| `mail_outbox` | handover 2.5: row first, then send; retried by the scheduler |

### 3.7 Migrations for the seller flow (approved 2026-11-17)

In run order. Nothing is deployed yet, so the skeleton's own `users` migration is edited rather than altered.
Money is `BIGINT UNSIGNED` whole EGP; every choice is a short code string; private columns never appear in a
public API resource (one whitelist test).

| # | Migration | Columns and indexes |
|---|---|---|
| 1 | `users` (edit skeleton) | + `phone` (string 20), `locale` (char 2, default `ar`) |
| 2 | `admin_users`, `admin_roles` | name, email unique, password, role (`admin` / `reviewer`), locale, is_active, last_login_at |
| 3 | `settings` | key unique, value JSON, type, group, updated_by → admin_users. Seller-flow keys: `receipts_required`, `installment_check_tolerance_pct`, `id_retention_days`, `draft_id_retention_days`, `description_min`, `description_max`, `photo_max_count`, `buyer_fee_bp` (100), `vat_bp` (0), `transfer_fee_payer` (seller), `transfer_fee_mode`, `transfer_fee_bp` / `transfer_fee_fixed`, calculator keys (4.2) |
| 4 | `areas` | parent_id (null = governorate), code (string 4, unique, nullable on governorates), name_ar, name_en, slug unique, sort, is_active |
| 5 | `developers` | name_ar, name_en, slug unique, is_active |
| 6 | `compounds` | developer_id, area_id, name_ar, name_en, slug unique, is_active; index (developer_id) |
| 7 | `features` | code unique, group, name_ar, name_en, applies_to (JSON list of main types), sort, is_active (seeded from 2.2.5) |
| 8 | `units` | **owner and state:** seller_id → users, state (8 codes, 2.2.6), step_reached, serial unique nullable (at first submit), code unique nullable (at publish), slug unique nullable · **step 1:** developer_id / developer_other, compound_id / compound_other, area_id / area_other, main_type, sub_type, contract_number, unit_number (both private), contract_year · **duplicate keys:** contract_key, unit_key (normalised, indexed) and `active_contract_key`, `active_unit_key` (unique, filled only while submitted, changes_requested, published or reserved; MariaDB has no partial indexes, and NULLs do not collide) · **step 2:** size_m2, garden_m2, roof_m2 (decimal 8,2), floor (a short code: basement, ground, mezzanine, 1 to 40; built as a code rather than a number so mezzanine needs no special value, 2026-11-17), bedrooms, bathrooms, finishing, delivery_status, delivery_year, facade (4-bit set), description · **step 3:** total_price, paid_amount, remaining_amount (stored generated column total − paid, for filters and sort), market_price_estimate, installment_amount, installment_frequency, next_due_date, years_left, annual_extra_amount (null = no), accepts_less, lowest_accepted_amount, has_overdue, overdue_count, overdue_amount, overdue_settlement (`self` | `deduct`, 2.2.12; new migration in phase 4), maintenance_due, delivery_payment (2.2.9 point 3) · **flags:** verified_at, verified_by, deal_tag (bool) · **dates:** submitted_at, published_at, withdrawn_at, withdraw_reason, rejected_at · indexes for the default sort (accepts_less, published_at) and the listing filters |
| 9 | `unit_feature` | unit_id, feature_id; primary key on both |
| 10 | `unit_photos` | unit_id, kind (`photo` / `floor_plan`), is_project_image (the "صورة من المشروع / Project image" label), path base, sort, width, height, bytes |
| 11 | `unit_documents` | unit_id, type (`contract`, `schedule`, `national_id_front`, `national_id_back`, `receipt`, `statement`), path (private disk), original_name, mime, bytes, sha256 (indexed, for the 3.4 B warning), status (`uploaded` / `approved` / `needs_replacement`), review_note, reviewed_by, reviewed_at, purge_after, purged_at |
| 12 | `unit_declarations` | unit_id, user_id, kind (`no_over`, `owner_not_broker`, `data_matches`, `terms_privacy`), text_version, accepted_at, ip |
| 13 | `unit_reviews` | unit_id, admin_id, outcome (`changes_requested`, `rejected`, `published`, `published_verified`), reason, notes per field or document (JSON), created_at |
| 14 | `unit_pending_changes` | unit_id, changes (JSON: field → old, new), state (`pending` / `approved` / `rejected`), submitted_at, reviewed_by, reviewed_at, note (2.2.7) |
| 15 | `duplicate_attempts` | user_id, unit_id (the attempt), matched_unit_id, key_kind (`contract` / `unit` / `file_sha256`), stage (`step1` / `submit` / `upload`), blocked (bool), created_at |
| 16 | `exit_reports` | unit_id, kind (`declared` / `verified`), locale, inputs JSON, settings snapshot JSON, results JSON, pdf_path, generated_at |
| 17 | `activity_log` | actor_type, actor_id, subject_type, subject_id, action, before JSON, after JSON, reason, created_at (verified on and off, market price edits, deal tag, admin edits) |
| 18 | `mail_outbox` | to, locale, template, payload JSON, state, attempts, last_error, sent_at (handover 2.5) |

Deals, commissions, budgets, favorites and requests come in later migrations (phases 3 and 7). The skeleton's
`cache`, `jobs` and `sessions` tables stay as they are.

---

## 4. Calculator

### 4.1 Inputs

**Seller tab:** total contract price, total paid so far, contract date (or years paid), developer (optional, picks
up that developer's policy), overdue installments (optional).

**Buyer tab:** contract price (old), developer price today for a similar unit. No transfer fee in the buyer's figures
(decided 2026-11-17).

### 4.2 Formula (as proposed, decided 2026-11-17; transfer fee and VAT updated the same day; every constant is a setting)

```
S = settings, or the developer's policy when one exists

Cancellation
  penalty_min   = total_price * S.penalty_pct_min           # basis: total price (S.penalty_basis = total | paid)
  penalty_max   = total_price * S.penalty_pct_max
  late_fees     = overdue_amount * S.late_fee_pct            # optional
  refund_min    = max(0, paid - penalty_max - late_fees)
  refund_max    = max(0, paid - penalty_min - late_fees)
  refund_years  = S.refund_rule == mirror ? years_paid : S.refund_years_fixed
  refund_pv_min = present value of refund_min paid evenly over refund_years at S.discount_rate   # shown only when S.show_present_value (default OFF, decided 2026-11-17)
  zone          = wipeout | deep_loss (> S.deep_loss_ratio) | moderate_loss

Transfer through the platform
  recovery      = paid                                       # 0% Lokta commission for the seller
  transfer_fee  = S.transfer_fee_mode == pct ? contract_price * S.transfer_fee_bp : S.transfer_fee_fixed
                  # paid by S.transfer_fee_payer (default seller, decided 2026-11-17) to the developer, not to Lokta;
                  # a developer policy can override mode, rate or amount
  given_up      = accepts_less ? paid - lowest_accepted : 0
  arrears       = has_overdue and overdue_settlement == deduct ? overdue_amount : 0   # 2.2.12; buyer total unchanged
  seller_net    = recovery - (transfer_fee if payer is seller) - given_up - arrears
  advantage     = seller_net - refund (nominal, and present value when S.show_present_value)

Buyer
  fee           = round(contract_price * S.buyer_fee_pct)    # 1%
  fee_vat       = fee * S.vat_bp                            # vat_bp = 0 (client confirmed, decided 2026-11-17)
  gain          = developer_price_today - contract_price - fee - fee_vat   # no transfer fee on the buyer side
```

### 4.3 Market values to research (each with a source and a date, stored in settings)

1. Cancellation (refund) deduction in Egyptian developer contracts: typical range and its basis (total price or
   amount paid); differences between large developers.
2. Refund schedule after cancellation: lump sum vs installments; usual period (mirroring the payment period or
   fixed).
3. Late-payment penalties: rate and basis (per month or per year, on the overdue amount), grace period, when
   cancellation is triggered (number of missed installments).
4. Developer assignment (transfer) fee: percentage or fixed amount and its basis (the payer is decided: the seller).
5. Conditions on assignment: minimum paid share before a developer allows transfer, blackout periods, approval time.
6. Maintenance deposit at delivery (percentage of price) and whether it transfers.
7. A discount rate for the present-value line (for example the Central Bank of Egypt's rate); the line is a
   setting, OFF by default (decided 2026-11-17).
8. ~~VAT on the commission~~: settled, the client confirmed no VAT on the 1% (`vat_bp` = 0).

Method: public sources only (developer contract terms published online, law firm and press articles, court
summaries), at least two independent sources per value, each recorded with URL and date; values marked "market
average" on the page. The client reviews the numbers before launch.

**Phase 6 plan approved (Michael 2026-11-24), with these answers:**

- J1: a value is a range supported by at least two independent sources, never a single average. A developer's own
  published terms count alone for that developer only.
- J2: the client decides whether the cancellation deduction is taken from the total price or from the amount paid;
  the findings table asks it, with what each developer does.
- J3: no developer is named publicly unless the policy comes from its own published terms and the client approves
  it; until then the market range only.
- J4: the default refund period is a dashboard setting the client changes; it starts from what most sources say.
- J5: late fees are an optional line in the calculator.
- J6: the 50% deep-loss line stays a labelled display threshold, editable in the dashboard.
- J7: if the present-value line is ever switched on, the Central Bank of Egypt's overnight deposit rate, dated.
- J8: values are re-checked every 6 months; after 12 months a value is marked "under review".
- J9: the reports page shows only the client's indicators at launch; our own listing statistics come later, and
  only for groups of at least 30 cases.
- J10: sources (names, links, dates) are NOT shown on the public site. They stay internal: in the dashboard next to
  each value and in the findings table for the client. On the public site each value shows only its range and
  "checked <month year>"; the reports page shows the values without source links.
- J11: the buyer types the developer's price today; no researched prices per area at launch.
- J12: the calculator stores nothing and needs no sign-in.
- Order: research first; the findings table goes to Michael before anything is loaded into settings.
- Client's answers (2026-11-25, relayed by Michael): cancellation 15% of the total unit price, one value (J2: total
  price); refund in one payment (J4); default transfer fee a fixed EGP 50,000 (a seller's own figure in step 3
  replaces it); late-payment penalty 1% of each late installment, charged once, whatever the installment period (J5:
  the line is on); the maintenance deposit moves to the buyer with the transfer (an information note). Loaded as
  confirmed, dated 2026-11-25 (D61-D64). Not answered: the transfer-conditions note (V5, left out) and the legal notes.
- Later the same day (Michael, K2-K6 in section 2): legal notes approved; deep-loss line 25%; maintenance deposit
  "usually 8% to 10%, moves to the buyer" as confirmed; one transfer-conditions line (V5); no developer named
  publicly.

### 4.4 Exit report PDF content (proposal)

Unit summary · the seller's figures (marked "as declared" until verified) · cancellation scenario (range, refund
period, present value) · transfer scenario · difference · assumptions with their source and date · disclaimer (client
text) · reference number and date. Arabic and English versions; fonts embedded with a Unicode map so the text is
selectable (aqarexit's PDFs are not).

PDF engine (**Q17**): **mPDF (decided 2026-11-17)**: pure PHP, shapes Arabic and RTL, runs on shared hosting. Dompdf:
poor Arabic shaping. Headless Chrome (Browsershot): best rendering, needs Chrome on the server, unlikely on shared
hosting.

---

## 5. Where we improve on aqarexit (proposals)

Each item is a proposal for Michael to accept or drop.

### 5.1 UX

1. Enums as codes, so the English site is fully English (aqarexit shows Arabic values on `/en`).
2. Cross-field money checks (2.2); impossible figures cannot be saved.
3. Real pages for listings (`?page=2` with its own canonical) instead of "show 48 more".
4. Compound pages and a compounds index (aqarexit has none).
5. Calculator: settings per developer, late fees and transfer fee shown; present value of the refund as a setting,
   OFF by default (decided 2026-11-17).
6. The language switch is a real link to the same page in the other language.
7. "Total due now" shows only cash due now; the 1% appears as "due on completion" (aqarexit adds it to today's total).
8. Return-to-action after login (the favorite or request completes after sign-in).
9. Readable unit URLs (5.2) and the unit code shown and searchable.
10. A partnership form on the developers page (aqarexit has only a WhatsApp link).
11. The dark, luxury design direction from the brief, with accessible contrast (WCAG AA) checked in both languages.

### 5.2 SEO basics (within scope)

1. Canonical + hreflang (ar-EG, en, x-default) on **every** page (aqarexit misses them on home and legal pages).
2. Unique titles per page with a length budget; unit titles: compound + type + bedrooms + area + code.
3. Sitemap index split by type and language, real `lastmod` from data, listed units only; no 4 MB single file.
4. robots.txt without prefix traps (aqarexit's `/buy` rule blocks `/buyers`); filtered and sorted listing URLs are
   `noindex, follow` with a canonical to the clean page, not disallowed (Michael 2026-11-28, H2).
5. Structured data: Organization + WebSite on home, BreadcrumbList everywhere, FAQPage on the FAQ,
   `RealEstateListing` with an `Offer` on unit pages (instead of a bare Product), ItemList on listings and compound
   pages.
6. Server-rendered first paint everywhere (handover 2.2): cards, prices and text in the HTML.
7. Unit slug `/{compound}-{type}-{bedrooms}-bedrooms-{code}` with the unit code from 2.2.8 (`lk-nc-0124`); old slugs
   redirect 301 when data changes.

### 5.3 Performance

1. Send the browser only the message namespaces a page uses (aqarexit ships 82–95 KB of catalogue on every page).
2. A page-weight budget per template, checked with the handover's crawler/Lighthouse scripts; the listing well under
   aqarexit's 806–848 KB HTML.
3. Images resized to fixed widths, WebP, lazy below the fold, fixed aspect ratio (no layout shift).
4. ISR on public pages; core answers from a versioned file cache (handover 2.2).

---

## 6. Texts needed from the client

Agreement clause 7: the client supplies every text in Arabic and English and is responsible for its content.
Until a text arrives, we draft a placeholder, flag it in `site_texts.is_placeholder`, and the dashboard lists it.

Michael 2026-11-25 (K7): we write every placeholder text in Arabic and English in the next session, and the client
reviews later. The legal ones (rows 6, 7, 8, 8a, 9, 10; row 8 added by Michael 2026-11-26) are marked "awaiting
legal review" for Eng. Enas before launch.

Written 2026-11-26 (K7): every site text is now ours or the client's; none is a placeholder. Each text carries its
state in `site_texts.source`: `ours` (written by us, the client reviews), `legal_review` (awaiting legal review),
`client`. The dashboard overview counts the texts by state and lists those awaiting legal review (D72).

Legend: **P** = we draft a placeholder now; **C** = client text required before launch, with a placeholder only so the
page works; **F** = a fact we must not invent (left visibly empty until supplied); **ours** = written by us
2026-11-26, the client reviews; **legal review** = written by us (or the client's text), awaiting legal review.

| # | Text | AR | EN | Mark |
|---|---|---|---|---|
| 1 | Site name: لقطة / Lokta (decided 2026-11-17, Q2) | ✓ | ✓ | done |
| 2 | Home: hero, value proposition, seller and buyer sections, steps, CTAs | ✓ | ✓ | ours (board copy; the review paragraph is the client's) |
| 3 | About page | ✓ | ✓ | client (founders' stories and platform story as written, typos fixed only; Eng. Enas's story in the feminine; EN our draft translation for the client, Michael 2026-11-26) |
| 4 | How it works: seller journey, buyer journey, fees | ✓ | ✓ | ours |
| 5 | FAQ questions and answers | ✓ | ✓ | ours (10 pairs); pair 10 uses the K2 legal notes: client (legal review approved 2026-12-04) |
| 6 | Privacy policy | ✓ | ✓ | client (legal review: approved by Eng. Enas, 2026-12-04, D222) |
| 7 | Terms and conditions | ✓ | ✓ | client (legal review: approved by Eng. Enas, 2026-12-04, D222) |
| 8 | Seller notices and declarations: owner-only notice, no-over modal, owner-not-broker, data matches documents (2.2.1, 2.2.2) | ✓ | ✓ | client (legal review: approved by Eng. Enas, 2026-12-04, D222) |
| 8a | Privacy policy paragraph on national ID copies and their retention: 90 days after sold, withdrawn or rejected; 180 days for abandoned drafts (2.2.8, option A) | ✓ | ✓ | client (legal review: approved by Eng. Enas, 2026-12-04, D222) |
| 8c | Transfer fee note: "the developer's transfer fee (paid by you to the developer, not to Lokta)" on step 3, the review step, the calculator and the exit report | ✓ | ✓ | ours |
| 8b | Seller e-mails (8, 2.2.7) and the "48 hours" promise | ✓ | ✓ | P → C |
| 9 | Buyer fee consent wording | ✓ | ✓ | client (legal review: approved by Eng. Enas, 2026-12-04, D222) |
| 10 | Calculator and exit report disclaimers | ✓ | ✓ | client (legal review: approved by Eng. Enas, 2026-12-04, D222) |
| 11 | Exit report PDF wording (headings, explanations) | ✓ | ✓ | ours |
| 12 | Developers page intro and partnership points | ✓ | ✓ | ours |
| 13 | Reports page intro and methodology | ✓ | ✓ | ours |
| 14 | Initial indicators for the reports page (with sources) | ✓ | ✓ | F |
| 15 | Contact facts: phone, e-mail, address, working hours, social profiles | | | client (2026-12-04): address and two numbers for calls and WhatsApp (D221); team e-mail, working hours and social profiles still to come (Phase 9) |
| 16 | Company facts for markup and footer: legal name, founding year | | | client (2026-12-04): legal name and founding year (D221) |
| 17 | Compound intros (per compound) | ✓ | ✓ | none written: the data has only the invented sample compounds (K7: only compounds in the data); the index intro is ours |
| 18 | E-mail templates (about 20, listed in 2.x). Written so far as placeholders (`core/lang/{ar,en}/mail.php`): confirm your e-mail, reset your password, new budget (to the team) | ✓ | ✓ | P → C |
| 19 | Form labels, hints, validation and error messages (account pages: `web/messages/*.json` `account`; core validation and account messages: `core/lang/{ar,en}/validation.php`, `accounts.php`) | ✓ | ✓ | P (we write; client reviews) |
| 20 | Unit state and deal stage labels shown to users | ✓ | ✓ | P |
| 21 | Meta titles and descriptions per page | ✓ | ✓ | P → C |
| 22 | Logo files (have: navy and transparent PNG), favicon, social image | | | have the logo as a PNG (2026-12-04); our redrawn vector set (D218); favicon and social images made from it; a vector source file from the client is still welcome |
| 23 | Seller wizard texts: the web pages (`web/messages/*.json` `sell`, `account.units`), step checks, duplicate notice, upload refusals; e-mails "received", "withdrawn" and the team notices (`core/lang/{ar,en}/seller.php`, `uploads.php`, `mail.php` `unit_received`, `unit_team`, `unit_notice`). The exit report labels are site texts (group `exit_report`, rows 10 and 11) | ✓ | ✓ | P → C |
| 24 | Listing and request texts: card and unit page labels, filters, the request form, the forms, My requests (`web/messages/*.json` `listing`, `forms`, `account.requests`; `core/lang/{ar,en}/listing.php`, `requests.php`, `mail.php` `request_received`, `team_facts`); the fee consent and request note are site texts (`buyer.*`, row 9) | ✓ | ✓ | P → C |

---

## 7. Phases (checklists, no durations)

Durations come only from timed work, so none are given. The agreement's own clock (one and a half months from the
first payment and all client texts) is a contract matter for Michael.

**Phase 0: Setup (done)**
- [x] Repository, `.gitignore`, `.gitattributes`, `.editorconfig`, README
- [x] Core: Laravel 13, MariaDB scratch + test databases, Inertia 3 + React 19 + TS + Tailwind 4 dashboard shell
- [x] Tooling: Pint, PHPStan level 10, Pest 4 (guarded TestCase), ESLint, `tsc`, RTL check script
- [x] Web: Next 16 + next-intl, Arabic at root and English under `/en`, `lang`/`dir`, canonical + hreflang helper
- [x] Initial commit by Michael (e843f41, 2026-11-17 15:42 Cairo)

**Phase 1: Foundations**
- [x] Decisions from section 8 recorded (2026-11-17)
- [x] Proposals in 2.2 and 3.7 approved by Michael (2026-11-17)
- [x] Migrations for the agreed model (3.7, all 18 tables; rollback and re-run proven on scratch)
- [x] Seeders: ReferenceSeeder (roles, 24 settings, 7 governorates and 25 areas with codes, 35 features, 15
      placeholder texts; add-only, never overwrites a dashboard edit) and SampleSeeder (invented developers and
      compounds; refuses any database not ending in _scratch or _test)
- [ ] Areas list (`core/database/data/areas.php`) reviewed by Michael: the seed is a first draft
- [x] Admin auth (guard `admin`, `admin_users`), roles admin and reviewer with gates, sign-in throttle, switched-off
      accounts signed out, dashboard in Arabic and English; `php artisan admin:create` (password at a hidden prompt)
- [x] Activity log: dashboard-authored models log create, update and delete by themselves (hidden fields never
      logged); sign-in, failed sign-in and sign-out logged; a test per model
- [x] Mail outbox: row first, send in the request, `outbox:send` every minute with back-off, dead after 6 tries;
      `php artisan mail:test {email}`
- [x] `site_texts` with placeholder flag; `settings` typed and validated, in a versioned file cache, calculator
      and transfer-fee values marked provisional (2.2.9 point 8)
- [x] Public API v1 skeleton behind the server key (fails closed), language by `?locale=`; settings, site texts,
      areas, developers, compounds, features, units list and unit by code; the field-whitelist test (exact keys
      plus a sentinel scan of every keyed GET route)

**Phase 2: Visual identity and site shell** (agreement: palette, fonts, page design, UX; 3 free revision rounds)
- [x] Palette and type from the design tokens: public theme `web/src/styles/lokta-theme.css` (rem type, mobile
      tokens, `text-hero` 86px override), dashboard theme `core/resources/css/app.css` + `lokta-tokens.css` (shadcn
      variable names, Lokta values, radius pinned to 2px, dark only); `scripts/check-tokens.mjs` keeps both in step
- [x] Fonts self-hosted (Alexandria Arabic/Latin, IBM Plex Mono; OFL) in both apps, no Google request
- [x] Header (grouped menu, dropdowns, language link, sign-in), phone menu, footer
- [x] Home from board 06.1; text pages about, how it works, FAQ, buyers, contact, privacy, terms (site texts,
      placeholders flagged); placeholder pages for the screens of later phases
- [x] Staff dashboard shell from the Watchizer copy (section 9): sidebar by role, header, language switch, tables,
      forms, dialogs, error page, activity log screen (admin), translation coverage test
- [x] Areas in three levels; public fields per page (2.5); privacy test with the seller's name

**Phase 3: Accounts**
- [x] Register (Egyptian mobile, consent, honeypot), e-mail confirmation (signed link, 24 h), sign-in, sign-out,
      forgot and reset (60 min, signs out everywhere), resend; e-mail only, through the outbox (RUN D10, D11, D17, D18)
- [x] Return-to-action: `next` and `intent` (favorite, budget, sell) carried through sign-in and registration
- [x] Favorites (public units only; departed units marked) and the heart button (RUN D19)
- [x] Buyer budget form (capacity, types, areas and districts, compounds, delivery) and the team e-mail (RUN D12,
      D14, D15); My account with details, confirmation status and profile edit (RUN D13)
- [x] Tests: 24 account tests; the private-fields scan now covers the account routes; end-to-end run in a browser

**Phase 4: Seller** (started 2026-11-18)
- [x] Migration from 2.2.13 and 2.2.12: transfer fee per unit, contract and delivery months, overdue settlement,
      photo hiding; team mailbox setting; upload limit settings (2.2.14) (Michael 2026-11-18)
- [x] 6-step wizard, server side (core API): drafts, autosave, cross-field checks, declarations, submit (2026-11-18)
- [x] 6-step wizard, web pages: /sell with the no-over modal, /sell/{id}/1..6 with autosave, the live exit report and
      the browser-side shrink and HEIC conversion (heic-to 1.6.6, LGPL-3.0, Michael 2026-11-18), /sell/{id}/done
      (board 07.1 frame built 2026-11-24 after Michael's OK: own header, step rail with the 0% box, phone dock)
- [x] Uploads (documents, photos) with limits and private storage for documents; security as 2.2.15 (2026-11-18)
- [x] Duplicate contract block (step 1 and submit, logged, rate limited) (2026-11-18)
- [x] Exit report PDF (AR + EN): calculator engine (4.2) in core, mPDF with Alexandria, generated at submit,
      attached to the seller's e-mail, owner download; "verified" version on publish comes with phase 7
- [x] Unit status in "My account" (/account/units and the unit page); seller e-mails (received, withdrawn; the review
      outcomes come with phase 7); editing after publish (tiers 2.2.7) and withdrawal (request during a deal);
      audit 2026-11-22 M5 and M6 fixed 2026-11-23 (pending values checked together, a passed due date no longer blocks)
- [x] ID retention job (2.2.8): `ids:purge`, daily 04:00 Cairo, with --dry-run

**Phase 5: Listings** (2026-11-22, decisions in 2.6)
- [x] Opportunities page: filters, sort, numbered pages plus show more, server-rendered cards (board 06.2; the
      filter bar, featured card and phone filter built 2026-11-24 after Michael's OK)
- [x] Unit page: specs, payment plan with the computed schedule, money panel, verified badge, request form with the
      fee consent, structured data, old slugs redirect (board 06.3: marks, price type and phone bar added 2026-11-23;
      the gallery with its viewer built 2026-11-24 after Michael's OK)
- [x] Compound pages and index; developers page with partnership form; contact form; My requests; home picks
- [x] Privacy: card keys pinned; the sentinel scan runs over the API and, in the browser run, over the built pages
      and their structured data (2.5)

**Phase 6: Tools**
- [x] Calculator (both tabs) on settings and developer policies (2026-11-25; D60-D67)
- [x] Market values researched, sourced and loaded as settings (research 2026-11-24, register
      `docs/research/market-values-2026-11.md`; client's answers loaded as confirmed 2026-11-25, D61)
- [x] Reports and indicators page + dashboard editor (2026-11-25; indicators wait for the client, PLAN 6 row 14)
- [ ] Open for the client: the transfer-conditions note (V5) stays out; the legal notes (75% rule, full refund on a
      court-ordered cancellation) are unconfirmed and no text relies on them; the 50% line and the discount rate are
      not confirmed; calculator and reports texts are placeholders (PLAN 6 rows 10, 13); no developer publishes its
      own terms yet (J3)
- [x] Decisions K1-K7 (Michael 2026-11-25 and 26, section 2) built 2026-11-26 (D68-D73): the budget form's
      governorates in one column, the 25% line, the deposit wording, the transfer-conditions line, no developer
      named or offered in the public calculator, every site text written (legal ones awaiting legal review), the
      About page from the client's own text (marked `client`)
- [ ] Open: the discount rate; contact and company facts (PLAN 6 rows 15, 16); legal review of the texts marked
      for it (the exit report band stays until then, D69)

**Phase 7: Dashboard operations** (plan approved 2026-11-27, section 2.7, G1-G20)
- [x] 7.1 Staff and safety: staff list, invite and set-password link, own password change, sign-out everywhere,
      the last-admin guard; route-permission and log-coverage tests; shared review components (G13, G14;
      2026-11-27, D74-D78). Closes the staff-password open item (Michael 2026-11-24, decision B)
- [x] 7.2 Units review and document review; outcomes: request changes, reject, publish, publish as verified;
      verified on and off; photo hiding; withdrawal requests; duplicates (G1-G3, G19; 2026-11-28, D79-D89; the
      duplicate override built after Michael's answer to Q23, D113-D115)
- [x] 7.3 Pending changes after publish, "check after edit", re-uploaded documents (G15, G17; 2026-11-28, D90-D93;
      the admin's edit of locked fields is not built, Michael's answer to Q25)
- [x] 7.4 Sellers and buyers (suspend), budgets, matching, unit request inbox (G4, G9, G10; 2026-11-28, D94-D98)
- [x] 7.5 Deals and stages, commissions, e-mails to both parties per stage (G7, G8, G11, G12, G18; 2026-11-28, D99-D105)
- [x] 7.6 Contact and partnership inboxes, areas, compounds, developers, site texts; CSV exports (G5, G6, G16;
      2026-11-28, D106-D111)
- [x] 7.7 Privacy scan over buyer e-mails (2.5), security review of the phase 7 routes, docs (2026-11-28, D112;
      a draft's files answer "not found" to staff, Michael's answer to Q26, D117)
- [x] Morning review 2026-11-28: D79-D112 accepted; Q23, Q24 and Q26 built (D113-D117), Q25 not built

**Phase 8: English, SEO, quality** (plan approved 2026-11-28, section 2.8, H1-H15; built 2026-11-28, D118-D153)
- [x] 8.1 Baseline and tools: own crawler, page weight, load time on simulated 4G, Lighthouse (2026-11-28, D118-D119)
- [x] 8.2 English review of the site, dashboard, e-mails and exit report (2026-11-28, D120-D124,
      `docs/ENGLISH_REVIEW_2026-11-28.md`)
- [x] 8.3 Page weight: the browser gets only the texts each section's client components use (2026-11-28, D125-D126)
- [x] 8.4 SEO: indexing switch, robots, sitemaps, metadata, structured data, Open Graph (2026-11-28, D127-D137)
- [x] 8.5 Images and fonts: card copies of photos with srcset, font preloads (2026-11-28, D138-D140)
- [x] 8.6 Accessibility pass of the site and the dashboard, WCAG 2.2 AA (2026-11-28, D141-D145)
- [x] 8.7 Content Security Policy on the site, the dashboard and the API, enforced (2026-11-28, D146-D150)
- [x] Every page and e-mail complete in English (8.2)
- [x] Sitemaps, robots, structured data, titles, canonical/hreflang checks (crawler, PASS/FAIL) (8.4, 8.8)
- [x] Page weight, images, accessibility pass (8.3, 8.5, 8.6); Content Security Policy (8.7); closing pass (8.8, D151-D153)

**Phase 9: Delivery** (not started; everything before it is built and pushed up to `d3995a4`, 2026-12-05; start from
`docs/HANDOFF_2026-12-05.md`)
- [ ] Re-measure 4G TBT on the real host against H14 (it was over the 200 ms target under shared load locally, D151;
      Michael 2026-11-29, S1; again 181 to 297 ms with the fixed script on 2026-11-30, framework start-up on every
      page, Q36: Michael 2026-11-30, keep it for the host)
- [ ] Re-check the English FAQ with Lighthouse desktop on the real host (it could not load it locally, 8.8; Michael
      2026-11-29, S4)
- [x] Security fix batch before launch (test of 2026-11-29, report
      `D:\coding\lokta-pause-2026-11-29-security\SECURITY_TEST_2026-11-29.md`): M1 Inertia DevTools switched off in
      config (not by environment), with a launch check that `/_inertia/devtools/entries` answers 404; L1 the
      registration limit counted on every attempt; L2 the Symfony updates; L3 the content policy on page paths with a
      dot; L4 core's sandbox policy kept on private files through the site; the blank dashboard 404 page (D172, Q30).
      Done 2026-11-30 (D212 to D215), each with its test, rechecked against the local servers (13 checks, 0 unexpected)
- [ ] Launch settings per DEPLOY_NOTES: migrations, then `db:seed --class=ReferenceSeeder` (add-only);
      `photos:measure-light` and `photos:card-copies` (dry runs first); `SITE_INDEXABLE=true` at launch only; the
      host adds no Content-Security-Policy header of its own
- [ ] The live site starts empty (D225): no sample data and no scratch test photos in production. The test photos
      stay on scratch until the client's review is done (Michael 2026-12-05)
- [ ] Open questions before launch: Q27/Q39 the cookie sentence (Eng. Enas), Q22 hosting and mail, Q38 the deal tag
      spelling (A taken, reversible)
- [ ] From the client: real photos, the team e-mail and the staff list, working hours and social profiles, their
      review of the texts marked `ours`, the open calculator items of phase 6
- [ ] Placeholder report from the dashboard: every text still waiting for the client
- [ ] Deploy scripts per handover 3 (numbered steps, STOP, backups, rehearsal on a scratch copy), live checks
- [ ] Host `.htaccess` API allow-list names every `/api/v1` route (handover 2.4), kept in the repository with a test
      that compares it with routes/api.php; `CORE_API_KEY` set in core `.env` and web variables (same value)
- [ ] Hand-over notes for the client team

---

## 8. Questions and decisions

Michael's review of 2026-11-17. "As recommended" means the recommendation in the earlier draft of this table.

| # | Question | Decision |
|---|---|---|
| Q1 | URL scheme (1.1) | A: Arabic at root, English under `/en`, Latin slugs (decided 2026-11-17) |
| Q2 | Site name | Arabic "لقطة", English "Lokta", domain loktaeg.com (decided 2026-11-17) |
| Q3 | Commission base, VAT, transfer fee | Base: total contract price at 1%, as aqarexit. No VAT on the 1% (`vat_bp` setting = 0). The seller pays the developer's transfer fee (`transfer_fee_payer` = seller; rate or amount a setting, a developer policy can override); shown to the seller as the developer's fee, never in the buyer's figures (all decided 2026-11-17, the last two from the client). What aqarexit shows: section 8.1 |
| Q4 | aqarexit's portal screens | Michael walked the seller form to the review screen (nothing submitted); his findings are in 2.2 (decided 2026-11-17) |
| Q5 | Dashboard language and roles | Arabic and English; roles admin + reviewer (decided 2026-11-17) |
| Q6 | Data model 3.1–3.4 | A in 3.1, 3.2, 3.3; in 3.4 A blocks and B (file sha256) only warns the admin (decided 2026-11-17) |
| Q7 | The 6 seller steps | Michael's spec, 2.2.2 (decided 2026-11-17) |
| Q8 | Exit report versions | At submit from the declared figures, and a "verified" version after review; both kept (decided 2026-11-17) |
| Q9 | Seller documents | Contract, installment schedule and national ID (front and back) required; receipts optional with a "required" setting; developer statement optional (decided 2026-11-17 by the seller spec). What aqarexit asks: section 8.1 |
| Q10 | Publish before or after documents | Documents required before a unit is published (aqarexit publishes first) (decided 2026-11-17). The seller spec makes receipts optional by default: see 2.2.11 |
| Q11 | Mobile at registration | Required, Egyptian format, not verified; all verification and notifications by e-mail only (decided 2026-11-17) |
| Q12 | Public "for buyers" page | Yes, `/buyers`, like aqarexit's (decided 2026-11-17); outside the agreement's page list, see 2.2.11 |
| Q13 | Verified e-mail before submitting | As recommended: drafts allowed, submit needs a verified e-mail (decided 2026-11-17) |
| Q14 | Compound page indexing | As recommended: indexed from 1 published unit, noindex at 0 (decided 2026-11-17) |
| Q15 | Unit requests per buyer | As recommended: 5 open requests (decided 2026-11-17) |
| Q16 | Deal stages, when "reserved" | As recommended: stages in 2.4; reserved when the seller accepts (decided 2026-11-17) |
| Q17 | PDF engine | As recommended: mPDF (decided 2026-11-17) |
| Q18 | Spam protection | Honeypot + rate limits; Cloudflare Turnstile (free) only if spam appears (decided 2026-11-17) |
| Q19 | Document storage | As recommended: private disk outside `public/`, signed admin-only routes (decided 2026-11-17) |
| Q20 | Seller accepts less | Yes, like aqarexit: yes/no + the lowest amount accepted; those units first in the default sort; shown on the unit page (decided 2026-11-17) |
| Q21 | Market price today | Seller's estimate, required; the admin can edit it (logged); shown on cards and unit pages. The "لقطة" deal tag is set by the admin (decided 2026-11-17) |
| Q22 | Hosting and mail | Michael's call; no action now |
| Calc | Calculator | As proposed in 4.2; the present-value line is a setting, OFF by default (decided 2026-11-17) |
| Badge | What "verified" means | The team's optional judgement, set at publish or later, logged, never showing who or when (decided 2026-11-17, 2.2.6) |

Still open: none of the above. All proposals in 2.2 and 3.7 were approved on 2026-11-17 (sub-types, features, finishing,
editing after publish, ID retention, unit code details, 2.2.9).

### 8.1 What aqarexit says on VAT, the transfer fee and seller documents

Source: their message catalogue (1,476 keys, AR + EN, read 2026-11-17) in `research-raw/messages_flat.tsv`, and their
public JavaScript in `research-raw/js/`.

**VAT.** No key in either language mentions VAT, tax or ضريبة. Their fee texts say "1.25% of the contract value …
no hidden charges" (`faq.items.4.a`, `howItWorks.fees.description`, `legal.termsSections.2.p`,
`portalBuyer.detail.feeConsent`), and the compare table's line is "Total you pay today incl. fee"
(`opportunities.compare.rows.totalNow`) with no VAT line. Their code does carry a rate: a market config in five
public chunks (e.g. `_next_static_chunks_0ba8db14v9yk_.js`) holds
`EG: { fees: { buyerRate: .0125, sellerRate: 0, consentVersion: "buyer-1.25-v1-2026-08-02" }, vatRate: .14 }` (also
SA .15, AE .05). No public code reads `vatRate`. So: a 14% rate is configured but neither shown nor added anywhere
public; whether their invoices add it is not visible (the portal is closed to crawlers).

**Developer transfer fee.** No key mentions it or who pays it. The nearest texts: outcomes "depend on your contract,
developer approval, and the market" (`howItWorks.fees.noGuarantee`); "we prepare your complete assignment file …
from the balance statement to the signing appointment" (`faq.items.6.a`); "no hidden charges" (`faq.items.4.a`).
Their calculator leaves it out (`docs/research/aqarexit-03-calculator.md`).

**Seller documents.** Four types (`portal.seller.docs.types.*`): عقد الوحدة / unit contract, إيصالات السداد /
payment receipts, آخر كشف حساب من المطور / latest developer statement, بطاقة الرقم القومي / national ID. No
installment schedule type. Only contract and receipts are ever called required, and only "before completing the
sale, not before listing" (`portal.seller.docsOptional`, `portal.seller.actions.documents`,
`notifications.kind.case.documents_pending.body`). Each file is reviewed: received → reviewed ✓ or needs a clearer
copy (`portal.seller.docs.status.*`, `notifications.kind.doc.needs_replacement.title`). Their public pages say the
opposite: "we never publish a unit before reviewing its contract, payment receipts, balance, and assignment terms"
(`opportunities.emptyBody`, also `opportunities.subtitle`, `faq.items.3.a`).

**Description length.** Not in their public material: the only minimum in the catalogue is 10 characters on the
contact form (`contact.errors.messageShort`). The portal code that validates the description is behind `/app`.

### 8.2 Reviewed by Michael (unattended run 2026-11-28; answers the same morning)

Each item was first decided by a safe, reversible choice so the run could go on. Michael's answers (2026-11-28):

| # | Answer |
|---|---|
| Q23 | Build the override, admin only: a written reason, logged with who and when; the seller is never told which unit matched; a test that a reviewer is refused (built: D113-D115) |
| Q24 | Admin only, since approving cancels a deal and its commission (built: D116) |
| Q25 | Agreed, not built: the seller withdraws and lists again |
| Q26 | "Not found" for a draft's files, for every staff role; the phase 4 rule (2.2.15) and its test updated (built: D117) |

The table as it stood for the review:

| # | Question | Options (recommended first) | Taken tonight, and why |
|---|---|---|---|
| Q23 | Duplicate override (2.4: "can override with a reason") | A. Keep the duplicates screen read only: a wrong block is solved by correcting the earlier unit's numbers or asking the seller (no code). B. An override on the blocked draft lets that seller submit; the two units then share a contract, so their keys are stored with a suffix (one migration, one screen, a test). C. Override only the file warnings, which never block anyway (no value) | **A, built read only.** An override switches off the one guard against the same contract listed twice, and no real case has come up yet. Needs Michael's review: B can be added later without touching what exists |
| Q24 | Who decides a seller's withdrawal request during an open deal | A. Both roles (the reviewer works deals, 2.4). B. Admin only (one route moves under `can:verify-units` or a new gate) | **A, built.** Deals are the reviewer's work in PLAN 2.4, and the seller's request should not wait for an admin. Needs Michael's review: B is a one-line change |
| Q25 | 2.2.7: the admin may change a published unit's locked fields (developer, compound, area, type, contract and unit numbers, contract date, total price) | A. Not built: the seller withdraws and lists again, as 2.2.7 also allows (no code). B. An admin-only form for the type, contract date and total price, with a reason; developer, compound, area and the numbers stay locked because they make the duplicate keys and the unit code (one form, a test). C. All locked fields, with the keys and the slug worked out again (the code never changes, 2.2.8) | **A, nothing built.** The 7.3 checklist does not name it; the total price changes the 1% fee buyers have consented to (D24), which is a money rule. Needs Michael's review |
| Q26 | Staff opening a draft's files by direct link. Since phase 4 (2.2.15, UploadSecurityTest) active staff may open any unit's document or photo; part 7.2 keeps drafts out of the dashboard (D87), so a draft's files are reachable only by a link copied from somewhere else. National ID copies of a draft are already admin only (G2) | A. Answer 404 for a draft's files to staff (two lines and one test changed). B. Keep as it is | **B, nothing changed.** It is an approved rule with its own test, and only staff can reach it. Recommended: A, for the same reason as D87. Needs Michael's review |

### 8.3 Where every decision is recorded (index, 2026-11-29)

| Series | What | Where |
|---|---|---|
| Q1-Q22 | Michael's first review | this section's table (Q22, hosting and mail, is still his call) |
| Q23-Q26 | Michael's answers of 2026-11-28 | 8.2 |
| Q27-Q30 | Open for Michael | 2.9 (Q27, Q28), 2.10 (Q29, Q30) |
| Q31 onwards, D173 onwards | The public-site redesign (run of 2026-11-30) | 2.11 |
| D1-D20 | Decisions of the first run, accepted by Michael | `docs/RUN_2026-11-17.md` (PLAN cites them as "RUN Dx") |
| D21-D172 | Our choices, phase by phase | 2.2 to 2.10, each next to its subject (phase 9 checklist lines name the D items they close) |
| G1-G20 | Dashboard operations, approved by Michael | 2.7 |
| H1-H15 | English, SEO and quality, approved by Michael | 2.8 |
| J1-J12, K1-K7 | Phase 6 plan (J) and Michael's answers on texts and areas (K) | 2.6 (phase 6 part) |
| S1-S4 | Michael's decisions on the phase 8 open items | 2.9 |
| U1-U21 | Design and user-experience principles with sources | `docs/design/UX_RESEARCH_2026-11-29.md` |

Each run's narrative is in `docs/PROGRESS_<date>.md`; the latest hand-off is `docs/HANDOFF_2026-12-05.md` (it replaces `docs/HANDOFF_2026-11-30.md`, which replaced `docs/HANDOFF_2026-11-29.md`).

---

## 9. Files copied from the Watchizer dashboard

Rules (Michael, 2026-11-17): Watchizer (`D:\coding\watchizer website\new watchizer`) is read-only; files are copied,
never linked; only UI and generic parts; nothing of Watchizer may remain after copying (a search for its names,
routes, env names, colors and logos must return zero hits, with any kept term listed here). Every copied file is
listed below with its source, its path here and what changed.

| Source (Watchizer `core/`) | Path here (`core/`) | Changes |
|---|---|---|
| `resources/js/layouts/ManageLayout.tsx` | `resources/js/Layouts/DashboardLayout.tsx` | rewritten on the same structure: site name from shared props, no developer-credit footer, no theme toggle, rail state key renamed |
| `resources/js/components/manage/Sidebar.tsx` | `resources/js/Components/shell/Sidebar.tsx` | rewritten on the same structure: Lokta wordmark instead of the logo, our icon registry, active item = surface-2 with a 2px text-1 rule, "later" items for screens of later phases |
| `resources/js/components/manage/Header.tsx` | `resources/js/Components/shell/Header.tsx` | rewritten on the same structure: language switch posts to /dashboard/locale, user menu with role badge and sign-out only (no profile, no theme toggle) |
| `resources/js/components/manage/ConfirmAction.tsx` | `resources/js/Components/shell/ConfirmAction.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/table/DataTable.tsx` | `resources/js/Components/table/DataTable.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; state resets moved from effects to render; new setFilters (several filters in one visit); export link computed per render |
| `resources/js/components/table/QuickSearch.tsx` | `resources/js/Components/table/QuickSearch.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/table/DateRangeFilter.tsx` | `resources/js/Components/table/DateRangeFilter.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/table/ExportLink.tsx` | `resources/js/Components/table/ExportLink.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; reads our shared abilities |
| `resources/js/components/form/Field.tsx` | `resources/js/Components/form/Field.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/form/TextField.tsx` | `resources/js/Components/form/TextField.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/form/PasswordField.tsx` | `resources/js/Components/form/PasswordField.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; physical right/pr classes made logical (end/pe) |
| `resources/js/components/form/SwitchField.tsx` | `resources/js/Components/form/SwitchField.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; unused variable removed |
| `resources/js/components/form/Combobox.tsx` | `resources/js/Components/form/Combobox.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; list id from useId; highlighted option reset in handlers, not in an effect |
| `resources/js/components/form/ErrorSummary.tsx` | `resources/js/Components/form/ErrorSummary.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/form/FormActions.tsx` | `resources/js/Components/form/FormActions.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/form/FormTabs.tsx` | `resources/js/Components/form/FormTabs.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; the product-specific save note removed |
| `resources/js/components/form/TranslatedField.tsx` | `resources/js/Components/form/TranslatedField.tsx` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/form/useDirtyGuard.ts` | `resources/js/Components/form/useDirtyGuard.ts` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme |
| `resources/js/components/ui/{alert,badge,bidi,button,card,checkbox,dialog,dropdown-menu,input,label,popover,skeleton,switch,table}.tsx (14 files)` | `resources/js/Components/ui/ (same names)` | all comments removed; imports moved to `@/Components`; Tailwind 4 names; dark-only (every `dark:` variant dropped); Watchizer's blue `brand` accent replaced by Lokta values (checked = text-1, selected = surface-2); radius from the pinned 2px theme; Alert and Badge tones mapped to Lokta success / warning / error tints, Badge gains a verified variant; Switch square (toggles have no radius) |
| `resources/js/lib/utils.ts` | `resources/js/lib/utils.ts` | comments removed; unchanged code (cn helper) |
| `resources/js/pages/Auth/Login.tsx` | `resources/js/Pages/Auth/Login.tsx` | rewritten on the same split layout: Lokta wordmark panel, our login route and strings, language link |
| `resources/js/pages/Manage/Error.tsx` | `resources/js/Pages/Error.tsx` | rewritten: one Error page for 403/404/419/500/503 in both languages, rendered by bootstrap/app.php for dashboard routes |
| `resources/js/pages/Manage/NotFound/Index.tsx` | (none) | copied, then removed: the Error page covers 404 |
| `resources/js/pages/Manage/Activity/Index.tsx` | `resources/js/Pages/Activity/Index.tsx` | rewritten over our activity_log (actor kind, action, subject, field changes, reason, date range); only the screen's layout pattern kept |
| `app/Support/Table/TableQuery.php` | `app/Support/Table/TableQuery.php` | docblock prose removed (type tags kept); Watchizer's role class replaced by our gate `export-data`; its text helper by AppSupportDashboardText; every export logged (G6, part 7.6) |
| `app/Support/Table/TableExport.php` | `app/Support/Table/TableExport.php` | docblock prose removed; text helper replaced; Watchizer's Coerce helper replaced by a local text() function; file name in Cairo time (part 7.6) |

Not copied: everything about products, orders, stock, storefronts, campaigns, the theme toggle, the developer-credit footer, the logo, the markdown and image fields, `lib/labels`, `lib/title`, Watchizer's translations, navigation class, roles and tests.

**Cleanup search (2026-11-17, every tracked and new file except `docs/research`, `docs/design` and the handover):** terms watchizer, brand fashion, product(s), storefront, store(s), shop(s), watch(es), sku, wa_code, order(s), cart, stock, inventory, `/manage`, `VITE_APP_NAME`, `#465fff`, `232 100%`, `#18181b`, zinc, tailadmin. **Zero hits in code.** Kept on purpose (false positives): this register, `docs/RUN_2026-11-17.md` and `docs/PROGRESS_2026-11-17.md` (they name Watchizer as the source); PLAN 0 (the handover's multi-shop pattern we did not take) and PLAN 5.2 ("a bare Product" schema type); the English words "order" ("in order", "default order"); Laravel's cache `store`, `AuthController::store()` and the `no-store` header; our sub-type `shop` (a unit type) and the home text "shops"; Vite's `watch` option.
