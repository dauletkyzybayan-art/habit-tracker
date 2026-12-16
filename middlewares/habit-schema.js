const { categories, frequencies } = require('../services/habits.service');
module.exports = {
  name: { type: 'string', required: true, min: 2, max: 80 },
  frequency: { type: 'enum', required: true, values: frequencies },
  category: { type: 'enum', required: true, values: categories },
  targetPerWeek: { type: 'integer', required: true, min: 1, max: 7 },
  startDate: { type: 'date', required: true },
  archived: { type: 'boolean', required: true },
};
