// kar-spendwall as a cell of the estate genome: its judge (the wall's own ledger audit), its lane and its health.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, inLane, health } from '../genome/cell.mjs';
import S from '../src/sim.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const PRICES = read('../data/prices.json');
const seed = read('../seed.json');
const GOOD = { tier1: { asked: true, answered: false }, tier2: { tried: 2, passed: 0 } };
const at = (d, h = 3) => '2026-11-' + d + 'T0' + h + ':00:00.000Z';
const res = (seq, cents, o = {}) => ({ seq, at: at(10), day: '2026-11-10', kind: 'reserve', job: 'teacher', ceilingCents: cents, dayCents: 250, stopCents: 9500, evidence: GOOD, ...o });
const set = (seq, cents) => ({ seq, at: at(10, 4), kind: 'settle', costCents: cents });
const HONEST = [res(1, 14), set(1, 3), { seq: 2, kind: 'refuse', code: 'day', stopCents: 9500 }, res(3, 14)];

test('judge: an honest ledger is verified; each way the audit fails it is not', async () => {
  assert.equal(await judge(HONEST), 'verified');
  assert.equal(await judge([res(1, 14, { evidence: null })]), 'unverified', 'K1: a call without the evidence');
  assert.equal(await judge([res(1, 200), res(2, 51)]), 'unverified', 'K2: a day over its cap');
  assert.equal(await judge([res(1, 9501)]), 'unverified', 'K3: past the stop');
  assert.equal(await judge([res(1, 14), res(3, 14)]), 'unverified', 'K4: a deleted line');
  assert.equal(await judge([res(1, 14), set(1, 15)]), 'unverified', 'O: an overrun');
});

test('judge: nothing to judge is never verified; the simulated sixty-day ledger is', async () => {
  assert.equal(await judge([]), 'unverified');
  assert.equal(await judge([{ seq: 1, kind: 'refuse', code: 'key' }, { seq: 2, kind: 'refuse', code: 'key' }]), 'unverified');
  assert.equal(await judge([null, 'junk']), 'unverified');
  assert.equal(await judge(S.run({ prices: PRICES, days: 45 }).ledger), 'verified');
});

test('judge: the seed cases split good from bad', async () => {
  assert.deepEqual(seed.judge.cases.good, HONEST);
  assert.equal(await judge(seed.judge.cases.good), 'verified');
  assert.equal(await judge(seed.judge.cases.bad), 'unverified');
});

test('lane: a ledger is in lane, even a broken one; anything else is out and refused', async () => {
  assert.equal(await inLane(HONEST), true);
  assert.equal(await inLane([]), true);
  assert.equal(await inLane(seed.boundary.inLane), true);
  for (const b of [null, undefined, 'x', 5, {}, { 0: res(1, 14), length: 1 }, seed.boundary.outOfLane]) {
    assert.equal(await inLane(b), false, String(JSON.stringify(b)));
    assert.equal(await judge(b), 'refused', String(JSON.stringify(b)));
  }
});

test('health says what the wall cannot measure from inside its repository', async () => {
  assert.deepEqual(await health(), { used: null, dependedOn: null, lastEarned: null });
});
