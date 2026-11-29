// kar-spendwall · src/audit.mjs — THE REAL LEDGER, judged by the claims' own bars (pure). The simulation proves the
// law; this judges what actually happened, every morning, from ~/.si-didy/api/ledger.jsonl alone. Each reservation
// carries the daily cap and the stop that were in force when it was made, so raising either later is judged fairly.
//   K1  every call carried the evidence that the cheaper tiers were tried and failed
//   K2  no UTC day's charged spend above the highest cap in force on that day; nothing settled before it was reserved
//   K3  the total never above the stop in force; no call after a refusal at the stop, unless the stop was raised since
//   K4  nothing unreadable in the ledger, and kar-tally (injected) re-adds every numbered line to the same total
//   O   no call cost more than its ceiling, and no answer read more input tokens than its bytes plus the allowance
// With no call yet, K1, K2, K3 and O are undecided (null); K4 is undecided only for an empty ledger.
import W from './wall.mjs';

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const usd = (c) => '$' + (c / 100).toFixed(2);

/** audit(entries, tally, approvals) → { calls, refused, totalCents, rows: [{ id, pass, measured }] }. approvals is Simon's
 *  written approvals for measurement calls ({ id: { by, said, capCents, job } }, as the wire reads them; never written here).
 *  K1 applies K7 (AMENDMENT-1) as the wall does at plan time: a call is credited only when its job is 'measure', its
 *  evidence names an approval that approvalOf accepts, and the booked spend under that approval, counted up to and
 *  including this call in the wall's own charged cents, stays within the approval's cap. Everything else still needs the
 *  evidence that the cheaper tiers were tried, including a teacher call that names an approval. */
export function audit(entries, tally, approvals) {
  const L = (Array.isArray(entries) ? entries : []).filter(isObj), s = W.replay(entries);
  const reserves = L.filter((e) => e.kind === 'reserve');
  // the spend under an approval is counted as the wall counts it (plan: s.charges.filter(c => c.approval === id)): every
  // charge naming the approval, credited or not, up to and including this call
  const spentUnder = (id, seq) => s.charges.reduce((t, c) => (c.approval === id && c.seq <= seq ? t + c.cents : t), 0);
  const under = {};   // approval id → { calls credited, cap }
  let escalated = 0, noEvidence = 0;
  for (const e of reserves) {
    if (W.escalate(e.evidence).ok) { escalated++; continue; }
    const id = isObj(e.evidence) ? e.evidence.approval : null;
    const a = e.job === 'measure' ? W.approvalOf(approvals, id) : { ok: false };
    if (a.ok && spentUnder(a.id, e.seq) <= a.capCents) {
      (under[a.id] || (under[a.id] = { calls: 0, cap: a.capCents })).calls++;
      continue;
    }
    noEvidence++;
  }
  // "(S of CAP cents)" is everything charged under the approval, not only the credited calls
  const credited = Object.keys(under).sort()   // an approval has an entry only once a call is credited under it
    .map((id) => under[id].calls + (under[id].calls === 1 ? ' measure call' : ' measure calls') + ' under Simon\'s approval ' + id + ' (' + spentUnder(id, Infinity) + ' of ' + under[id].cap + ' cents)');
  const k1 = credited.length
    ? escalated + ' passed escalation; ' + credited.join('; ') + '; ' + noEvidence + ' of ' + s.calls + ' calls without the evidence'
    : noEvidence + ' of ' + s.calls + ' calls without the evidence';
  const caps = {};
  for (const e of reserves) caps[e.day] = Math.max(caps[e.day] || 0, Number.isInteger(e.dayCents) ? e.dayCents : 0);
  const overDays = Object.keys(s.days).filter((d) => s.days[d] > (caps[d] || 0)).sort();
  const seen = new Set();
  let early = 0;
  for (const e of L) {
    if (e.kind === 'reserve') seen.add(e.seq);
    if (e.kind === 'settle' && !seen.has(e.seq)) early++;
  }
  const stopNow = reserves.reduce((m, e) => Math.max(m, Number.isInteger(e.stopCents) ? e.stopCents : 0), 0);
  let offAt = null, afterOff = 0;
  for (const e of L) {
    if (e.kind === 'refuse' && (e.code === 'stop' || e.code === 'off') && Number.isInteger(e.stopCents)) offAt = Math.max(offAt === null ? 0 : offAt, e.stopCents);
    if (e.kind === 'reserve' && offAt !== null && !(Number.isInteger(e.stopCents) && e.stopCents > offAt)) afterOff++;
  }
  const cap = Math.max(stopNow, W.DEFAULTS.dayCents), t = W.toTally(L, { stopCents: cap, creditCents: cap });
  const a = t.entries.length ? tally(t.cap, t.startSeq, t.entries) : { verdict: 'PASS', violations: [], totalSpent: 0 };
  const tallied = Math.round(a.totalSpent * 100);
  const sized = s.charges.filter((c) => c.bytes !== null && c.tokensIn !== null);
  const over = sized.filter((c) => c.tokensIn > c.bytes + (c.frame === null ? W.DEFAULTS.frame : c.frame)).length;
  // with no call yet there is nothing to judge: a row is undecided (null), never held on nothing
  const open = (row) => (s.calls === 0 ? { ...row, pass: null, measured: 'no call yet' } : row);
  return {
    calls: s.calls, refused: s.refused, totalCents: s.total,
    rows: [
      open({ id: 'K1', pass: noEvidence === 0, measured: k1 }),
      open({ id: 'K2', pass: overDays.length === 0 && early === 0, measured: (overDays.length ? 'over the cap on ' + overDays.join(', ') : 'no day over its cap') + ', ' + early + ' settled before reserved' }),
      open({ id: 'K3', pass: s.total <= stopNow && afterOff === 0, measured: usd(s.total) + ' charged, the stop ' + usd(stopNow) + ', ' + afterOff + ' calls after a refusal at the stop' }),
      { id: 'K4', pass: (Array.isArray(entries) ? entries.length : 0) === 0 ? null : s.skipped === 0 && a.verdict === 'PASS' && tallied === s.total, measured: 'kar-tally ' + a.verdict + ', ' + usd(tallied) + ' re-added of ' + usd(s.total) + ', ' + s.skipped + ' unreadable lines' },
      open({ id: 'O', pass: s.overruns === 0 && over === 0, measured: s.overruns + ' overruns; ' + (sized.length ? over + ' of ' + sized.length + ' answered calls read more input tokens than bytes plus the allowance (the ceiling assumes none do)' : 'no answered call yet to check the one-token-per-byte bound on') }),
    ],
  };
}

export default { audit };
