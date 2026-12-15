function calculateBedtime(wakeUpMinutes, sleepMinutes, fallAsleepMinutes) {
  let clockMinutes = wakeUpMinutes - sleepMinutes - fallAsleepMinutes;

  if (clockMinutes < 0) {
    clockMinutes = clockMinutes + 24 * 60;
  }

  const hours = Math.floor(clockMinutes / 60);
  const minutes = clockMinutes % 60;

  const formattedHours = String(hours).padStart(2, '0');
  const formattedMinutes = String(minutes).padStart(2, '0');

  return `${formattedHours}:${formattedMinutes}`;
}

function calculateSleepOptions({ wakeUpMinutes, fallAsleepMinutes = 15 }) {
  const options = [];

  for (const cycles of [4, 5, 6]) {
    const sleepMinutes = cycles * 90;
    const bedtime = calculateBedtime(wakeUpMinutes, sleepMinutes, fallAsleepMinutes);

    options.push({
      cycles: cycles,
      sleepHours: sleepMinutes / 60,
      bedtime: bedtime
    });
  }

  return options;
}

module.exports = { calculateSleepOptions };