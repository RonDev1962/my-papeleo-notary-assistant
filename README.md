# My Papeleo Notary Assistant

Public site: https://rondev1962.github.io/my-papeleo-notary-assistant/

A responsive, browser-only workspace for Papeleo Notary & Services. This release uses the supplied **PPLO_2027PriceSchedule.docx** rates immediately on publication, as approved by the owner. It does not change the business domain or its Netlify hosting.

## Run and verify

No dependencies or build service are required. With Node.js installed:

```sh
npm run build
npm test
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/. The build combines the source modules into `app.bundle.js` and updates the stylesheet/script cache revision in `index.html`. Always rebuild after source or style edits. GitHub Pages serves the repository root.

## Quote workflows

- **Official acts:** itemize actual certificates, supported acts and completed/planned status. Existing Texas fee ceilings and reviewed OTHER-act workflows remain enforced. Multiple-person jurats require specific review; the acknowledgment additional-signature formula is not generalized to unrelated acts.
- **2027 catalog:** seven loan-signing types, ten estate services/packages, seven apostille/authentication options, pickup, domestic/international courier, English-origin certified translation per page, and a custom-quote option for other languages. Mobile and online rates are distinct. Traditional will-signing is not available online.
- **Inclusive packages:** enter the actual acts plus an explicit, genuine separate-service description and allocation. These must reconcile to the chosen inclusive price. The package is never added again as a separate charge. Standard loan printing, borrower copy, mobile travel within 25 miles and standard drop-off are included.
- **Travel:** no charge inside White Settlement city limits. Elsewhere the starting business rate is $1 per billable mile, with a 40-mile maximum one-way distance. Choose one-way or round-trip billing explicitly. A manual amount replaces the calculated travel charge; blank uses the distance calculation and zero waives it. Mobile loan packages deduct their included 25 miles in each billed direction. This client rate is not an IRS deduction rate.
- **Mobile add-ons:** same-day/rush $40, holiday $60, scanbacks up to 50 pages $25 or 51+ pages $40, oversized packages over 150 pages $25. Avoid duplicate ordinary scanning for selected scanbacks.
- **Discounts:** AA employee, AA retiree, AARP, Senior 65+, hardship and published-code options support owner-approved dollar or percentage amounts. Only one applies to a quote. Discounts are allocated to eligible remaining charge lines using integer cents and largest remainders. They exclude pass-through reimbursements and deposit credits.
- **Pro bono:** a quote-level checkbox waives the actual official notarial and online-notarization fees. Their normal amount and waiver remain visible; ancillary charges remain separate. No donation deduction is calculated.
- **Apostille:** starting coordination price plus explicitly authorized actual expenses. Unknown costs produce a deposit request rather than a fabricated final total. The retained editable deposit preset is a payment credit, not another fee. Overpayments produce a refund amount. Priority/express handling does not guarantee agency turnaround.

Prices remain editable in Business Settings and per-quote manual inputs where applicable. Existing witness, printing, scanning, I-9 and conditional policy rates not replaced by the supplied document remain editable; their presence is not a newly invented 2027 price. After-hours pricing is not applicable.

## Reporting and customer tax

No customer tax is automatically added. The owner-facing breakdown separates net official notarial fees, net travel/other services and pass-through reimbursements after waivers and discounts. It can be copied separately from the client quote.

Official notarial fees are generally exempt from **self-employment tax**, not federal income tax. Other services may be subject to self-employment tax. Reimbursements are separated for review, not automatically declared tax exempt. These are quote estimates, not an accounting ledger, income record or tax return. Actual receipts, expenses, state tax obligations and business classifications need separate recordkeeping and review.

Authoritative references:

- https://www.taxpayeradvocate.irs.gov/news/tax-tips-information/notarial-fees-self-employment-tax-know-what-is-exempt/2026/07/
- https://www.irs.gov/instructions/i1040sse
- https://www.sos.state.tx.us/statdoc/online-np-educational.shtml

## Other tools and privacy

Client Reply Desk and Appointment Prep retain editable templates, copy buttons and a complete prompt to personalize in ChatGPT. No AI request is sent automatically. English/Spanish client quotes include the bilingual nonattorney notice and the permitted-fee schedule.

Only reusable business settings are stored in this browser when Save is selected. No account, database, analytics, cross-device synchronization, uploads or client-data collection is included. Working quotes and drafts clear on reload. Do not enter client names, addresses, IDs, SSNs, passwords or document contents. The content-security policy blocks network connections from application code. Hosting may still process normal access logs.

Version 5 and earlier saved settings migrate in memory to version 6 without an automatic storage write. The new schedule replaces superseded rates immediately; valid reduced or zero statutory fees, contact details, branding, discount codes and custom templates are retained. A notice identifies changed pricing and any custom wording requiring review. Save persists the migrated copy on that browser only.

## Source layout

- `pricing-schedule.js`: supplied catalog and add-on rates.
- `defaults.js`: business profile, policies and version migration.
- `fee-policy.js`: statutory ceilings, service modes and settings validation.
- `engine.js`: itemized calculation, revenue allocation and bilingual quote output.
- `quote-language.js`: translated service names and notices.
- `app.js` and `styles.css`: dashboard, forms, copy/print flows and responsive layout.
- `tests/`: current pricing/UI tests plus isolated historical v5 regression fixtures.
- `RELEASE-QA.md`: validation details and limitations.

Use fictional data in tests and previews. Preserve supplied graphic files and the `.nojekyll` marker. Do not add a `CNAME` or alter the primary business domain for this GitHub Pages assistant.
