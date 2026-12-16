module.exports = require('express')
  .Router()
  .get('/', require('../controllers/calculator.controller'));
