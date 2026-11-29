# Amendment 1 (2026-11-22): K7, a measurement under Simon's written approval

Simon, 2026-11-22, in the Kar window: "yes approve the frontier baseline spend, go". He was approving the frontier
baseline arm of Browser Swarm (its claim X), after Kar had quoted about $2–4 and named K1 as the reason it could not be
run without his yes. K1 itself is unchanged.

- **K7 · a measurement, only under Simon's approval and its cap.** A call with job `measure` does not take K1's
  escalation path. It is allowed only when the request names an approval that is on file in the ledger folder's
  `approvals/` (never in a repository), and that approval:
  - is Simon's (`by: "Simon"`);
  - quotes what he said (at least 10 characters);
  - is for a measurement;
  - names a cap in whole cents.

  The ledger's spend under that approval, plus this call's whole ceiling, may not pass the cap. The daily cap, the stop
  and every other claim still apply. An approval never lets any other job skip K1.
  Bar: the law's tests (refused without an approval, with an unknown one, with one that is not Simon's words or has no
  cap, and past the cap; allowed exactly at the cap; the day cap still binds; a teacher call naming an approval is
  still held to K1); witness CLEAN on `src/wall.mjs`; and the real ledger's measure calls all carry the approval and
  stay under its cap.
- The approval on file is `frontier-baseline-2026-11-22`: a cap of $4.00 as the wall books it (every call rounded up
  to a cent), which bounds the real bill at $4 or less.

Powered by the Konomi architecture, created by Thomas Frumkin.

CLAIMS.md (seal 1) is unchanged: this amendment adds a claim beside it and edits none.

**2026-11-29 · the real-ledger audit applies K7 as its bar says.** src/audit.mjs K1 now credits a call only when its job is
`measure`, its evidence names an approval that `approvalOf` accepts (Simon's own words, for a measurement, with a cap in
whole cents), and the booked spend under that approval, counted in the wall's own charged cents up to and including the
call, stays within the cap. Credited calls are reported apart from the calls that passed escalation; every other call
still needs the tier evidence. Before this, the audit never applied K7 and counted the 387 approved measurement calls
(388 of 400 cents under frontier-baseline-2026-11-22) as K1 failures. No bar moved; no approval file was written.
