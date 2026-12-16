module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status =
    err.status ||
    { Duplicate: 409, BadQuery: 400, NotFound: 404 }[err.name] ||
    500;
  if (status >= 500) console.error(err.stack);
  const message = status >= 500 ? 'Unexpected server error.' : err.message;
  const errors =
    err.name === 'Duplicate' ? { name: message } : err.details || {};
  res.status(status);
  if (req.path.startsWith('/api/'))
    return res.json({
      error: status >= 500 ? 'ServerError' : err.name,
      message,
      details: err.details,
    });
  if (
    req.method === 'POST' &&
    [400, 409].includes(status) &&
    req.path.startsWith('/habits')
  )
    return res.render('habits/form', {
      id: req.item?.id,
      h: req.body || {},
      errors,
      message,
    });
  res.render('error', { status, message, errors });
};
