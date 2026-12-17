module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  if (err.name === 'BadQuery') status = 400;
  if (err.name === 'NotFound') status = 404;
  if (err.name === 'Duplicate') status = 409;

  let message = err.message;
  let error = err.name;
  if (status >= 500) {
    console.error(err.stack);
    message = 'Unexpected server error.';
    error = 'ServerError';
  }

  res.status(status);
  if (req.path.startsWith('/api/')) {
    return res.json({ error, message, details: err.details });
  }

  // Keep the user's input on the same form.
  const habitForm = req.method === 'POST' && req.path.startsWith('/habits');
  if (habitForm && (status === 400 || status === 409)) {
    const errors = err.details || {};
    if (status === 409) errors.name = message;
    return res.render('habits/form', {
      id: req.item?.id,
      habit: req.body || {},
      errors,
      message
    });
  }

  res.render('error', { status, message });
};
