const service = require('../services/habits.service');
module.exports = async (req, res, next) => {
  req.item = await service.get(req.params.id);
  if (!req.item) return require('./not-found')(req, res, next);
  next();
};
