const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const dir = fs.mkdtempSync(
  require('node:path').join(require('node:os').tmpdir(), 'habits-'),
);
process.env.HABITS_FILE = dir + '/data.json';
fs.copyFileSync(__dirname + '/../data/habits.json', process.env.HABITS_FILE);
after(() => fs.rmSync(dir, { recursive: true, force: true }));
const request = require('supertest')(require('../app'));
const path = '/api/habits';
const valid = {
  name: '<script>alert(1)</script>',
  frequency: 'weekly',
  targetPerWeek: 3,
  category: 'Study',
  startDate: '2026-12-16',
  archived: 'false',
};
test('list returns an array', async () =>
  assert.ok(Array.isArray((await request.get(path).expect(200)).body)));
test('search and filters ignore case in text', async () => {
  const { body } = await request
    .get(path + '?q=STUDY&category=Study&frequency=daily')
    .expect(200);
  assert.ok(
    body.every((h) => h.category === 'Study' && h.frequency === 'daily'),
  );
});
test('invalid sort and order', async () => {
  for (const q of ['sort=id', 'order=up', 'category=unknown'])
    await request.get(path + '?' + q).expect(400);
});
test('missing habit and route return JSON', async () => {
  for (const url of [path + '/missing', '/api/missing'])
    assert.equal((await request.get(url).expect(404)).body.error, 'NotFound');
});
test('calculator retains A1 result', async () =>
  assert.equal(
    (await request.get('/api/calculate?wakeUpTime=07:00').expect(200)).body
      .result.options[1].bedtime,
    '23:15',
  ));
test('calculator rejects invalid time', async () => {
  await request.get('/api/calculate?wakeUpTime=25:00').expect(400);
});
test('validator collects errors and preserves entered name', async () => {
  await request
    .post('/habits')
    .type('form')
    .send({ ...valid, name: 'X', targetPerWeek: 9, startDate: '2026-02-30' })
    .expect(400)
    .expect(/value="X"/)
    .expect(/2 to 80/)
    .expect(/1 to 7/)
    .expect(/valid date/);
});
test('create, escape, read, reject duplicate, edit and delete', async () => {
  const create = await request
    .post('/habits')
    .type('form')
    .send(valid)
    .expect(303);
  const url = create.headers.location.split('?')[0];
  await request
    .get(url)
    .expect(200)
    .expect(/&lt;script&gt;/);
  const { body } = await request.get('/api' + url).expect(200);
  assert.equal(body.archived, false);
  assert.equal(body.name, valid.name);
  await request
    .post('/habits')
    .send({ ...valid, name: valid.name.toUpperCase() })
    .expect(409);
  await request.get(url + '/edit').expect(200);
  await request
    .post(url)
    .send({ ...valid, targetPerWeek: 0 })
    .expect(400);
  await request
    .post(url)
    .send({ ...valid, targetPerWeek: 5 })
    .expect(303);
  assert.equal((await request.get('/api' + url)).body.targetPerWeek, 5);
  await request.post(url + '/delete').expect(303);
  await request.get(url).expect(404);
});
