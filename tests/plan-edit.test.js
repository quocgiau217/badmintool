// Chỉnh trước các vòng dự kiến
const test = require('node:test');
const assert = require('node:assert');
const { loadApp, setup, roundIds } = require('./harness');

const N = n => Array.from({ length: n }, (_, i) => ({ name: 'P' + i, level: 1 + (i % 5) }));
function start(app, n = 10, settings = {}) {
  setup(app, N(n), { courts: 2, preview: 3, ...settings });
  app.generateRound(); app.ensurePlan();
  return app.S.session.plan;
}
// đổi 1 người trên sân 1 (vòng dự kiến thứ k) với người đầu tiên đang nghỉ
function swapWithRest(app, k) {
  const rd = app.S.session.plan[k], onCourt = rd.courts[0].a[0], resting = rd.resting[0];
  app.tapPlan(rd.no, { c: 0, t: 'a', i: 0 }); app.tapPlan(rd.no, { rest: 0 });
  return { no: rd.no, onCourt, resting };
}
const ids = app => new Set(app.activePlayers().map(p => p.id));
const valid = (app, rd) => { const r = roundIds(rd); return r.length === ids(app).size && r.every(id => ids(app).has(id)); };

test('đổi chỗ trong vòng dự kiến: vòng được đánh dấu đã chỉnh, vẫn đủ người', () => {
  const app = loadApp(); start(app);
  const { onCourt, resting } = swapWithRest(app, 0);
  const rd = app.S.session.plan[0];
  assert.ok(rd.edited);
  assert.strictEqual(rd.courts[0].a[0], resting);
  assert.ok(rd.resting.includes(onCourt));
  assert.ok(valid(app, rd));
  assert.strictEqual(app.S.session.plan.length, 3, 'các vòng sau được xếp bổ sung cho đủ');
});

test('vòng đã chỉnh được dùng khi bấm Xong vòng', () => {
  const app = loadApp(); start(app);
  swapWithRest(app, 0);
  const want = JSON.stringify(app.S.session.plan[0].courts.map(c => [c.a, c.b]));
  app.finishRound();
  assert.strictEqual(JSON.stringify(app.curRound().courts.map(c => [c.a, c.b])), want);
});

test('đổi chỗ ở vòng đang đánh hay có người đến muộn: vòng đã chỉnh vẫn giữ', () => {
  const app = loadApp(); start(app);
  swapWithRest(app, 1);
  const keep = JSON.stringify(app.S.session.plan[1].courts.map(c => [c.a, c.b]));
  app.tapSlot({ c: 0, t: 'a', i: 0 }); app.tapSlot({ c: 1, t: 'b', i: 1 }); // đổi chỗ vòng hiện tại
  app.ensurePlan();
  assert.strictEqual(JSON.stringify(app.S.session.plan[1].courts.map(c => [c.a, c.b])), keep);
  app.S.players.push({ id: 'late', name: 'Muộn', level: 3, active: true }); // có người đến
  app.ensurePlan();
  const rd = app.S.session.plan[1];
  assert.ok(rd.edited && rd.resting.includes('late'), 'người mới đến được cho vào nghỉ ở vòng đã chỉnh');
  assert.strictEqual(JSON.stringify(rd.courts.map(c => [c.a, c.b])), keep);
  app.S.session.plan.forEach(r => assert.ok(valid(app, r)));
});

test('người trên sân của vòng đã chỉnh về sớm: được thay bằng người đang nghỉ', () => {
  const app = loadApp(); start(app);
  const { resting } = swapWithRest(app, 0);
  app.S.players.find(p => p.id === resting).active = false;
  app.ensurePlan();
  const rd = app.S.session.plan[0];
  assert.ok(rd.edited);
  assert.ok(!roundIds(rd).includes(resting));
  assert.ok(valid(app, rd));
});

test('Xếp lại lịch bỏ hết phần đã chỉnh', () => {
  const app = loadApp(); start(app);
  swapWithRest(app, 0);
  app.replan();
  assert.ok(!app.S.session.plan.some(r => r.edited));
  assert.strictEqual(app.S.session.plan.length, 3);
});

test('đổi sang đánh đơn: vòng đã chỉnh không còn hợp lệ thì được xếp lại', () => {
  const app = loadApp(); start(app);
  swapWithRest(app, 0);
  app.S.settings.format = 'singles'; app.generateRound(); app.ensurePlan();
  app.S.session.plan.forEach(r => { assert.ok(!r.edited); r.courts.forEach(c => assert.strictEqual(c.a.length, 1)); });
});
