# My Papeleo Notary Assistant

A static, browser-based quote and appointment assistant for Papeleo Notary & Services. This release uses **settings schema 5**. Preparation date: **November 29, 2026 (America/Chicago)**. Business prices implement the owner's reviewed choices; they are distinct from Texas statutory notarial limits. All **177 automated tests pass**, and the selected browser flows and final targeted gate passed as recorded in [RELEASE-QA.md](RELEASE-QA.md). Production verification is tracked through the matching GitHub Pages workflow and release handoff.

## Public site and setup

Public URL: [rondev1962.github.io/my-papeleo-notary-assistant](https://rondev1962.github.io/my-papeleo-notary-assistant/).

GitHub Pages publishes `main` at `/(root)`. The business website at [papeleotx.com](http://www.papeleotx.com) is separate. Use the matching Pages workflow and release handoff to verify publication and live checks; preview acceptance alone does not establish deployment.

Use Node.js 18 or later. No dependencies need to be installed:

```sh
npm run build
npm test
```

The page loads `app.bundle.js`. The build combines the fee policy, defaults, quote-language definitions, calculation engine and application UI, then updates the HTML cache revision for the bundle and stylesheet. Rebuild after changing a source module or stylesheet; serve the folder with a static HTTP server for browser checks.

Settings save in the current browser only when **Save settings** is selected. Quote inputs clear on reload. There is no AI API, client-document upload, payment collection, synchronized customer database or notary journal. Copying text does not send it to anyone.

This is an operator tool for preparing and reviewing estimates. The existing public URL and access arrangement remain unchanged; browser-local settings are not private server-side accounts. Do not enter client identifiers or confidential document contents.

## Seven services

| Service | Scope and default pricing |
| --- | --- |
| Mobile Notary | In-person paper notarization; actual certificate/act fees plus applicable separately reviewed travel and supplied-witness services. |
| Remote Online Notary (RON) | Actual certificate/act fees plus the online fee per supported notarization. After-hours service is RON only, with no hourly or after-hours surcharge. |
| Estate Document Notarization | Actual supported acts on client/attorney-prepared documents, or reviewed inclusive package targets of **$205 individual/customer-printed** and **$295 attorney/legal firm**. Package allocation is explicit; eligible document modes still apply. |
| In-Person Electronic Notarization (IPEN) | Physical presence; ordinary act fees and applicable travel, with no RON supplement. |
| I-9 Authorized Representative | **$60 per employer-authorized assignment**, office/drop-off or mobile. Not a notarization; no notarial seal, act fee or RON fee. |
| Apostille Facilitation | **$175 initial deposit** toward a transaction-based final invoice, office/drop-off or mobile. Not a full price or per-document government charge. |
| Document Services | **$1.50 per single-sided B&W printed page**; **$5 per scanning assignment**, including a flash drive supplied by **Papeleo Solutions LLC**. Office/drop-off or mobile. |

Printing/scanning may accompany other services. Standalone Document Services needs at least one page or assignment. Commercial printing is distinct from copies of official notary records. Loan-signing pricing is not included; those assignments are coordinated separately through signing services. Custom services require separately reviewed scope and pricing.

### Supported notarial units

Each row means one certificate or act, not an assumed fee for each document. Identify the act from the supplied certificate wording; the app does not choose legal certificates for a client. An optional document label and optional Spanish label describe the row without changing its act type or fee. The reviewed Other workflow also requires a descriptive title.

| Unit | Default / enforced ceiling |
| --- | --- |
| Acknowledgment, first signature | $10 |
| Additional signature in the same acknowledgment | $1 |
| One-person oath/jurat, including certificate and seal | $10 |
| Additional online fee per supported notarization | $25 |

Lower rates, including zero, are valid. Texas SOS examples are **$35** for one online acknowledgment, **$36** for two signatures in the same acknowledgment, and **$70** for separate single-signature certificates. A lower session price can be a voluntary discount; the law does not require charging the maximum. Hourly, platform, technology and extra session surcharges are not calculated.

Planned acts are estimates. A not-completed act earns no notarial or RON fee. Unsupported acts and multi-person jurats still require separate review. The acknowledgment additional-signature rule is not a jurat formula.

### Reviewed Other acts

Other requires a selected authorized statutory basis, explicit unit rate, billing units where relevant, and review of the act and appointment mode. A document title alone does not establish authority. Rates are capped before any discount:

| Selected basis | Maximum and unit |
| --- | --- |
| Office-record copy | $1 per page of records/papers in the notary's office; distinct from commercial printing |
| Deposition testimony | $1 per reviewed 100-word billing unit; partial-unit rounding is not inferred |
| Notice of protest | $1 per notice |
| Bill/note protest, protest in other cases, or protest certificate and seal | $4 per applicable selected item |
| Acknowledgment/proof, one-person oath/jurat, certificate under seal not otherwise provided for, deposition-witness oath, or residual authorized act | $10 per applicable act/first signature; the acknowledgment additional-signature ceiling remains $1 |

Each separate act needs its own row except explicitly supported page/word/notice units. The residual authorized-act basis requires an authority description and cannot create separate fees for steps within one act. RON eligibility needs review. The product blocks automatic RON pricing for page, deposition-testimony and protest bases; unit quantities never multiply online notarizations.

## Estate single acts and inclusive packages

The single-document option uses actual act fees; one document may have multiple certificates. The **$205** individual/customer-printed package and **$295** attorney/legal-firm package are inclusive targets before separate extras, discounts and applicable tax.

For a package, identify the actual capped acts, describe the genuine separately agreed non-notarial work, and enter its agreed amount explicitly. Those components must match the selected target. The app neither fills the remainder as a service fee nor adds the package price again over those components. A mismatch or missing scope/approval blocks sharing. A package label or checkbox does not establish the legality of its component services.

Travel, supplied witnesses and separately requested extras are itemized separately. Customer-provided printing adds no printing charge. Do not charge included work twice. Tax treatment of the distinct estate service needs review; the entire package is not automatically taxable or exempt.

The app restricts wills, codicils and testamentary-trust selections to mobile paper appointments as a conservative document/mode guardrail. Self-proving affidavits and unclear/mixed scope require specific review. No acts or witnesses are inferred, and no document drafting, legal advice or attorney service is implied.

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

## Percentage discounts

Choose no discount, AA employee, AA retiree, or a published code. **No discount or code is invented by default.** The operator supplies or selects a percentage from 0% to 100% and reviews eligibility and offer terms. Saved published-code presets can fill the percentage; they do not replace that review. One discount applies at a time.

The discount covers eligible Papeleo fees, including notarial fees, and is allocated to charge lines before sales tax. Government fees, postage and other pass-through expense reimbursements are excluded. Deposits and taxes are not discountable fee lines. The exact rounded discount is allocated in cents with deterministic remainder handling; statutory gross-rate caps still apply.

A travel deposit request is limited to its discounted travel charge. Apostille deposits remain actual payment credits applied once after charges and reviewed tax. Reimbursement exclusion from discounts does not establish exemption from sales tax.

## Reviewed percentage tax

The percentage preset is **8.25%**, the confirmed White Settlement combined rate. The operator must review the applicable transaction sourcing, rate and classifications. The preset is not a blanket tax on all services. Texas rate entries above **8.25%**, including 10%, are rejected.

| Charge | Taxable base used after its allocated discount |
| --- | --- |
| Actual notarial/RON fee | Excluded from the sales-tax base |
| Commercial printing | Normally 100% of the taxable selling price |
| Qualifying data-processing scanning with supplied USB | Normally 80%; the 20% data-processing exemption applies to qualifying facts |
| Other services and reimbursements | Explicit review; no blanket taxable or exempt assumption |

Review the actual estate service, I-9, witness/travel services, apostille facilitation, translation and reimbursements as applicable. Shipping or reimbursements can follow a taxable service; their names alone do not determine treatment. Reviewed exemptions and separately entered tax amounts remain available. A manual amount cannot exceed 8.25% of all net non-notarial charges, but that ceiling check does not validate the amount's correct legal base.

Example of calculation order: RON $35 + printing $15 + scanning $5 = $55 gross. A reviewed 10% discount gives $49.50 net. The printing/scanning taxable base is $13.50 + 80% of $4.50 = $17.10. At a reviewed 8.25% rate, tax is $1.41 and the estimate is **$50.91**. This illustrates the stated classifications, not a rate determination for every customer.

Incomplete review produces a clearly labeled **pre-tax estimate**, not a final tax-inclusive amount due. An apostille pre-tax estimate can show the received deposit but leaves the final balance unset. Relevant money, scope, classification and approval changes invalidate stale review state. Calculations retain precise taxable-base arithmetic and round tax to cents, with half-cent amounts rounded up.

## English/Spanish client output and records

The language selector changes client quote wording without changing amounts. Optional Spanish document/service descriptions are used where supplied; custom text is otherwise retained. The client preview, copied text and printout use the same complete quote text. Print layout hides the operator controls and calculation panel.

As a consistent product disclosure choice, client output includes both English and Spanish non-attorney notices and the bilingual maximum notarial fee schedule. This does not assert that every private English-language quote legally requires both notices. Review the foreign-language advertising rules in Government Code §406.017 for their applicable context.

Copy and Print / save PDF reject invalid or incomplete scope. Clearly labeled pre-tax estimates and initial deposit requests may be shared. Estimates do not replace signed itemized bills, receipts, fee books, final invoices or the notary journal. Follow SOS posting, recordkeeping and bill/receipt guidance outside this tool.

## Migration to schema 5

Schemas 1/2/3 first receive the prior service migration; schema 4 then upgrades to **5 in memory**. The existing browser key is retained and nothing is written until Save settings. Valid lower/zero statutory rates, branding, custom services, templates and genuine business choices remain for review. Invalid/above-cap legacy statutory rates become $0 with a notice. Retired hourly/platform/minimum-billing fields remain prohibited.

The earlier migration still updates recognized old stock radii from 15/35 to 10/40 miles and stock appointment policies to $20/$20/$25. Version 5 adds the estate targets, tax preset and discount settings without inventing an AA rate or published code. Known prior stock estate/tax wording is updated; custom wording remains for review. A custom value identical to an old default cannot be distinguished from that default: review all migrated settings before saving.

Invalid current settings fall back to defaults with a visible warning. The engine enforces supported caps independently of HTML. Review preserved custom policies/templates before reuse; future legal/rate changes require a deliberate update.

## Official sources and verification

- [Texas Government Code §§406.017, 406.024 and 406.111](https://tcss.legis.texas.gov/Docs/GV/htm/GV.406.htm): advertising context and notarial fee limits.
- [Texas SOS online examples](https://www.sos.state.tx.us/statdoc/online-np-educational.shtml), [online-notary transcript](https://www.sos.state.tx.us/statdoc/transcripts/ONV1WhatisanOnline%20Notary-CC.pdf), [general educational guidance](https://www.sos.state.tx.us/statdoc/edinfo.shtml) and [FAQs](https://www.sos.state.tx.us/statdoc/faqs2300.shtml).
- [Texas SOS apostille requests](https://www.sos.state.tx.us/statdoc/request.shtml).
- [Texas Comptroller taxable services](https://comptroller.texas.gov/taxes/publications/96-259.php) and [data processing](https://comptroller.texas.gov/taxes/publications/94-127.php).
- [White Settlement sales-tax rate](https://www.wstx.us/1386/Sales-Tax), [Comptroller sales-tax guidance](https://comptroller.texas.gov/taxes/sales/) and [collection/rounding guidance](https://comptroller.texas.gov/taxes/sales/faq/collection.php).
- [USCIS Form I-9 Section 2 instructions](https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation).

Supported statutory limits are requirements. Owner-set business prices and conservative product guardrails are separately identified; they are not legal approval of every ancillary charge, contract term, tax treatment or document/mode combination.

The final build has cache revision **`ae5fe450506f`** and passes **177 tests: 134 engine/settings and 43 shipped-bundle UI checks**. Browser checks passed the new manual-act, Spanish-output, estate-package and discount/tax flows, followed by the final unresolved-classification and blank-rate checks on that compiled bundle. Print CSS was reviewed and print-handler gating is tested; PDF appearance/pagination was not visually verified. See [RELEASE-QA.md](RELEASE-QA.md) for the evidence and manual acceptance matrix, and the matching Pages workflow/release handoff for production verification. Simulated UI tests and preview QA do not establish live deployment or compliance of a particular transaction.
