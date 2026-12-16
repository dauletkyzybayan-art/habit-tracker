module.exports = (req, res, next) =>
  next(
    Object.assign(new Error('Page or habit not found.'), {
      name: 'NotFound',
      status: 404,
    }),
  );
