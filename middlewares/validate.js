function validDate(value) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  if (value.startsWith('0000')) return false;
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  // Reject dates like February 30 that JavaScript moves to March.
  return date.toISOString().slice(0, 10) === value;
}

function checkField(value, rule) {
  const { type, min, max } = rule;
  if (type === 'enum' && !rule.values.includes(value)) return 'Choose a listed option.';
  if (type === 'date' && !validDate(value)) return 'Enter a valid date.';
  if (type === 'boolean' && typeof value !== 'boolean') return 'Choose Yes or No.';
  if (type === 'string' && typeof value !== 'string') return 'Expected text.';
  if (type === 'integer' && !Number.isInteger(value)) return 'Enter a whole number.';
  if (type === 'number' && !Number.isFinite(value)) return 'Enter a number.';

  const size = type === 'string' ? value.length : value;
  if (size < min || size > max) {
    if (min === undefined) return 'Maximum: ' + max;
    if (max === undefined) return 'Minimum: ' + min;
    return 'Allowed range: ' + min + ' to ' + max + (type === 'string' ? ' characters.' : '.');
  }
}

function validate(schema) {
  return function checkForm(req, res, next) {
    const errors = {};
    const values = {};

    for (const field of Object.keys(schema)) {
      const rule = schema[field];
      let value = req.body?.[field];
      if (typeof value === 'string') value = value.trim();

      if (value == null || value === '') {
        if (rule.required) errors[field] = 'Required.';
        continue;
      }

      // Convert text from the HTML form before checking its type.
      if (rule.type === 'boolean') {
        if (value === 'true') value = true;
        if (value === 'false') value = false;
      }
      if (rule.type === 'integer' || rule.type === 'number') {
        if (typeof value === 'string') value = Number(value);
      }

      const message = checkField(value, rule);
      if (message) errors[field] = message;
      else values[field] = value;
    }

    if (Object.keys(errors).length > 0) {
      const error = new Error('Check the highlighted fields.');
      error.name = 'ValidationError';
      error.status = 400;
      error.details = errors;
      return next(error);
    }

    req.validated = values;
    next();
  };
}

module.exports = validate;
