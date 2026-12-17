const router = require('express').Router();
const controller = require('../controllers/habits.controller');
const loadItem = require('../middlewares/load-item');
const validate = require('../middlewares/validate');
const schema = require('../middlewares/habit-schema');

const checkHabit = validate(schema);

router.get('/', controller.list);
router.get('/new', controller.form);
router.post('/', checkHabit, controller.create);

router.get('/:id', loadItem, controller.show);
router.get('/:id/edit', loadItem, controller.form);
router.post('/:id', loadItem, checkHabit, controller.update);
router.post('/:id/delete', loadItem, controller.remove);

module.exports = router;
