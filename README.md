# Calendar Proof Press

![Original synthetic calendar boundary proof](site/art/proof.svg)

**A fictional date proof studio and native calendar input workbench.** Calendar Proof Press isolates a practical browser-form behavior: whether a date is required, falls within a min/max interval, and aligns to a day step relative to the minimum. Compare actual native validity and UTC day values with an independently calculated Gregorian model, then apply a valid draft to a two-month SVG proof. This is not a calendar service, booking system, appointment form, real deadline, personal record, timezone converter or scheduling recommendation.

## Contents

- [Intended live proof press](https://brajesh31-dev.github.io/calendar-proof-press/)
- [Date bench](site/lab.html)
- [Proof archive](site/archive.html)
- [Method and official sources](site/method.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Verification](docs/TESTING.md)
- [Provenance](docs/PROVENANCE.md)
- [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md)

## Four fixed synthetic policies

| Policy | Minimum | Maximum | Step in days | Opening date |
|---|---|---|---:|---|
| Leap seam | 2040-02-24 | 2040-03-08 | 3 | 2040-02-27 |
| Century common | 2100-02-25 | 2100-03-08 | 2 | 2100-02-27 |
| Year seam | 2041-12-27 | 2042-01-08 | 4 | 2041-12-31 |
| Century leap | 2000-02-27 | 2000-03-04 | 2 | 2000-02-29 |

These dates are invented educational tokens. Policy selection replaces the draft constraints and date with its opening specimen; the prior applied proof remains unchanged. The date field is a real required native HTML input type=date.

1. Start at Leap seam, 2040-02-27. Native validity and model validity agree, day index 25,624 and offset three. There are five eligible dates in the pair of months.
2. Choose 2040-02-29. Although valid as a Gregorian civil date, it is five days from the minimum and therefore off the three-day step. The native stepMismatch and independent step receipt both report an invalid draft. Apply is explicitly blocked and the existing proof remains intact.
3. Clear the input to see the actual required flag. Choose a date below minimum, or above maximum, to compare the native range flags.
4. Choose 2040-03-01, an offset of six, and Apply the valid result.
5. Choose Century common and Century leap to compare February 2100 (28 days) with February 2000 (29 days). In Century leap the 29th is eligible. Year seam demonstrates a maximum that aligns exactly to the step, unlike the Leap seam maximum.
6. Undo restores both policy and date, including the native field attributes and two plotted months. Reset restores the opening proof and clears history.

## Native and independent proof

Native validity uses the actual input's validity state, including valueMissing, badInput, rangeUnderflow, rangeOverflow and stepMismatch. The displayed native UTC day is valueAsNumber divided by 86,400,000. A local FormData read echoes the form's named policy and date fields but is never transmitted.

The independent model parses bounded four-digit ISO dates, calculates prior days using the Gregorian leap-year rules and counts integer days relative to 1970-01-01. Step validity uses congruence of the date's day index minus the minimum day index. It separately checks range and required/invalid format. Browser partial malformed input may be sanitized to an empty string or report badInput; the two receipts expose their respective observations rather than hiding such differences. Applying requires both native and independent validity.

The two SVGs depict the calendar months containing both policy endpoints. Actual cells are generated from year/month length and Sunday-first weekday positions, with attributes identifying exact date, eligible, boundary, and selected states. A selected stamp remains applied while invalid drafts are inspected.

```mermaid
flowchart LR
 A[Native policy and date draft] --> B[Actual HTML constraints]
 A --> C[Independent day index]
 B --> D[Native validity and FormData]
 C --> E[Range and step validation]
 D --> F[Both valid?]
 E --> F
 F --> G[Applied month grids]
 G --> H[Undo history]
 H --> G
```

## Development

Serve the site directory over local HTTP. Runtime uses no external services, dependencies, analytics or persistence. Node 24 is used for the model suite.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chromium npm run test:browser
```

The independent Gregorian oracle checks 73,414 valid dates from 1900 through 2100, every calendar cell in all four policy month pairs (241 positions), and 206 validity cases spanning the four ranges and surrounding dates. Actual Chromium verification includes real required/min/max/step attributes, native validity flags, UTC day, native FormData, invalid-apply protection, keyboard focus and Apply, month SVG positions, century distinction, undo/reset, and four viewport widths with standard/reduced motion. Pages and full CodeQL extraction workflows use pinned action revisions. Hosted success is recorded only when independently observed.

## Provenance and limits

The WHATWG HTML Standard Date state and W3C WAI forms validation guidance inform the native controls. The public Framer Contact Sheet listing was consulted solely for broad editorial proofing hierarchy. All dates, original artwork, source and writing are independently produced. No protected resource, font, template copy, data submission, real calendar event, license grant or registry publication is asserted.

## Verified deployment checkpoint — 29 December 2026

Exact source [0adc5e4eb](https://github.com/brajesh31-dev/calendar-proof-press/commit/0adc5e4eb0ede9ef09eec12da3a1cc73c6b301ca) passed [Pages](https://github.com/brajesh31-dev/calendar-proof-press/actions/runs/52616180097), including six Node tests, all eight hosted Chromium journeys (320/390/768/1280, normal/reduced motion) and deployment. [CodeQL](https://github.com/brajesh31-dev/calendar-proof-press/actions/runs/52616180154) passed both jobs. The language summary counted three of three JavaScript files; extraction logs explicitly confirmed all four tracked JavaScript runtime/test paths (site/model.mjs, site/lab.mjs, tests/model.test.mjs, tests/browser.cjs) plus both Actions workflows. The vulnerability, malware, code and secret scanning open-alert lists showed zero at inspection; that observation is not a security guarantee.

The published model passed an independent UTC Date comparison on all 73,414 dates from 1900-01-01 through 2100-12-31, 293,656 policy-date combinations and 241 chart cells: 367,330 assertions. Actual live opening state was February 27, 2040, day 25624, offset 3, five eligible dates and selected cell x58/y178. February 29 had native and model step mismatch, UTC 25626, offset 5 and actual local FormData containing the draft. Applying March 1 yielded day 25627 and selected x190/y38; attempting to apply the invalid February 29 afterwards preserved March 1 and history 1. Undo returned the opening proof. Century common February 27, 2100, yielded day 47539, six eligible dates and no nonexistent February 29 cell. Century leap February 29, 2000, yielded day 11016, four eligible dates and selected x102/y178; Reset restored the opening proof/history 0. These are synthetic policy demonstrations, not real scheduling, booking, or calendar records.
