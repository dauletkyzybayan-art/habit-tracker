const fs = require('node:fs/promises');
const file =
  process.env.HABITS_FILE ||
  require('node:path').join(__dirname, '../data/habits.json');
exports.all = async () => JSON.parse(await fs.readFile(file, 'utf8'));
// Serialize read-modify-write operations in this server process.
let queue = Promise.resolve();
exports.change = function (changeRows) {
  const task = queue.then(async () => {
    const rows = await exports.all();
    const result = changeRows(rows);
    await fs.writeFile(file + '.tmp', JSON.stringify(rows, null, 2));
    await fs.rename(file + '.tmp', file);
    return result;
  });
  queue = task.catch(() => {});
  return task;
};
