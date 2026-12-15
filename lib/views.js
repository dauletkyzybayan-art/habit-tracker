const fs = require('node:fs/promises');
const path = require('node:path');

const studentName = 'Bayan Dauletkyzy';
const studentId = '253527';
const templateFile = path.join(__dirname, '..', 'public', 'index.html');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function page(title, content) {
  const template = await fs.readFile(templateFile, 'utf8');
  const student = escapeHtml(`${studentName} | Student ID ${studentId}`);

  return template
    .replaceAll('{{TITLE}}', () => escapeHtml(title))
    .replace('{{STUDENT}}', () => student)
    .replace('{{CONTENT}}', () => content);
}

function form(input = {}, errors = {}) {
  const wakeUpTime = escapeHtml(input.wakeUpTime ?? '');
  const minutes = escapeHtml(input.fallAsleepMinutes ?? '15');

  return page('Sleep Calculator', `
    <form action="/calculate" method="post">
      <p>
        <label for="wakeUpTime">Wake-up time</label>
        <input id="wakeUpTime" name="wakeUpTime" type="time"
               value="${wakeUpTime}" required>
        <span class="error">${escapeHtml(errors.wakeUpTime ?? '')}</span>
      </p>
      <p>
        <label for="fallAsleepMinutes">Minutes to fall asleep</label>
        <input id="fallAsleepMinutes" name="fallAsleepMinutes"
               type="number" min="0" max="120" step="1" value="${minutes}">
        <span class="error">${escapeHtml(errors.fallAsleepMinutes ?? '')}</span>
      </p>
      <button type="submit">Calculate</button>
    </form>
    <p><a href="/about">About</a></p>
  `);
}

function resultPage(entry) {
  const items = entry.result.options.map(option => `
    <li>
      <strong class="option">${option.cycles} cycles</strong>
      ${option.bedtime} (${option.sleepHours} hours)
    </li>
  `).join('');

  return page('Sleep options', `
    <p>Wake-up time: ${escapeHtml(entry.input.wakeUpTime)}</p>
    <p>Minutes to fall asleep: ${entry.input.fallAsleepMinutes}</p>
    <ul>${items}</ul>
    <p><a href="/">Calculate again</a></p>
    <p><a href="/history">Last 10 calculations</a></p>
  `);
}

function historyPage(entries) {
  if (entries.length === 0) {
    return page('Last 10 calculations', `
      <p>No calculations yet.</p>
      <a href="/">Back to the calculator</a>
    `);
  }

  const items = entries.map(entry => {
    const options = entry.result.options.map(option => `
      <li>${escapeHtml(option.cycles)} cycles: ${escapeHtml(option.bedtime)}</li>
    `).join('');

    return `
      <li>
        Wake-up: ${escapeHtml(entry.input.wakeUpTime)}.
        Time to fall asleep: ${escapeHtml(entry.input.fallAsleepMinutes)} min.
        <ul>${options}</ul>
      </li>
    `;
  }).join('');

  return page('Last 10 calculations', `
    <ol>${items}</ol>
    <a href="/">Back to the calculator</a>
  `);
}

function about() {
  return page('About', `
    <p>Variant 8: Habit Tracker</p>
    <p>${escapeHtml(studentName)} | Student ID ${escapeHtml(studentId)}</p>
    <p><a href="/">Back to the calculator</a></p>
  `);
}

module.exports = { page, form, resultPage, historyPage, about };