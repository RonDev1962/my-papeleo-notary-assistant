# Texas fee update: release QA

Review date: November 29, 2026 (America/Chicago).

Baseline: `1fa93815ae8ba96cc4ac44a674f368ee3e96a3e5`.
Release branch: `texas-fee-compliance`.
Application cache revision: `bd2a443ddc10`.

## Automated verification

`npm run build` and `npm test` pass with no dependency installation required. The suite contains **64 passing tests**: 47 calculation/settings tests and 17 shipped-bundle tests using simulated DOM, events, storage, and clipboard surfaces. An independent reviewer rebuilt and tested a separate copy of the approved proposal; its 12 files matched byte for byte. The release changes proposal wording to current-policy wording and adds release documentation; calculation behavior is unchanged.

Coverage includes the three SOS online examples; actual certificate/act units; lower and zero rates; failed acts; unknown/manual services; fee-cap enforcement; invalid settings; legacy migration; distinct-service review resets; mileage boundaries; travel-deposit crediting; and the White Settlement waiver.

## Actual browser acceptance

The release HTML, stylesheet, and generated bundle were served through an isolated internal preview and exercised in cloud Chrome. No real customer information was entered and no messages, bookings, or payments were sent. These checks used the application controls, rather than injecting quote or settings state.

| Check | Observed result |
| --- | --- |
| New act row | Type starts unselected; incomplete subtotal cannot be copied |
| One online acknowledgment, one signature | $35.00 |
| Two signatures in one online acknowledgment | $36.00 |
| Two separate single-signature online certificates | $70.00 |
| Two online certificates, duration changed to 180 minutes | Remains $70.00; no hourly charge |
| Copy estimate and paste into a temporary reply field | Complete itemized $70 estimate pasted successfully |
| One mobile acknowledgment inside White Settlement | $10.00; no travel or deposit |
| Two signatures in one acknowledgment inside White Settlement | $11.00; no travel or deposit |
| Outside White Settlement, 8 miles, before travel review | Travel excluded; estimate copying blocked |
| Same quote after travel review | $40.00 total; $30 deposit credited; $10 remaining |
| Change outside distance to 20 miles | Prior mileage/review cleared; copying blocked |
| Ten explicitly entered extra miles at $0.76 | $7.60 extra; $47.60 total; $30 credited deposit |
| Change that quote to inside White Settlement | Returns to $10.00; travel, mileage, and deposit absent |
| Not-completed act | $0.00; no notarial or online fee |
| One-person online oath/jurat | $35.00 |
| Multi-person jurat | Manual review; copying blocked |
| One supplied witness inside White Settlement | Copy blocked until review; then $55.00 total, no travel deposit |
| Attempt to save online rate $26 | Rejected with $25 cap error |
| Save online rate $20 and reload | $20 retained |
| Legacy app saves $8 first fee and $0 additional fee | New app preserves both; removes hourly controls; policy fees become $0 |
| Return to old app before saving migrated settings | Old $15 hourly setting and $8 rate still stored, confirming no automatic migration write |
| Explicitly save migrated settings and reload | New settings retained; hourly controls remain absent |
| Restore preview default statutory rates | $10 / $1 / $25 |
| Keyboard navigation | Tab from act type reaches signatures field with visible focus; keyboard changes service selector |
| Navigation and appointment templates | Quote, Replies, Settings, and Prep work; White Settlement waiver appears in mobile confirmation |
| Responsive layout | 375, 768, and 1280 px iframe widths and 1348 px desktop preview checked; no horizontal content overflow |

Responsive checks used the unchanged release page inside a same-origin sizing harness. The iframe content widths were 360, 753, and 1265 px after its 15 px scrollbar. The narrow quote displayed its amount, itemized fees, copy button, and bottom navigation without overlap. This is browser-responsive verification, not a physical mobile-device or Safari test.

## Scope and remaining limits

- Physical iPhone/Android, Safari, Firefox, assistive-technology, and a full accessibility audit were not performed. Basic keyboard operation and Chrome responsive layout were checked.
- Five unchanged image files larger than 1 MB could not be materialized through the GitHub connector for the isolated preview. Seven smaller assets were copied and Git-blob verified. Production reuses every original image/SVG blob without modification; live image loading is checked after publication.
- These checks verify the calculator and controls, not the legality of every possible independent business service. Travel/witness service basis, actual certificate wording, multi-person jurats, other act categories, and custom policies still require the review described in the application.
- No actual signer documents, customer contracts, fee records, receipts, or transactions were reviewed.
- This file records prepublication acceptance. GitHub Pages deployment status and live smoke-test results are reported in the release handoff.

## Reproduction and recovery

Run `npm run build` and `npm test` from a Node.js 18+ environment. The browser loads `app.bundle.js`; rebuild whenever a source module or the stylesheet changes. The generated HTML query revision must match the build output.

For a future regression, revert the release commit through normal Git history and let GitHub Pages redeploy `main`. Preserve later unrelated changes; do not force-push an old branch head. The prior application remains available at the baseline commit for comparison.
