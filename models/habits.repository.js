const fs = require('node:fs/promises');
const file = process.env.HABITS_FILE || __dirname + '/../data/habits.json';

async function all() {
  const text = await fs.readFile(file, 'utf8');
  return JSON.parse(text);
}

// Only one request changes the JSON file at a time.
let queue = Promise.resolve();

function change(edit) {
  const task = queue.then(async () => {
    const habits = await all();
    const result = edit(habits);
    await fs.writeFile(file + '.tmp', JSON.stringify(habits, null, 2));
    await fs.rename(file + '.tmp', file);
    return result;
  });

  // A failed request must not block the next one.
  queue = task.catch(() => {});
  return task;
}

module.exports = { all, change };
