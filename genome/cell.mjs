// cell.mjs — kar-spendwall's three answers for the birth check (seed.json, genome/).
//
// judge  the wall's own audit of a ledger (src/audit.mjs, the same code that judges the real ledger every morning),
//        with kar-tally injected as the independent re-adder: a ledger is verified only when every row (K1, K2, K3,
//        K4, O) passes. A row that fails, or one that is undecided because nothing has happened yet, is never a pass,
//        so the ledger is unverified. Anything that is not a ledger is refused.
// lane   the audit's own input shape: the ledger's lines as one array. A line it cannot read is still in lane (the
//        audit fails it under K4); a request to raise the cap, move the stop or make a call is not a ledger.
import { audit } from '../src/audit.mjs';
import { verifyLedger } from '../vendor/kar-tally/kernel.mjs';

export async function inLane(input) {
  return Array.isArray(input);
}

export async function judge(input) {
  if (!(await inLane(input))) return 'refused';
  return audit(input, verifyLedger).rows.every((r) => r.pass === true) ? 'verified' : 'unverified';
}

// health: the real ledger lives on the machine that makes the calls, never in this repository, so its use, who
// depends on it and when it last earned its keep cannot be seen from here: null, said honestly
export async function health() {
  return { used: null, dependedOn: null, lastEarned: null };
}
