const { validateInput } = require('../lib/validate');
const { calculateSleepOptions } = require('../lib/calculator');

module.exports = function calculate(req, res) {
  const api = req.baseUrl === '/api';
  const q = req.query;
  if (!api && Object.keys(q).length === 0) {
    return res.render('calculator', { q, options: [], errors: {} });
  }

  // Repeated query parameters arrive as arrays. A1 expects strings.
  let { wakeUpTime, fallAsleepMinutes = '' } = q;
  if (typeof wakeUpTime !== 'string') wakeUpTime = '';
  if (typeof fallAsleepMinutes !== 'string') fallAsleepMinutes = 'invalid';

  const { ok, values, errors } = validateInput({ wakeUpTime, fallAsleepMinutes });
  if (!ok) {
    if (!api) return res.status(400).render('calculator', { q, options: [], errors });
    const error = new Error('Invalid sleep settings.');
    error.status = 400;
    error.name = 'ValidationError';
    error.details = errors;
    throw error;
  }

  const options = calculateSleepOptions(values);
  if (!api) return res.render('calculator', { q, options, errors });

  res.json({
    input: { wakeUpTime: wakeUpTime.trim(), fallAsleepMinutes: values.fallAsleepMinutes },
    result: { options },
    calculatedAt: new Date().toISOString()
  });
};
