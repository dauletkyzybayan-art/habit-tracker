const repository = require('../models/habits.repository');
const { randomUUID } = require('node:crypto');

const categories = ['Health', 'Study', 'Personal', 'Fitness'];
const frequencies = ['daily', 'weekly'];
const sorts = ['name', 'startDate'];

function fail(name, message) {
  const error = new Error(message);
  error.name = name;
  throw error;
}

async function list(query) {
  const { q = '', category = '', sort = 'name', order = 'asc' } = query;

  if (typeof q !== 'string') fail('BadQuery', 'Enter one search term.');
  if (category && !categories.includes(category)) fail('BadQuery', 'Invalid category.');
  if (!sorts.includes(sort)) fail('BadQuery', 'Invalid sort field.');
  if (order !== 'asc' && order !== 'desc') fail('BadQuery', 'Invalid order.');

  let habits = await repository.all();
  if (category) habits = habits.filter(habit => habit.category === category);

  const search = q.trim().toLowerCase();
  if (search) {
    habits = habits.filter(habit =>
      habit.name.toLowerCase().includes(search) ||
      habit.category.toLowerCase().includes(search) ||
      habit.frequency.includes(search)
    );
  }

  habits.sort((a, b) => a[sort].localeCompare(b[sort]));
  if (order === 'desc') habits.reverse();
  return habits;
}

async function get(id) {
  const habits = await repository.all();
  return habits.find(habit => habit.id === id);
}

function checkName(habits, name, currentId) {
  for (const habit of habits) {
    if (habit.id === currentId) continue;
    if (habit.name.toLowerCase() === name.toLowerCase()) {
      fail('Duplicate', 'This habit name is already in use.');
    }
  }
}

function create(data) {
  return repository.change(habits => {
    checkName(habits, data.name);
    const now = new Date().toISOString();
    const habit = { ...data, id: randomUUID(), createdAt: now, updatedAt: now };
    habits.push(habit);
    return habit;
  });
}

function update(id, data) {
  return repository.change(habits => {
    const habit = habits.find(item => item.id === id);
    if (!habit) fail('NotFound', 'Habit not found.');
    checkName(habits, data.name, id);
    Object.assign(habit, data);
    habit.updatedAt = new Date().toISOString();
    return habit;
  });
}

function remove(id) {
  return repository.change(habits => {
    const index = habits.findIndex(habit => habit.id === id);
    if (index === -1) fail('NotFound', 'Habit not found.');
    habits.splice(index, 1);
  });
}

module.exports = { list, get, create, update, remove, categories, frequencies };
