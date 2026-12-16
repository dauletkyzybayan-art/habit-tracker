const service = require('../services/habits.service');
exports.list = async (req, res) => {
  const rows = await service.list(req.query);
  if (req.baseUrl === '/api') return res.json(rows);
  const { page = '1', limit = '5' } = req.query;
  if (
    ![page, limit].every(
      (v) => typeof v === 'string' && /^[1-9]\d{0,5}$/.test(v),
    )
  )
    throw Object.assign(new Error('Invalid page or limit.'), { status: 400 });
  const link = (n) =>
    '/habits?' + new URLSearchParams({ ...req.query, msg: '', page: n });
  const start = (page - 1) * limit;
  res.render('habits/list', {
    rows: rows.slice(start, start + Number(limit)),
    total: rows.length,
    query: req.query,
    prev: page > 1 && link(page - 1),
    next: start + Number(limit) < rows.length && link(Number(page) + 1),
  });
};
exports.show = (req, res) =>
  req.baseUrl === '/api'
    ? res.json(req.item)
    : res.render('habits/show', { h: req.item, msg: req.query.msg });
exports.form = (req, res) =>
  res.render('habits/form', {
    id: req.item?.id,
    h: req.item || { targetPerWeek: 7 },
    errors: {},
    message: '',
  });
exports.save = async (req, res) => {
  const habit = await service.save(req.validated, req.item?.id);
  res.redirect(
    303,
    '/habits/' + habit.id + '?msg=' + (req.item ? 'updated' : 'created'),
  );
};
exports.remove = async (req, res) => {
  await service.remove(req.item.id);
  res.redirect(303, '/habits?msg=deleted');
};
