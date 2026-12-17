const router = require('express').Router();
const controller = require('../controllers/habits.controller');
router.get('/habits', controller.list);
router.get('/habits/:id', require('../middlewares/load-item'), controller.show);
router.get('/calculate', require('../controllers/calculator.controller'));
module.exports = router;
