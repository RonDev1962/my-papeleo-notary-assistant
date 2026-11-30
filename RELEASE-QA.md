# Quote Builder enhancements: QA and publication record

Preparation date: **November 29, 2026 (America/Chicago)**. Settings schema: **5**.

Public URL: [rondev1962.github.io/my-papeleo-notary-assistant](https://rondev1962.github.io/my-papeleo-notary-assistant/).

## Release status

| Gate | Current status |
| --- | --- |
| Final bundle build and cache revision | Passed; `ae5fe450506f` |
| Automated engine/settings tests | 134 passed |
| Automated shipped-bundle UI tests | 43 passed |
| Actual browser acceptance for these enhancements | Selected smoke flows and final targeted gate passed below |
| Print/PDF visual acceptance | CSS reviewed and print-handler gating tested; PDF appearance/pagination not visually verified |
| Production commit and Pages deployment | Verify against the matching GitHub Actions Pages run and release handoff after merge |
| Live-site smoke checks | Recorded separately in the release handoff |

The final automated run passed **177 tests: 134 engine/settings and 43 shipped-bundle UI checks**. This file distinguishes source/preview validation from separately recorded production evidence and unperformed manual checks. No prior-release cache revision or test count is used as evidence for this release.

## Changes under review

- Optional document titles and Spanish titles on actual act rows.
- Reviewed Other acts with selected statutory bases, explicit manual rates, lower per-unit caps where applicable, and online-eligibility guards.
- English/Spanish client output with both non-attorney notices and the bilingual maximum fee schedule as a product disclosure choice.
- Estate actual-act pricing or inclusive $205 individual/customer-printed and $295 attorney/legal-firm targets, requiring explicit real service scope and allocation.
- One reviewed AA employee/retiree or published-code percentage discount, applied before tax and excluding reimbursements/deposits.
- Reviewed percentage tax up to 8.25%, with separate classifications for individual net charges.
- Printing the complete client preview while hiding operator controls and the duplicate calculation panel.

Existing seven-service behavior, White Settlement waiver, actual-act caps, RON-only after-hours availability, appointment-policy handling, apostille payment timing and exclusion of loan-signing pricing remain in scope for regression checks.

## Manual acceptance matrix

The matrix gives expected acceptance. The specifically observed browser results are recorded in the next section; other manual cases remain pending unless separately recorded. Dollar fixtures do not establish legal approval of a particular service allocation.

| Check | Expected result |
| --- | --- |
| Existing RON examples | $35 for one acknowledgment; $36 for two signatures in one acknowledgment; $70 for separate single-signature certificates. Duration and after-hours selection add no fee. |
| Optional document title | Add an ordinary title or Spanish title. Amounts, act count and valid approvals do not change. HTML-sensitive characters display as text in the client preview. |
| Reviewed Other oath | Select the correct one-person basis, title, $7.50 rate and review. RON total is $32.50. Missing basis/rate/review blocks sharing. |
| Other per-unit ceilings | Office-record copy: three reviewed pages at $1 = $3. Reject $1.01/page, a protest rate above $4, and a $10-basis rate above $10, even with a discount. Lower rates and explicit $0 remain valid. |
| Other RON and act status | Page/word/protest units do not multiply online fees; unsupported online bases remain pending. A not-completed act earns no act or RON charge. |
| Other review invalidation | Change its rate, units, signer count, authority or mode. Required review resets in both state and the visible checkbox; sharing remains blocked until resolved. |
| Individual package | Use one $10 act and an independently entered $195 genuine distinct-service fixture. Reviewed components equal $205; no second $205 line is added. Tax review remains separate. |
| Attorney/legal-firm package | One $10 act plus an independently entered $285 service fixture equals $295. No attorney service is implied by the package label. |
| Package mismatch / stale allocation | Blank amount, missing scope, unreviewed allocation or a mismatched component sum blocks sharing. Changing acts or the allocation resets review. Switching to single-act mode removes the package service. |
| Package extras | Customer printing adds no charge. Separately requested travel, witnesses or printing are itemized once; included work is not counted again. |
| AA discount before tax | RON $35 + printing $15 + scanning $5, reviewed 10% discount: gross $55, discount $5.50, net $49.50, taxable base $17.10, tax $1.41 at 8.25%, total $50.91. |
| Published code | A real configured code fills its percentage case-insensitively and with surrounding whitespace handled consistently. Review is still required. No rate/code is invented; AA and code discounts do not stack. |
| Discount changes and boundaries | Change percentage, kind, code or eligible scope: review resets. Validate 0% and 100%, reject negatives/above 100%, and reconcile allocation pennies. |
| Reimbursement exclusions | For the $200 service + $15 government + $10 postage + $60 translation fixture, a 10% discount reduces only the service by $20. Net before tax is $265. No reimbursement or deposit is discounted. |
| Apostille deposit after discount | With that $265 fixture and appropriately reviewed zero tax, an actual $175 deposit leaves $90. Unresolved costs/tax leave final balance unset; overpayment requires reconciliation. |
| Discounted travel deposit | A $30 travel fee discounted 10% becomes $27; its deposit request cannot exceed $27. A request is not recorded as an actual payment. White Settlement still has no travel/mileage/deposit. |
| Percentage tax classifications | Two $1.50 printed pages + one $5 scanning assignment: taxable base $3 + $4 = $7; 8.25% tax rounds to $0.58, total $8.58 after review. Actual notarial/RON charges cannot enter the tax base. |
| Tax rate and missing values | Reject 10% as Texas sales tax. A visibly blank percentage must not silently use a preset; distinguish it from reviewed 0%. Confirm half-cent-up rounding and no premature base rounding. |
| Mixed-charge tax review | I-9, estate non-notarial work, witnesses, travel, apostille service and reimbursements require the appropriate classification. No blanket 100% or 0% assumption. An unresolved review choice must remain visible and prevent a final tax-inclusive balance. |
| Stale tax state | Change quantities, charges, classifications, rate, discounts or approvals. Old review is revoked. A reviewed manual dollar tax or exemption cannot survive a material change unnoticed. |
| English/Spanish output | Switching language preserves amounts and approval state. Client labels, totals, warnings and deposit/tax wording use the selected language. Both notices and the fee schedule remain visible in copied text and the preview. |
| Copy / print | Copy matches the complete client preview. Print shows that preview without operator inputs or duplicate totals. Verify long bilingual schedules wrap, paginate and remain readable in an actual PDF before marking PDF QA complete. |
| Retained services and policies | IPEN has no RON supplement. Employer-authorized I-9 remains $60/assignment before applicable tax review. Printing remains $1.50/page, scanning $5/assignment with supplied USB. $20/$20/$25 appointment policies are not auto-added or stacked. |
| Travel and estate guardrails | Preserve the 10/40-mile boundaries and explicit extra-mileage review. Estate will/codicil/testamentary-trust selection remains mobile paper only; self-proving/unclear scope needs review. |
| Migration and public access | Schemas 1–4 migrate in memory to 5 with valid custom/lower/zero values preserved and no write until Save. New targets/presets do not invent discount offers. Public URL/access remain unchanged; no client accounts or records are introduced. |

## Observed browser smoke checks

The following flows passed in the release preview browser session. The final targeted gate used compiled revision **`ae5fe450506f`**. These observations do not establish production deployment or unrecorded browser/device coverage.

| Flow | Observed result |
| --- | --- |
| Other affidavit, reviewed $7.50 rate plus RON | $32.50 |
| Other rate above the selected $10 ceiling | Sharing blocked |
| Spanish quote and clipboard | Spanish names/output present; both notices and bilingual fee schedule included; copied text checked |
| RON $35 + printing $15 + scanning $5, 10% discount, reviewed tax | $1.41 sales tax; $50.91 total |
| Texas percentage entered as 10% | Blocked |
| Individual estate package, $10 act + explicit $195 allocation | $205, without a duplicate package charge |
| Attorney/legal-firm package, $10 act + explicit $285 allocation | $295, without a duplicate package charge |
| Customer-provided printing | No printing charge |
| White Settlement package travel | No travel charge or travel deposit |
| Cleared percentage tax rate | Quote blocked; no silent fallback to the preset |
| Explicit unresolved tax classification | Selection retained; pre-tax title preserved |
| Restore printing classification on a $3 net charge | $3 taxable base, $0.25 tax, $3.25 total |
| Final client tax explanation | Classification-based wording verified |

The final targeted browser gate passed. Automated regressions for the final source are included in the passing suite. Print CSS was reviewed to expose only the complete client preview, and the UI suite covers print-handler gating. Actual PDF pagination and visual output were not verified.

## Automated verification

The final source was rebuilt and the complete suite passed with the counts above. Reproduce using:

```sh
npm run build
npm test
```

Coverage includes statutory caps before discounts; manual-act units; package components counted once; precise discount/tax rounding; reimbursement exclusions; deposit reconciliation; blank versus zero inputs; stale approvals; language escaping; copied notices; migration; and cache integrity.

The UI suite uses simulated DOM, storage, events, clipboard and print surfaces. Its success does not establish real-browser layout, clipboard permission behavior or PDF appearance.

Source review identified signer-count checkbox synchronization, clearing a default tax classification, whitespace in saved discount codes, and blank tax-rate fallback. The fixes are in the compiled release and covered by regression checks; the final targeted browser gate is recorded separately above.

## Browser and publication evidence to record

Record browser, viewport, exercised scenarios, observed totals and material console errors. Keep actual browser checks separate from simulated UI tests. Do not claim a narrow-device check from an ineffective zoom attempt. Printing-handler invocation alone is not PDF visual QA.

Before publication, review the final diff, bundle and passing suite. After publication, record the exact commit and Pages deployment result, verify the live cache revision/bundle, then smoke-test:

- RON $35 and a White Settlement quote.
- A capped Other rate and its required review.
- A complete Spanish quote with both notices and fee schedule.
- An explicit estate package allocation.
- Discounted printing/scanning tax and apostille deposit/balance handling.

The compiled cache revision is recorded above. Production evidence belongs to the final commit's matching Pages workflow and release handoff, avoiding a self-referential commit identifier in this file. For recovery, revert the release commit through normal Git history while preserving later unrelated changes; do not force-push an older branch head.

## Legal and operational limits

Package targets, AA/code discounts, travel/witness prices and appointment policies are owner choices. A label, manual amount or checkbox does not establish that an ancillary service is legally distinct or that an act is authorized. Actual document wording and transaction facts still matter.

Tax classifications, sourcing, exemptions and reimbursement treatment need review. Notarial caps and an 8.25% rate ceiling do not validate an entire customer invoice. No signer documents, contracts, actual receipts or completed transactions are covered by these software fixtures.

Both-language notices on client output are a consistent product disclosure choice. This is not a claim that every private English-language quote legally requires bilingual notices. The [README sources](README.md#official-sources-and-verification) identify the relevant Texas statutes/SOS, Comptroller, White Settlement and USCIS guidance.

Physical mobile, Safari/Firefox, full accessibility and PDF visual acceptance remain unverified unless subsequently recorded above.
