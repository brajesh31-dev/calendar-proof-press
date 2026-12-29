# Native and independent Gregorian date eligibility

Four fixed synthetic policies specify minimum, maximum, positive integer day step and a valid opening date. Each spans two calendar months. The native date field exposes required, min, max and step directly. Date inputs use a UTC-midnight-based numeric representation; the native receipt divides valueAsNumber by 86,400,000. Empty or unrepresentable native values show No date. Native validity flags are read directly from ValidityState, and the local form values are read using FormData without submission.

## Independent arithmetic

The parser accepts YYYY-MM-DD with four decimal year digits, year≥1, month 1–12 and a day permitted by that Gregorian month. A leap year is divisible by four except a century not divisible by 400. For year y, the number of whole days before its first day is 365(y−1)+floor((y−1)/4)−floor((y−1)/100)+floor((y−1)/400). Add the lengths of preceding months, add day−1 and subtract the epoch offset 719162. Result zero is 1970-01-01. It is an integer Gregorian day count, not a locale-specific time or timezone conversion.

For a parsed date index q and min index b, underflow is q<b, overflow q>max, and step mismatch is mathematical modulo (q−b) mod step nonzero. Both native and independent validity must be true for application; malformed or missing drafts cannot alter the proof. The native input may sanitize malformed textual entry to empty or report badInput, so receipts are explicitly separate rather than claiming complete equivalence for arbitrary malformed UI states.

## Calendar grids

The first weekday is (dayIndex+4) mod7, where Sunday=0. For day d the cell slot is weekday+d−1, x=14+44×(slot mod7), y=38+35×floor(slot/7). Rectangles are 40×31; their data attributes identify exact date, eligibility, boundaries and current selection. The two months represent the endpoints of the applied policy, not the current real month. Empty positions before/after the month contain no rect. Eligible count is the count of actual valid dates over both applied month arrays. Applied snapshots are immutable; history holds at most32 distinct snapshots. Policy change selects its opening draft; Undo/Reset restores both the native attributes and applied map.
