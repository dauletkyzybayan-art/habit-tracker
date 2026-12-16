const repo = require('../models/habits.repository');
const { randomUUID } = require('node:crypto');
const categories = ['Health', 'Study', 'Personal', 'Fitness'];
const frequencies = ['daily', 'weekly'];
const sorts = ['name', 'startDate', 'targetPerWeek'];
Object.assign(exports, { categories, frequencies, sorts });
function fail(name, message) {
  throw Object.assign(new Error(message), { name });
}
exports.list = async function ({
  q = '',
  frequency = '',
  category = '',
  sort = 'name',
  order = 'asc',
}) {
  if (
    typeof q !== 'string' ||
    !['', ...frequencies].includes(frequency) ||
    !['', ...categories].includes(category) ||
    !sorts.includes(sort) ||
    !['asc', 'desc'].includes(order)
  )
    fail('BadQuery', 'Check search, filters and sorting options.');
  const rows = await repo.all();
  return rows
    .filter(
      (h) =>
        (!frequency || h.frequency === frequency) &&
        (!category || h.category === category) &&
        [h.name, h.category, h.frequency].some((s) =>
          s.toLowerCase().includes(q.trim().toLowerCase()),
        ),
    )
    .sort(
      (a, b) =>
        String(a[sort]).localeCompare(String(b[sort]), 'en', {
          numeric: true,
        }) * (order === 'asc' ? 1 : -1),
    );
};
exports.get = async (id) => (await repo.all()).find((h) => h.id === id);
function index(rows, id) {
  const i = rows.findIndex((h) => h.id === id);
  if (i < 0) fail('NotFound', 'Habit not found.');
  return i;
}
exports.save = (data, id) =>
  repo.change((rows) => {
    if (
      rows.some(
        (h) => h.id !== id && h.name.toLowerCase() === data.name.toLowerCase(),
      )
    )
      fail('Duplicate', 'This habit name is already in use.');
    const now = new Date().toISOString();
    const i = id ? index(rows, id) : rows.length;
    const habit = {
      ...data,
      id: id || randomUUID(),
      createdAt: id ? rows[i].createdAt : now,
      updatedAt: now,
    };
    rows[i] = habit;
    return habit;
  });
exports.remove = (id) => repo.change((rows) => rows.splice(index(rows, id), 1));
