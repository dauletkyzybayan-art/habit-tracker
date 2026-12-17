const service = require('../services/habits.service');

async function list(req, res) {
  const habits = await service.list(req.query);
  if (req.baseUrl === '/api') return res.json(habits);
  res.render('habits/list', { habits, query: req.query });
}

function show(req, res) {
  if (req.baseUrl === '/api') return res.json(req.item);
  res.render('habits/show', { habit: req.item, msg: req.query.msg });
}

function form(req, res) {
  res.render('habits/form', {
    id: req.item?.id,
    habit: req.item || { targetPerWeek: 7 },
    errors: {},
    message: ''
  });
}

async function create(req, res) {
  const habit = await service.create(req.validated);
  res.redirect(303, '/habits/' + habit.id + '?msg=created');
}

async function update(req, res) {
  const habit = await service.update(req.item.id, req.validated);
  res.redirect(303, '/habits/' + habit.id + '?msg=updated');
}

async function remove(req, res) {
  await service.remove(req.item.id);
  res.redirect(303, '/habits?msg=deleted');
}

module.exports = { list, show, form, create, update, remove };
