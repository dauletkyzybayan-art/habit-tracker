const router = require('express').Router();
const c = require('../controllers/habits.controller');
const load = require('../middlewares/load-item');
const check = require('../middlewares/validate')(
  require('../middlewares/habit-schema'),
);
router.get('/', c.list);
router.get('/new', c.form);
router.post('/', check, c.save);
router.get('/:id', load, c.show);
router.get('/:id/edit', load, c.form);
router.post('/:id', load, check, c.save);
router.post('/:id/delete', load, c.remove);
module.exports = router;
