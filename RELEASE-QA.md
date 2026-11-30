# Service release: QA and publication record

Settings schema: **4**. Source baseline: `b5b573d1e06ffc4a21f43664cba581df100d2d77`.

This records the prepared release and isolated-preview acceptance. It does **not** assert a new production commit or completed GitHub Pages deployment. Publication results and live smoke checks belong in the release handoff.

Public URL: [https://rondev1962.github.io/my-papeleo-notary-assistant/](https://rondev1962.github.io/my-papeleo-notary-assistant/).

## Automated verification

The final build and tests pass. Generated bundle/style cache revision: **`3fb9ee430564`**.

`npm test`: **115 passed**, no failures, skips or todos:

- **86 engine/settings tests:** Q01–Q47 and S01–S39.
- **29 shipped-bundle UI tests:** U01–U29, with simulated DOM, storage, events, clipboard and print surfaces.

An independent reviewer reran all 115 tests after the last mileage-helper and approval-invalidation regressions. The UI suite exercises generated `app.bundle.js`; it does not replace real-browser or visual acceptance.

### Critical QA matrix

| Area | Expected result | Verification |
| --- | --- | --- |
| SOS fee examples | One online acknowledgment $35; two signatures in one acknowledgment $36; separate certificates $70 | Automated; selected browser checks below |
| Rates and caps | Lower/zero allowed; $10/$1/$25 supported ceilings enforced outside HTML | Automated |
| Duration / after hours | 180 minutes changes no RON fee; after-hours only RON; no hourly/platform surcharge | Automated and Chrome |
| Unsupported/failed acts | No invented fees; failed acts earn no notarial/RON charge; unresolved scope cannot export | Automated |
| Estate | Actual acts calculate without package price; will/RON blocked; self-proving/unclear scope reviewed | Automated and Chrome |
| IPEN | Physical presence; ordinary act fees, no online fee | Automated |
| White Settlement | No travel, mileage or travel deposit, including stale values and physical business services | Automated and Chrome |
| Travel boundaries | 10 included; above 10 needs explicit mileage, including deliberate $0; 40 allowed; above 40 manual | Automated |
| Travel / witnesses | Review required; scope changes reset approval; client-supplied witnesses uncharged | Automated |
| Appointment policies | $20 cancellation / $20 late / $25 no-show stored, not auto-added, repeated or stacked | Automated |
| I-9 | Authorization required; $60 per assignment; no stale notarial/RON fee | Automated and Chrome |
| Printing / scanning | 10 B&W pages + one scanning assignment = $20; scan per assignment with supplied USB | Automated and Chrome |
| Tax | Pending tax clearly labeled; reviewed $1.57 gives $21.57 on $20; no rate inferred | Automated and Chrome |
| Unknown apostille | $175 deposit request, no final total or balance | Automated and Chrome |
| Complete apostille | $200 service + $15 government + $10 postage + $60 translation = $285; paid $175 credited once, $110 balance after tax review | Automated and Chrome |
| Deposit edge cases | Partial payment reduces request; overpayment requires reconciliation; low total limits further request | Automated |
| Apostille tax pending | Pre-tax subtotal and received deposit allowed; final balance unset, never fabricated $0 | Automated and Chrome |
| Travel + apostille deposits | Separate requests; travel not double-subtracted; actual travel payments reconciled separately | Automated |
| Expense changes | Unknown differs from explicit $0; changes invalidate tax and complete-cost review | Automated |
| Mileage helper | Recalculation invalidates tax/cost review | Automated regression U28 |
| Approval changes | Travel/witness/I-9 changes invalidate tax review | Automated regression U29 |
| Service/mode switching | Incompatible scope cleared; unrelated stale values ignored | Automated |
| Migration 1/2/3 → 4 | In memory until Save; custom/lower/zero prices preserved; stock defaults updated; seven built-ins reconciled; idempotent | Automated |
| Invalid stored settings | Visible fallback; no invalid calculation or automatic write | Automated |
| Copy / print | Invalid/pending scope blocked; deposit/pre-tax labeling retained; null balance not formatted as zero | Automated; Chrome copy checks |
| Loan signing | No service price/calculator added | Automated service/settings coverage and source review |

## Actual browser acceptance

The release HTML, stylesheet and bundle were served in an isolated preview and checked in desktop cloud Chrome at a **1363-pixel viewport**. These are observed UI results:

| Check | Observed result |
| --- | --- |
| RON after hours, 180 minutes, one acknowledgment | $35; copied estimate correct |
| Estate prepared document, White Settlement, one acknowledgment | $10; no travel/mileage/deposit |
| Estate RON, two signatures in one acknowledgment | $36 |
| Estate will selected with RON | Blocked by document/mode guardrail |
| Standalone 10 printed pages + one scan assignment | $20 clearly labeled pre-tax |
| Same document services, reviewed $1.57 tax | $21.57 |
| Employer-authorized I-9 assignment | $60 |
| Apostille unknown full price/events | $175 initial request; no final total |
| Apostille $200 + $15 + $10 + $60; tax reviewed; $175 deposit received | $285 total; $110 balance; copied output correct |
| Apostille expense-only subtotal $225, tax unresolved, $175 received | Explicit pre-tax $225; deposit visible; final balance unset, no fabricated $0 |
| Fee Settings | Current amounts and radii displayed correctly |
| Console | No app.bundle.js errors; unrelated browser-extension metadata errors excluded |
| Print handler | Invoked; cloud browser did not expose print dialog, so PDF appearance was not verified |

No real client documents or identifiers were entered; no messages, bookings or payments were sent during these checks.

## Limits and uncertainty

- **No new narrow-viewport acceptance is claimed.** Attempted zoom did not change the viewport. Responsive CSS remains, but a genuine narrow-viewport check is outstanding. Physical mobile, Safari, Firefox, assistive technology and full accessibility acceptance were not performed.
- **No PDF visual QA is claimed.** Automated checks cover gating/text and the browser handler was invoked; no resulting PDF was rendered or inspected.
- The app does not establish the legal basis of every ancillary charge. Travel, witnesses and appointment policies require appropriate scope and terms; agreement does not validate a statutory cap excess.
- Actual estate certificate wording, unsupported acts, multi-person jurats and legal document selection remain outside automatic scope. Loan-signing prices are excluded.
- Tax classification, exemptions and treatment of combined services/reimbursements need review. Entered tax amounts are operator-supplied; tests do not validate a legal rate or filing obligation.
- $175 is an apostille deposit, not a promised full price. Actual expenses, payments and final invoice records remain outside the app. Separately received travel deposits need separate reconciliation.
- Migration preserves custom text, which can contain stale claims. Review policies/templates and migration notices before saving or sharing.
- No actual signer documents, customer contracts, fee books, receipts or completed transactions were audited. Preview acceptance does not prove production is current.

The [README](README.md#official-sources-and-verification) links official Texas statutes/SOS, Comptroller and USCIS sources. Supported statutory limits are distinguished from owner-selected business rates and conservative product guardrails.

## Reproduction, publication and recovery

Run from Node.js 18+:

```sh
npm run build
npm test
```

Before publication, review the final diff/bundle and passing suite, preserving the existing Pages URL. After publication, record the actual commit and Pages result; confirm the live HTML revision and loaded bundle match. Repeat live smoke checks for RON $35, White Settlement, document-service pre-tax labeling and apostille deposit/final-balance handling. These publication checks are not marked complete here.

For a regression, revert the release commit through normal Git history and let Pages redeploy `main`. Preserve later unrelated changes; do not force-push an older branch head. The source baseline above remains available for comparison.
