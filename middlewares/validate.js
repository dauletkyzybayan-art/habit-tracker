module.exports = (schema) => (req, res, next) => {
  const errors = {},
    values = {};
  for (const [field, rule] of Object.entries(schema)) {
    let v = req.body?.[field];
    if (typeof v === 'string') v = v.trim();
    if (v == null || v === '') {
      if (rule.required) errors[field] = 'Required.';
      continue;
    }
    const { type, min, max } = rule;
    if (type === 'boolean') {
      if (![true, false, 'true', 'false'].includes(v))
        errors[field] = 'Choose Yes or No.';
      v = String(v) === 'true';
    } else if (type === 'integer' || type === 'number') {
      if (
        !['number', 'string'].includes(typeof v) ||
        !Number.isFinite(Number(v)) ||
        (type === 'integer' && !Number.isInteger(Number(v)))
      )
        errors[field] = 'Enter a valid ' + type + '.';
      v = Number(v);
    } else if (typeof v !== 'string') errors[field] = 'Expected text.';
    else if (type === 'enum' && !rule.values.includes(v))
      errors[field] = 'Choose a listed option.';
    else if (
      type === 'date' &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(v) ||
        v.startsWith('0000') ||
        isNaN(Date.parse(v)) ||
        new Date(v).toISOString().slice(0, 10) !== v)
    )
      errors[field] = 'Enter a valid date.';
    const size = type === 'string' ? v.length : v;
    if (!errors[field] && (size < min || size > max))
      errors[field] =
        'Allowed range: ' +
        (min ?? '−∞') +
        ' to ' +
        (max ?? '∞') +
        (type === 'string' ? ' characters.' : '.');
    values[field] = v;
  }
  if (Object.keys(errors).length)
    return next(
      Object.assign(new Error('Check the highlighted fields.'), {
        status: 400,
        name: 'ValidationError',
        details: errors,
      }),
    );
  req.validated = values;
  next();
};
