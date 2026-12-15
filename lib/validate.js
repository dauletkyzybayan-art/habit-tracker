function validateInput(input) {
  const errors = {};
  const values = {};

  const wakeUpTime = (input.wakeUpTime ?? '').trim();
  const fallAsleep = (input.fallAsleepMinutes ?? '').trim();

  if (/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(wakeUpTime)) {
    const [hours, minutes] = wakeUpTime.split(':');
    values.wakeUpMinutes = Number(hours) * 60 + Number(minutes);
  } else {
    errors.wakeUpTime = 'Enter a time from 00:00 to 23:59.';
  }

  if (fallAsleep === '') {
    values.fallAsleepMinutes = 15;
  } else if (/^[0-9]+$/.test(fallAsleep) && Number(fallAsleep) <= 120) {
    values.fallAsleepMinutes = Number(fallAsleep);
  } else {
    errors.fallAsleepMinutes = 'Enter a whole number from 0 to 120.';
  }

  return { ok: Object.keys(errors).length === 0, values, errors };
}

module.exports = { validateInput };