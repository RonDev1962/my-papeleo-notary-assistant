# 2027 pricing release — verification record

Prepared December 21, 2026. The supplied `PPLO_2027PriceSchedule.docx` is the pricing source. Ron requested immediate activation at publication, discretionary discounts, optional pro-bono official acts, and separate revenue categories without automatic customer tax. The public assistant remains at:

https://rondev1962.github.io/my-papeleo-notary-assistant/

This release does not configure, redirect or replace `papeleotx.com`.

## Release behavior

- Version 6 defaults contain all 29 scheduled service choices. Loan signing and estate services have distinct mobile/online prices; online traditional will signing remains unavailable. Other-language translation requires an entered quote.
- Existing Texas statutory fee limits remain enforced before discounts or waivers. Packages include actual itemized notarial acts plus an explicit separate-service allocation that must reconcile to the agreed inclusive price. No unexplained balancing charge is invented.
- Travel is waived inside White Settlement city limits. Otherwise the editable default is $1 per billable mile, with an explicit one-way or round-trip choice and a 40-mile one-way service limit. Mobile loan packages include the first 25 one-way miles; a manual travel dollar amount can be entered or explicitly waived.
- Optional mobile add-ons use the supplied rates: rush $40, holiday $60, scanbacks up to 50 pages $25, scanbacks 51+ pages $40, and oversized packages $25. The scanback options are exclusive. Ordinary scanning cannot duplicate a selected scanback charge, and standard loan printing cannot be billed again.
- American Airlines employee, American Airlines retiree, AARP, Senior 65+ and hardship discounts are discretionary. The operator can enter a dollar amount or percentage and must approve the discount. Published codes remain available. Pass-through expenses and deposits are excluded from the discount base.
- Pro bono waives official notarial/online charges without shifting those amounts to ancillary charges. Remaining service fees stay itemized. The app does not calculate a charitable deduction.
- Reporting totals separate net official notarial fees, travel/other services and pass-through reimbursements. Discounts allocate in whole cents and totals reconcile. Official fees may be exempt from self-employment tax but remain reportable income. Reimbursements are separated for accountant review, not automatically declared tax-exempt.
- The assistant adds no customer tax, including when old tax inputs are present. Quotes and the reporting breakdown remain estimates rather than receipts, income records or a notary journal.
- Apostille expenses remain unknown until entered and reviewed. A deposit request does not fabricate a final total. Actual deposits credit once; overpayments produce a refund amount, not negative revenue.
- Browser settings migrate to the new schedule while preserving branding, templates, valid lower/zero statutory rates and discount presets. Old stock pricing policies update; custom wording is retained with a review notice. No silent storage write occurs during migration.

## Automated checks

Run from the release directory:

```sh
npm run build
npm test
```

**Final result: 298/298 tests passed, with no failures, skips or cancellations.** This comprises 112 current-version pricing tests, 52 current bundled-UI tests and 134 frozen version-5 regression tests. The fixed-dollar test also checks 6,201 individual discount amounts. The final build produced cache revision `491241b44559`.

The suite includes current-version engine and bundled-UI tests, plus explicitly frozen version-5 regression fixtures. Frozen tests verify the retained compatibility code; they do not determine the current public defaults or current tax behavior. The browser app always loads/migrates to version 6.

| Area | Coverage |
| --- | --- |
| Supplied price schedule | Independent expected-rate table for every catalog choice and supported mode; unavailable online will; custom translation; editable rates and overrides |
| Ordinary notarization | $35/$36/$70 RON examples; acknowledgment signature grouping; separate certificates; jurat review; below-cap/zero rates; Other act units and individual ceilings |
| Inclusive prices | Correct sum once, explicit allocation and approvals, missing/mismatched allocation, failed acts, no phantom replacement fee, manual revised amount |
| Travel | White Settlement stale-input waiver; one-way and round-trip values; fractional miles; 40-mile boundary; manual amount and explicit zero; loan 25-mile inclusion |
| Mobile extras | Each individual rate, combined rates, mutually exclusive scanbacks, online exclusion, duplicate printing/scanning protection |
| Discounts | All five eligibility groups with dollars and percent, zero defaults, review gates, overages, percent precision, pass-through exclusion, stable rounding |
| Cent-level arithmetic | Every fixed discount from $0.00 through $62.00: 6,201 values; nonnegative net lines and exact reconciliation to reporting totals |
| Pro bono | Ordinary and online official fees, ancillary fees preserved, package waiver, waiver before discount, no donation claim |
| Tax reporting | Official/ancillary/reimbursement split after adjustments; stale percentage/entered/exemption inputs cannot add customer tax |
| Apostille payments | Unknown costs, reviewed expense lines, deposit once, partial deposits, exact balance, overpayment refund and discounted refund |
| Settings | Pure/idempotent migrations from versions 1–5, immediate new defaults, personalization preservation, v6 edits reload, invalid rate and unavailable-slot rejection |
| App workflows | Navigation, act controls, catalog controls, add-ons, discounts, trip direction, print/copy gates, English/Spanish outputs, custom label escaping |
| Reply/prep desks | Every reply and preparation template across supported appointment modes, editable drafts, copy, local prompt preparation, reload, empty states |
| Privacy/storage | Only business settings persist; quote and message drafts do not; no automatic migration save; browser-only wording; no signer document upload or password controls |
| Contacts | Correct `quotes@papeleotx.com`, telephone and text links for 682-334-3664 |
| Bundle | App loads in the UI test harness; generated script and stylesheet cache revisions match the built bytes |

The baseline production code had a stale cache revision in `index.html`; rebuilding fixed it. Testing also identified and resolved a flat-bundle helper-name collision and incomplete-package charging behavior, and a malformed-service-list engine guard before publication.

## Observed browser checks

The primary agent reported these actual browser observations in addition to the automated event/DOM harness:

| Check | Observed result |
| --- | --- |
| 390-pixel mobile overview | Logo did not overlap the profile image |
| 320-pixel quote layout | No horizontal overflow |
| 1440-pixel desktop overview | Layout displayed correctly |
| Mobile real-estate purchase example | $175 inclusive package = $10 actual act + $165 explicit service allocation |
| 30 one-way miles, round trip, mobile loan package | $10 excess travel after included 25 miles; total $185 |
| $10 Senior discount plus $10 pro-bono official waiver | Final total $165; official revenue $0; ancillary revenue $165 |
| Spanish quote | Copy worked with the same calculated amount |
| Reporting breakdown | Copy worked separately from the client quote |
| Browser settings save/reload | Mileage changed from $1 to $2 locally, saved and reloaded correctly, then restored to $1; no production settings modified |
| Browser console | No errors observed during these checks |

All demonstrations used fictional scope and amounts. No signer IDs, sensitive documents, passwords or private client records were used.

## Limits of verification

Automated financial and workflow tests support functional correctness for the tested cases. Browser checks cover representative mobile and desktop widths; they are not a guarantee for every device or assistive technology. Current state law and the actual documents still require verification before a quote is confirmed. No legal or accounting certification is implied. Accessibility work on the primary website is a separate follow-on task.

Publication should use the tested bundle and retain the existing GitHub Pages URL. The final commit and hosted-page check are recorded by the deployment step.
