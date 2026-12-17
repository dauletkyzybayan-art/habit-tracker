module.exports = function notFound(req, res, next) {
  const error = new Error('Page or habit not found.');
  error.name = 'NotFound';
  error.status = 404;
  next(error);
};
