const test = require('node:test');
const assert = require('node:assert');
const { parseEuro, monthTotals, isValidData } = require('./calc.js');

const day = (spent, rate = 1700, place = 'Roma') => ({ place, spent, rate });

test('importi', () => {
  assert.equal(parseEuro('12,50'), 1250);
  assert.equal(parseEuro('12.5'), 1250);
  assert.equal(parseEuro(' 0,29 '), 29);
  assert.equal(parseEuro(''), 0);
  for (const bad of ['-3', 'abc', '1,234', '12€', '1e3']) assert.equal(parseEuro(bad), null, bad);
});

test('mese vuoto e solo luogo non contano', () => {
  assert.deepEqual(monthTotals({}, '2026-12'), { meals: 0, spent: 0, due: 0, diff: 0 });
  assert.equal(monthTotals({ '2026-12-01': day(0) }, '2026-12').meals, 0);
});

test('totali del mese, con tariffe diverse, senza altri mesi', () => {
  const days = {
    '2026-12-01': day(1250),
    '2026-12-31': day(2000, 1500),
    '2027-01-01': day(999),
    '2025-12-01': day(999),
  };
  assert.deepEqual(monthTotals(days, '2026-12'), { meals: 2, spent: 3250, due: 3200, diff: -50 });
});

test('backup non valido rifiutato', () => {
  assert.ok(isValidData({ rate: 1700, days: { '2026-12-01': day(1250) } }));
  for (const bad of [null, {}, { rate: 1700, days: [] }, { rate: '17', days: {} },
    { rate: 1700, days: { x: day(1) } }, { rate: 1700, days: { '2026-12-01': day(-1) } }])
    assert.ok(!isValidData(bad), JSON.stringify(bad));
});
