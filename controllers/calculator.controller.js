const { validateInput } = require('../lib/validate');
const { calculateSleepOptions } = require('../lib/calculator');
module.exports = (req, res) => {
  const api = req.baseUrl === '/api';
  const q = req.query;
  if (!api && !Object.keys(q).length)
    return res.render('calculator', { q, options: [], errors: {} });
  const { values, errors } = validateInput({
    wakeUpTime: typeof q.wakeUpTime === 'string' ? q.wakeUpTime : '',
    fallAsleepMinutes:
      typeof q.fallAsleepMinutes === 'string'
        ? q.fallAsleepMinutes
        : q.fallAsleepMinutes === undefined
          ? ''
          : 'invalid',
  });
  if (Object.keys(errors).length) {
    if (!api)
      return res.status(400).render('calculator', { q, options: [], errors });
    throw Object.assign(new Error('Invalid sleep settings.'), {
      status: 400,
      name: 'ValidationError',
      details: errors,
    });
  }
  const options = calculateSleepOptions(values);
  if (api)
    return res.json({
      input: {
        wakeUpTime: q.wakeUpTime.trim(),
        fallAsleepMinutes: values.fallAsleepMinutes,
      },
      result: { options },
      calculatedAt: new Date().toISOString(),
    });
  res.render('calculator', { q, options, errors });
};
