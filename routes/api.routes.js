const router = require('express').Router();
const c = require('../controllers/habits.controller');
router.get('/habits', c.list);
router.get('/habits/:id', require('../middlewares/load-item'), c.show);
router.get('/calculate', require('../controllers/calculator.controller'));
module.exports = router;
