module.exports = function logger(req, res, next) {
  const start = performance.now();

  // Log the final status after Express sends the response.
  res.on('finish', () => {
    const duration = performance.now() - start;
    console.log(req.method, req.originalUrl, res.statusCode, duration.toFixed(1), 'ms');
  });

  next();
};
