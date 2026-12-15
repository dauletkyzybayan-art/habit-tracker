const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const dataFolder = path.join(__dirname, '..', 'data');
const historyFile = path.join(dataFolder, 'history.json');

let writeQueue = Promise.resolve();

async function readHistory() {
  try {
    const text = await fs.readFile(historyFile, 'utf8');
    const history = JSON.parse(text);

    if (!Array.isArray(history)) {
      throw new Error('History must be an array');
    }

    return history;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

async function writeHistory(history) {
  await fs.mkdir(dataFolder, { recursive: true });
  const temporaryFile = `${historyFile}.tmp`;

  await fs.writeFile(temporaryFile, JSON.stringify(history, null, 2), 'utf8');
  await fs.rename(temporaryFile, historyFile);
}

function queueWrite(write) {
  const operation = writeQueue.then(write);
  writeQueue = operation.catch(() => {});
  return operation;
}

function saveCalculation(input, result) {
  const entry = {
    id: randomUUID(),
    input,
    result,
    createdAt: new Date().toISOString()
  };

  return queueWrite(async () => {
    const history = await readHistory();
    history.push(entry);
    await writeHistory(history);
    return entry;
  });
}

function clearHistory() {
  return queueWrite(async () => {
    await readHistory();
    await writeHistory([]);
  });
}

module.exports = { readHistory, saveCalculation, clearHistory };