# My Papeleo Notary Assistant

A browser-based command center for Papeleo Notary & Services. The Texas fee update is based on the review of commit `1fa93815ae8ba96cc4ac44a674f368ee3e96a3e5`. Texas source review date: November 28, 2026.

## Hosting

Public site: https://rondev1962.github.io/my-papeleo-notary-assistant/

GitHub Pages publishes `main` at `/(root)`. No custom domain is configured. The business website at http://www.papeleotx.com is separate.

The repository contains a static, browser-only quote assistant. It has no AI API, analytics, client-document uploads, payment collection, notary journal or synchronized customer database. Reusable settings save locally only when Save settings is clicked. Working quote inputs clear on reload.

## Fee behavior

Each quote row represents one actual notarial certificate or act, rather than one document. An act begins unselected. Identify it from the actual wording chosen by the signer, document preparer or receiving agency; the calculator does not choose a legal certificate for a client.

| Item | Default and unit |
| --- | --- |
| Acknowledgment | $10 first signature; $1 per additional signature in the same acknowledgment certificate |
| One-person oath or jurat | $10 for the act, including its certificate and seal |
| Online fee | $25 per supported online notarization, separately itemized |
| Hourly notarial charges / platform or technology extras | Removed from fee calculations and settings |
| White Settlement travel | No base travel fee, additional-mileage charge or travel deposit inside White Settlement, TX city limits |
| Travel outside White Settlement | $30 separate round-trip business-service rate, included only after scope, fee basis, terms and advance-agreement review |
| Travel deposit outside White Settlement | $30 credited to an included $30 travel charge, never added twice or shown without travel |
| Extra mileage outside White Settlement | Explicit agreed amount beyond 15 miles; optional $0.76 per manually entered extra mile; no automatic outbound/return inference |
| Service radius outside White Settlement | 15 miles included in base travel; beyond 35 miles, manual availability/pricing review |
| Separately supplied document witnesses | $45 per supplied witness only after distinct-service/fee-basis review and advance agreement |
| Cancellation / late / no-show | $0; disabled pending a separately reviewed policy |
| Estate/custom services, other act types and IPEN | Manual scope and pricing; no invented notarial subtotal |

The $10/$1/$25 figures are ceilings for the supported fee units, not required prices. Lower rates, including zero, remain valid. The SOS examples are $35 for one ordinary acknowledgment online; $36 for two signatures in the same acknowledgment; and $70 for separate single-signature certificates. Charging $25 online only once per session can be a voluntary lower price. Moving to $25 per supported notarization is a pricing-model change, not a requirement to charge the maximum. For example, a $12.50 online rate across two separate $10 certificates yields $45 total.

The White Settlement waiver is an explicit business instruction. Select the actual city-limit zone; distance, ZIP code and mailing-city wording do not establish eligibility. The engine ignores stale travel, extra-mileage and deposit inputs inside that zone. Switching zones clears old mileage and travel approval. It does not waive ordinary notarial fees or a separately reviewed supplied-witness service.

Travel, witness, and appointment-policy treatment above is conservative product policy. It is not a determination that all separate service fees are prohibited, nor a finding that the listed business rates are authorized Texas notarial fees. A review checkbox is not legal clearance; the operator must establish the actual distinct service and fee basis. Unreviewed charges are excluded from the internal subtotal and prevent copying a client estimate. Client-provided witnesses are not charged as supplied witnesses.

A planned row is an estimate only. A row marked not completed earns no ordinary or online fee. Single-person oaths/jurats are supported; multi-person jurats remain manual rather than applying the acknowledgment $1 rule. Copies, copy certifications, depositions and protests require their own fee analysis. Manual services do not create a billable notarization simply because a service is selected.

## Sources and limits

- [Texas Government Code Chapter 406, including 406.024 and 406.111](https://tcss.legis.texas.gov/Docs/GV/htm/GV.406.htm)
- [Texas SOS online educational fee examples](https://www.sos.state.tx.us/statdoc/online-np-educational.shtml)
- [Texas SOS online-notary transcript: platform surcharge and receipt guidance](https://www.sos.state.tx.us/statdoc/transcripts/ONV1WhatisanOnline%20Notary-CC.pdf)
- [Texas Government Code Chapter 603: fee posting, recording and itemized bills](https://tcss.legis.texas.gov/Docs/GV/htm/GV.603.htm)
- [IRS standard mileage rates](https://www.irs.gov/tax-professionals/standard-mileage-rates)

The $0.76 mileage benchmark applies to July-December 2026. It is a tax benchmark, not a mandated customer charge or a Texas notarial fee. Rates do not update automatically.

An estimate is not a payment receipt, fee book or notary journal. Be prepared to provide a signed, itemized bill before collecting fees and record fees charged. Provide the itemized receipt for actual services/payment. The assistant does not automate those duties or certify that an act, witness arrangement, cancellation policy or separate-service charge is lawful. Custom policies and templates must be reviewed for stale wording before reuse.

## Saved-settings migration

The existing browser key is retained. Schema 1/2 settings migrate to schema 3 in memory; nothing is saved until the user explicitly clicks Save settings. Brand details and valid custom rates/templates are preserved. Zero rates stay zero. Legacy hourly, platform, technology and minimum-billing fields are removed; cancellation, late and no-show rates become zero. A legacy statutory rate outside the supported cap becomes $0 with a review notice rather than producing an overcharge. Known obsolete default policy text is replaced. Saved custom text is retained for review and receives an explicit White Settlement travel-waiver policy notice.

The UI and calculation engine validate supported rate ceilings independently of HTML controls. Invalid current settings fall back to safe defaults with a visible warning. Per-quote travel/witness approvals clear after relevant quantity, price, location, mode or settings changes. Unknown acts and manual services cannot be exported as complete quotes. No fee-limit adjustment is inferred from inflation or future IRS rates.

## Build and QA

Node.js 18 or later is recommended. No package installation or network access is required for these commands:

```sh
npm run build
npm test
```

`index.html` loads `app.bundle.js`, not the source modules. The build script includes `fee-policy.js`, `defaults.js`, `engine.js` and `app.js`, then updates the bundle/style cache revision in the HTML. Always rebuild after editing a source module or stylesheet.

The automated suite contains 64 checks: 47 calculation/settings cases and 17 tests exercising the shipped bundle with simulated DOM/storage/event surfaces. It covers all three SOS examples, same-document separate certificates, zero/below-cap rates, refused/failed acts, unresolved/manual cases, invalid settings, migration, separate-service agreement resets, deposit arithmetic, mileage, and the White Settlement waiver. These are automated logic checks; they do not constitute live deployment or visual browser/device acceptance.

Before future releases, run the automated suite and browser acceptance for desktop/narrow layouts, keyboard access, copying, and saved-settings migration. Rebuild the bundle and confirm its cache revision is served after publication. See RELEASE-QA.md for the checks and limitations of this release.

Contact details and visual branding are retained as they appeared in the audited repository. The fee update does not independently verify those business details.
