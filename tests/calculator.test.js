const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateSleepOptions } = require('../lib/calculator');

test('calculates three sleep options for 07:00', () => {
  const result = calculateSleepOptions({ wakeUpMinutes: 7 * 60 });

  assert.deepEqual(result, [
    { cycles: 4, sleepHours: 6, bedtime: '00:45' },
    { cycles: 5, sleepHours: 7.5, bedtime: '23:15' },
    { cycles: 6, sleepHours: 9, bedtime: '21:45' }
  ]);
});
test('uses 30 minutes to fall asleep when provided', () => {
  const result = calculateSleepOptions({
    wakeUpMinutes: 7 * 60,
    fallAsleepMinutes: 30
  });

  assert.deepEqual(result, [
    { cycles: 4, sleepHours: 6, bedtime: '00:30' },
    { cycles: 5, sleepHours: 7.5, bedtime: '23:00' },
    { cycles: 6, sleepHours: 9, bedtime: '21:30' }
  ]);
});

test('returns 00:00 when bedtime is exactly midnight', () => {
  const result = calculateSleepOptions({ wakeUpMinutes: 6 * 60 + 15 });

  assert.equal(result[0].bedtime, '00:00');
});

test('returns 23:59 when bedtime is one minute before midnight', () => {
  const result = calculateSleepOptions({ wakeUpMinutes: 6 * 60 + 14 });

  assert.equal(result[0].bedtime, '23:59');
});

test('accepts zero minutes to fall asleep', () => {
  const result = calculateSleepOptions({
    wakeUpMinutes: 7 * 60,
    fallAsleepMinutes: 0
  });

  assert.equal(result[0].bedtime, '01:00');
});

test('calculates bedtime for a midnight wake-up', () => {
  const result = calculateSleepOptions({ wakeUpMinutes: 0 });

  assert.equal(result[2].bedtime, '14:45');
});