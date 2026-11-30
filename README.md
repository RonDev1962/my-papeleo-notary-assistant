# My Papeleo Notary Assistant

A static, browser-based quote and appointment assistant for Papeleo Notary & Services. This prepared service release uses **settings schema 4**, based on commit `b5b573d1e06ffc4a21f43664cba581df100d2d77`. Business prices implement the owner's reviewed choices; they are distinct from Texas statutory notarial limits.

## Public site and setup

Public URL: [rondev1962.github.io/my-papeleo-notary-assistant](https://rondev1962.github.io/my-papeleo-notary-assistant/).

GitHub Pages publishes `main` at `/(root)`. The business website at [papeleotx.com](http://www.papeleotx.com) is separate. Publication and live verification of this release are recorded in the release handoff; preview acceptance alone does not establish deployment.

Use Node.js 18 or later. No dependencies need to be installed:

```sh
npm run build
npm test
```

The page loads `app.bundle.js`. The build combines `fee-policy.js`, `defaults.js`, `engine.js` and `app.js`, and updates the HTML cache revision for the bundle and stylesheet. Rebuild after changing a source module or stylesheet; serve the folder with a static HTTP server for browser checks.

Settings save in the current browser only when **Save settings** is selected. Quote inputs clear on reload. There is no AI API, client-document upload, payment collection, synchronized customer database or notary journal. Copying text does not send it to anyone.

## Seven services

| Service | Scope and default pricing |
| --- | --- |
| Mobile Notary | In-person paper notarization; actual certificate/act fees plus applicable separately reviewed travel and supplied-witness services. |
| Remote Online Notary (RON) | Actual certificate/act fees plus the online fee per supported notarization. After-hours service is RON only, with no hourly or after-hours surcharge. |
| Estate Document Notarization | Actual supported acts on client/attorney-prepared documents; mobile, RON or IPEN when the document category permits. No invented estate-package price. |
| In-Person Electronic Notarization (IPEN) | Physical presence; ordinary act fees and applicable travel, with no RON supplement. |
| I-9 Authorized Representative | **$60 per employer-authorized assignment**, office/drop-off or mobile. Not a notarization; no notarial seal, act fee or RON fee. |
| Apostille Facilitation | **$175 initial deposit** toward a transaction-based final invoice, office/drop-off or mobile. Not a full price or per-document government charge. |
| Document Services | **$1.50 per single-sided B&W printed page**; **$5 per scanning assignment**, including a flash drive supplied by **Papeleo Solutions LLC**. Office/drop-off or mobile. |

Printing/scanning may accompany other services. Standalone Document Services needs at least one page or assignment. Commercial printing is distinct from copies of official notary records. Loan-signing pricing is not included; those assignments are coordinated separately through signing services. Custom services require separately reviewed scope and pricing.

### Supported notarial units

Each row means one certificate or act, not an assumed fee for each document. Identify the act from the supplied certificate wording; the app does not choose legal certificates for a client.

| Unit | Default / enforced ceiling |
| --- | --- |
| Acknowledgment, first signature | $10 |
| Additional signature in the same acknowledgment | $1 |
| One-person oath/jurat, including certificate and seal | $10 |
| Additional online fee per supported notarization | $25 |

Lower rates, including zero, are valid. Texas SOS examples are **$35** for one online acknowledgment, **$36** for two signatures in the same acknowledgment, and **$70** for separate single-signature certificates. A lower session price can be a voluntary discount; the law does not require charging the maximum. Hourly, platform, technology and extra session surcharges are not calculated.

Planned acts are estimates. A not-completed act earns no notarial or RON fee. Unsupported acts, multi-person jurats, depositions, protests and copy/copy-certification questions require separate review. The acknowledgment additional-signature rule is not a jurat formula.

Estate calculations use actual acts without a package price. The app restricts wills, codicils and testamentary-trust selections to mobile paper appointments as a conservative document/mode guardrail. Self-proving affidavits and unclear or mixed scope require specific review; acts and witnesses are not inferred. No document drafting or legal advice is provided.

## Travel and business policies

| Setting | Current default and behavior |
| --- | --- |
| Inside White Settlement city limits | **No base travel, extra-mileage charge or travel deposit** for applicable physical services. |
| Outside White Settlement | $30 separately agreed round-trip travel; **10-mile included radius**, **40-mile maximum**. |
| Extra mileage | Beyond 10 miles, an explicit agreed amount is required, including $0 if waived. Optional $0.76 helper rate per manually entered extra mile; no outbound/return inference. |
| Travel deposit | $30 toward included travel, never added twice. None in White Settlement, office or RON mode. |
| Supplied document witness | $45 per separately supplied witness after scope, fee-basis and advance-agreement review. Client-supplied witnesses are not billed. |
| Cancellation / late arrival / no-show | $20 / $20 / $25 conditional policies; **never automatically added, repeated or stacked**. |

White Settlement means actual city limits, not ZIP code, mailing-city wording or distance alone. The waiver does not waive notarial/service fees or the apostille deposit. Stale mileage/travel inputs cannot defeat it. Beyond 40 miles requires manual availability/pricing review. Relevant changes clear stale approvals.

These are owner-selected business rates, not Texas-set notarial fees. Agreement or a checkbox does not authorize exceeding a statutory cap or establish that every additional charge is lawful. Establish the distinct service and fee basis. Legacy cancellation-window and late-minute settings are informational; they create no automatic trigger or recurring charge. The $0.76 mileage helper is an owner-selected business rate, not a mandated customer rate. Rates do not update automatically.

## Apostille costs, deposits and balance

The final price depends on needed transaction events. Enter the agreed facilitation service amount, **if any**, actual government fees and postage, and required shipping, copying, translation or other documented expenses. Use printing/scanning quantities for those services. Enter each amount once; no full service price, government fee or markup is invented. Blank means unknown; explicit $0 means no charge.

The facilitator/notary pays applicable government, transaction and postage expenses upfront; the client reimburses them on the final invoice. Until all needed events and amounts are complete and reviewed, the output is an **initial deposit request**, with no final total or remaining service balance. The standard request is $175 less the actual apostille deposit received.

After cost and tax review, the actual apostille deposit received is credited **once**. The remaining balance is payable **on completion before delivery** of the apostilled document. Example: $200 agreed service + $15 government fees + $10 postage + $60 translation = $285; a recorded $175 deposit leaves $110 after completed tax review. Overpayment requires reconciliation. A total below the standard deposit limits further requests to the unpaid amount.

A separately requested travel deposit is distinct. Any travel payment actually received must be reconciled separately; this app is not a payment ledger and must not cause double credit.

## Tax, copying and records

Actual notarial and online-notarial fee lines are excluded from sales tax. For applicable non-notarial charges, enter a reviewed dollar amount or document an exemption. The app does not infer a local rate or determine taxability of every combined service or reimbursement.

Printing, scanning or apostille charges without completed tax review produce a clearly labeled **pre-tax estimate**, not a final tax-inclusive amount due. An apostille pre-tax estimate shows the received deposit but leaves the final balance unset. Relevant quantity, cost and charge-approval changes invalidate prior tax review.

Copy and Print / save PDF reject invalid or incomplete scope. Clearly labeled pre-tax estimates and initial deposit requests may be shared. Estimates do not replace signed itemized bills, receipts, fee books, final invoices or the notary journal. Follow SOS fee-posting, recordkeeping and itemized-bill/receipt guidance outside this tool.

## Migration to schema 4

Schemas 1/2/3 migrate **in memory**, retaining the existing browser storage key; nothing is written until Save settings. Valid lower/zero statutory rates, brand details, custom service names, templates and genuinely custom business settings remain for review. Invalid/above-cap legacy statutory rates become $0 with a notice. Retired hourly/platform/minimum-billing fields are removed.

Recognized old stock radii change from 15/35 to 10/40 miles, and recognized stock appointment-policy amounts change to $20/$20/$25. New prices and missing built-ins are added; stable built-in IDs and calculation types are reconciled; duplicate IDs are removed. Known obsolete default policy text is replaced. Custom wording remains with review notices and the White Settlement waiver. A custom value identical to an old default cannot be distinguished from that default: review all migrated settings before saving.

Invalid current settings fall back to defaults with a visible warning. The engine enforces supported caps independently of HTML. Review preserved custom policies/templates before reuse; future legal/rate changes require a deliberate update.

## Official sources and verification

- [Texas Government Code §§406.024 and 406.111](https://tcss.legis.texas.gov/Docs/GV/htm/GV.406.htm): supported notarial fee limits.
- [Texas SOS online examples](https://www.sos.state.tx.us/statdoc/online-np-educational.shtml), [online-notary transcript](https://www.sos.state.tx.us/statdoc/transcripts/ONV1WhatisanOnline%20Notary-CC.pdf), [general educational guidance](https://www.sos.state.tx.us/statdoc/edinfo.shtml) and [FAQs](https://www.sos.state.tx.us/statdoc/faqs2300.shtml).
- [Texas SOS apostille requests](https://www.sos.state.tx.us/statdoc/request.shtml).
- [Texas Comptroller taxable services](https://comptroller.texas.gov/taxes/publications/96-259.php) and [data processing](https://comptroller.texas.gov/taxes/publications/94-127.php).
- [USCIS Form I-9 Section 2 instructions](https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation).

Supported statutory limits are requirements. Owner-set business prices and conservative product guardrails are separately identified; they are not legal approval of every ancillary charge, contract term, tax treatment or document/mode combination.

The suite passes **115 tests: 86 engine/settings and 29 shipped-bundle UI checks**. UI tests use simulated browser surfaces. See [RELEASE-QA.md](RELEASE-QA.md) for actual desktop Chrome results and unverified areas. Preview QA does not establish live deployment or compliance of a particular transaction.
