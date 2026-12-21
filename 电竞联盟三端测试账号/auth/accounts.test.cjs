'use strict';

// M2 · 账号权限回归（WB-02）
// 从项目目录运行：node --test auth/accounts.test.cjs
// 需要环境变量：STARTEAM_ROOT（计划第 1 节核定的只读源码根）
// 可选环境变量：STAR_M2_DIR（隔离测试数据根目录，默认使用系统临时目录）
// 仅在 127.0.0.1 随机端口和独立临时库运行；不读取短信凭据，不在日志中输出任何号码、验证码、登录码或令牌。

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = process.env.STARTEAM_ROOT;
for (const rel of ['server.js', 'phones.js', 'miniprogram/lib/engine.js']) {
  if (!root || !fs.existsSync(path.join(root, rel))) {
    throw new Error('请设置 STARTEAM_ROOT 为电竞联盟三端测试账号/PLAN.md 第 1 节核定的 StarTeam 源码根');
  }
}
const { createServer } = require(path.join(root, 'server.js'));
const baseDir = process.env.STAR_M2_DIR
  ? path.resolve(process.env.STAR_M2_DIR)
  : fs.mkdtempSync(path.join(os.tmpdir(), 'star-m2-'));
fs.mkdirSync(baseDir, { recursive: true, mode: 0o700 });

const OWNER_CODE = 'm2-internal-owner-code';
const synthPhone = seed => '1990000' + String(seed).padStart(4, '0');

function counter() {
  let count = 0;
  const wrap = fn => (...args) => { count++; return fn(...args); };
  return {
    eq: wrap(assert.equal),
    deep: wrap(assert.deepEqual),
    ok: wrap(assert.ok),
    match: wrap(assert.match),
    no: wrap((text, needle) => assert.ok(!String(text).includes(needle), '不应包含 ' + needle)),
    get value() { return count; }
  };
}

async function launch(t, name, { demo = false, sms = true } = {}) {
  const dir = fs.mkdtempSync(path.join(baseDir, name + '-'));
  const mailbox = new Map();
  const fresh = {};
  // 显式构造最小环境：不继承 STAR_SMS_URL / STAR_SMS_KEY / STAR_SAMPLE 等外部配置。
  const env = { STAR_DATA_DIR: dir, STAR_DEMO_DIR: dir, STAR_CODE_OWNER: OWNER_CODE };
  const sendSms = sms ? async ({ club, phone, code }) => { mailbox.set(club + '/' + phone, code); } : undefined;
  const server = createServer({ env, demo, sendSms, onCodes: values => Object.assign(fresh, values) });
  t.after(async () => { await new Promise(resolve => server.close(resolve)); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port + '/api/';

  async function api(route, { club = 'star', token, body, status = 200 } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (club) headers['X-Star-Club'] = club;
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(origin + route, {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await res.json();
    assert.equal(res.status, status, route + ' 预期 ' + status + ' 实际 ' + res.status + ' 摘录 ' + String(data.error || ''));
    return data;
  }
  const ownerLogin = () => api('platform/login', { club: '', body: { code: OWNER_CODE } });
  const otp = (club, phone, status = 200) => api('otp', { club, body: { phone }, status });
  const pin = (club, phone) => mailbox.get(club + '/' + phone);
  const phoneLogin = (club, phone, code, status = 200) => api('phone', { club, body: { phone, code }, status });
  const login = (club, role, code, status = 200) => api('login', { club, body: { role, code }, status });
  const versionOf = async (token, club = 'star') => (await api('state', { club, token })).state.version;
  return { dir, origin, api, ownerLogin, otp, pin, phoneLogin, login, fresh, server, versionOf };
}

async function makeClub(h, id, bps = 500) {
  const owner = (await h.ownerLogin()).token;
  await h.api('platform', {
    club: '', token: owner,
    body: { action: 'create', club: id, name: id + '电竞', bps, catalog: true }
  });
  return owner;
}

async function clubVersion(h, owner, id) {
  const overview = await h.api('platform', { club: '', token: owner });
  return overview.clubs.find(x => x.id === id).version;
}

async function authorizeManager(h, owner, club, phone) {
  const version = await clubVersion(h, owner, club);
  const result = await h.api('platform', {
    club: '', token: owner,
    body: { action: 'manager', club, version, phone }
  });
  return result.credentials.manager;
}

async function phoneAuth(h, club, phone) {
  const sent = await h.otp(club, phone);
  const code = h.pin(club, phone);
  assert.ok(code && /^\d{6}$/.test(code), '内存短信应有 6 位验证码');
  assert.equal(sent.demoCode, undefined, '普通模式不得回显演示码');
  const session = await h.phoneLogin(club, phone, code);
  return { code, session };
}

async function order(h, club, token, version, tag) {
  return h.api('action', {
    club, token,
    body: { version, action: 'create', payload: { qty: 1, serviceId: 's2', platformBps: 0, rate: 0, gameId: tag } }
  });
}

test('B1 环境与隔离：Node 24+、回环随机端口、独立临时库、不继承短信凭据', async t => {
  const c = counter();
  c.ok(Number(process.versions.node.split('.')[0]) >= 24, 'Node.js 24+');
  c.ok(fs.existsSync(path.join(root, 'server.js')), '外部源码 server.js 存在');
  c.ok(fs.existsSync(path.join(root, 'phones.js')), '外部源码 phones.js 存在');
  c.ok(fs.existsSync(path.join(root, 'miniprogram/lib/engine.js')), '共享订单引擎存在');

  const normal = await launch(t, 'b1-normal', { demo: false, sms: true });
  const demo = await launch(t, 'b1-demo', { demo: true, sms: false });
  const port = normal.server.address();
  c.eq(port.address, '127.0.0.1', '仅监听回环地址');
  c.ok(port.port > 0 && port.port !== 3197 && port.port !== 3188, '使用系统分配的空闲端口，不接管既有服务');
  c.deep((await normal.api('mode')), { demo: false }, '普通模式 /api/mode');
  c.deep((await demo.api('mode')), { demo: true }, '演示模式 /api/mode');
  c.ok(fs.existsSync(path.join(normal.dir, 'platform.sqlite')), '普通模式数据库写入独立目录');
  c.ok(fs.existsSync(path.join(demo.dir, 'demo.sqlite')), '演示模式数据库写入独立目录');
  c.ok(normal.dir.startsWith(baseDir) && demo.dir.startsWith(baseDir) && normal.dir !== demo.dir, '两实例目录独立且位于隔离根目录');
  c.eq(process.env.STAR_SMS_URL || '', '', '测试环境未继承短信网关地址');
  c.eq(process.env.STAR_SMS_KEY || '', '', '测试环境未继承短信密钥');
  t.diagnostic('B1 断言通过 ' + c.value + ' 项');
});

test('B2 验证码一次有效：错误码、已消费码、跨店码被拒；未接短信拒绝发码且无演示入口', async t => {
  const c = counter();
  const h = await launch(t, 'b2-sms', { demo: false, sms: true });
  const owner = await makeClub(h, 'star');
  await makeClub(h, 'ace');

  const phoneA = synthPhone(101);
  const masked = await authorizeManager(h, owner, 'star', phoneA);
  c.match(masked, /^199\*\*\*\*0101$/, '平台按手机号添加店长并回显脱敏号');

  const first = await phoneAuth(h, 'star', phoneA);
  c.eq(first.session.role, 'admin', '正确验证码建立店长会话');
  c.deep(first.session.state.identity.scopes, ['admin', 'boss'], '店长作用域包含 admin 与本人 boss');
  c.no(JSON.stringify(first.session), first.code, '公开响应不包含验证码');

  await h.otp('star', phoneA);
  const current = h.pin('star', phoneA);
  const wrong = String((Number(current) % 900000) + 100000);
  const bad = await h.phoneLogin('star', phoneA, wrong === current ? '000000' : wrong, 400);
  c.match(bad.error, /验证码不正确/, '错误验证码被拒绝');
  const success = await h.phoneLogin('star', phoneA, current);
  c.eq(success.role, 'admin', '一次错误尝试后当次正确验证码仍有效');
  const reused = await h.phoneLogin('star', phoneA, current, 400);
  c.match(reused.error, /请先获取有效验证码/, '已消费验证码不可复用');
  const oldCode = await h.phoneLogin('star', phoneA, first.code, 400);
  c.match(oldCode.error, /请先获取有效验证码/, '上一轮验证码不可复用');

  const phoneB = synthPhone(102);
  await h.otp('star', phoneB);
  const starCode = h.pin('star', phoneB);
  const cross = await h.phoneLogin('ace', phoneB, starCode, 400);
  c.match(cross.error, /请先获取有效验证码/, '跨店验证码不能在 ace 建立会话');
  c.ok(!(await h.api('state', { club: 'ace', token: first.session.token, status: 403 })).token, 'star 店长会话不能跨店读取 ace');

  // 即使进程中存在短信环境变量，隔离实例仍按显式 env 判定未接入短信。
  const saved = { url: process.env.STAR_SMS_URL, key: process.env.STAR_SMS_KEY };
  process.env.STAR_SMS_URL = 'https://sms.example.invalid/send';
  process.env.STAR_SMS_KEY = 'should-not-be-inherited';
  try {
    const bare = await launch(t, 'b2-no-sms', { demo: false, sms: false });
    await makeClub(bare, 'star');
    const denied = await bare.otp('star', synthPhone(103), 400);
    c.match(denied.error, /暂未接入短信服务/, '普通模式未接短信时明确拒绝发码');
    c.no(JSON.stringify(denied), 'demoCode', '拒绝响应不回显演示码');
    const quick = await bare.api('login', { body: { role: 'admin', code: '', demo: true }, status: 401 });
    c.match(quick.error, /登录码不正确/, '普通模式实际发送 demo:true 快捷登录请求仍被拒绝');
    c.ok(!quick.token, '快捷登录被拒响应不含会话令牌');
    const forced = await bare.api('phone', { body: { phone: synthPhone(103), code: '888888', demo: true }, status: 400 });
    c.eq(typeof forced.error, 'string', '携带 demo:true 的手机号登录仍被拒绝');
    const demoFlag = await bare.api('otp', { body: { phone: synthPhone(103), demo: true }, status: 400 });
    c.match(demoFlag.error, /暂未接入短信服务/, 'otp 携带 demo:true 仍拒绝发码');
  } finally {
    if (saved.url === undefined) delete process.env.STAR_SMS_URL; else process.env.STAR_SMS_URL = saved.url;
    if (saved.key === undefined) delete process.env.STAR_SMS_KEY; else process.env.STAR_SMS_KEY = saved.key;
  }
  t.diagnostic('B2 断言通过 ' + c.value + ' 项');
});

test('B3 矩阵角色限制：A/P/B 边界、跨店隔离、拒绝操作后业务状态不变', async t => {
  const c = counter();
  const h = await launch(t, 'b3-matrix', { demo: false, sms: true });
  const owner = await makeClub(h, 'star', 500);
  await makeClub(h, 'ace', 350);

  const phoneA = synthPhone(201), phoneP = synthPhone(202), phoneB = synthPhone(203);
  await authorizeManager(h, owner, 'star', phoneA);
  const a = (await phoneAuth(h, 'star', phoneA)).session;
  c.eq(a.role, 'admin', 'A 店长手机号登录得到 admin');

  const pAdded = await h.api('accounts', {
    token: a.token, body: { action: 'phone', kind: 'player', phone: phoneP, version: a.state.version }
  });
  const pRow = pAdded.state.members.find(x => x.phone === phoneP);
  c.ok(/^p\d+$/.test(pRow.player), 'A 授权 P 后生成打手编号');
  const p = (await phoneAuth(h, 'star', phoneP)).session;
  c.eq(p.role, pRow.player, 'P 手机号登录得到本人打手编号');
  c.deep(p.state.identity.scopes, [pRow.player, 'boss'], 'P 可切回本人老板端');

  const b = (await phoneAuth(h, 'star', phoneB)).session;
  c.eq(b.role, 'boss', 'B 未授权新号首次在 star 登录默认 boss');
  c.ok(/^b\d+$/.test(b.state.identity.scopes[0]) || b.state.accountName, 'B 具有老板身份信息');
  const bActor = b.state.accountName;

  const starBefore = await h.api('state', { token: a.token });

  // A 的边界：不能自改身份、不能访问平台或 ace 管理权
  const self = await h.api('accounts', {
    token: a.token, body: { action: 'phone', kind: 'player', phone: phoneA, version: starBefore.state.version }, status: 400
  });
  c.match(self.error, /不能修改自己的身份/, 'A 不能自改身份');
  await h.api('platform', { club: '', token: a.token, status: 403 });
  await h.api('state', { club: 'ace', token: a.token, status: 403 });
  c.ok(true, 'A 无平台管理权，且 star 会话访问 ace 被拒');

  // P 的边界：有打手权，不能授权成员或读取他人私有订单
  const pOnline = await h.api('action', { token: p.token, body: { version: await h.versionOf(p.token), action: 'online', payload: { online: true } } });
  c.eq(pOnline.state.players.find(x => x.id === pRow.player).online, true, 'P 可在 star 开启接单');
  await h.api('accounts', { token: p.token, body: { action: 'phone', kind: 'buyer', phone: synthPhone(204), version: pOnline.state.version }, status: 403 });
  await h.api('action', { token: p.token, body: { version: pOnline.state.version, action: 'shop', payload: { rate: 1 } }, status: 400 });
  c.ok(true, 'P 调账号管理 403，改店铺配置 400');
  const afterAdminDenials = await h.api('state', { token: a.token });
  c.eq(JSON.stringify({ members: afterAdminDenials.state.members, orders: afterAdminDenials.state.orders }), JSON.stringify({ members: starBefore.state.members, orders: starBefore.state.orders }), 'A/P 拒绝操作后成员与订单不变');
  c.eq(afterAdminDenials.state.version, starBefore.state.version + 1, '版本仅因 P 合法开启接单递增一次');

  // B 下单并核验私有订单与角色限制
  const created = await order(h, 'star', b.token, await h.versionOf(b.token), 'PRIVATE-B3-GAMEID');
  const orderId = created.state.orders[0].id;
  c.eq(created.state.orders[0].buyer, bActor, 'B 私有订单归属本人');
  const afterOrderView = await h.api('state', { token: a.token });
  const snapshotAfterOrder = JSON.stringify({ version: afterOrderView.state.version, members: afterOrderView.state.members, orders: afterOrderView.state.orders });
  const ledgerBefore = (await h.api('platform', { club: '', token: owner })).orders.length;
  const pView = await h.api('state', { token: p.token });
  c.no(JSON.stringify(pView.state.orders), 'PRIVATE-B3-GAMEID', 'P 视图不泄露 B 的私有游戏 ID');
  const aAsBoss = await h.api('identity', { token: a.token, body: { role: 'boss' } });
  c.no(JSON.stringify(aAsBoss.state.orders), 'PRIVATE-B3-GAMEID', 'A 切回本人老板端仍看不到 B 的私有订单');
  await h.api('accounts', { token: b.token, body: { action: 'phone', kind: 'player', phone: phoneP, version: created.state.version }, status: 403 });
  await h.api('action', { token: b.token, body: { version: created.state.version, action: 'online', payload: { online: true } }, status: 400 });
  c.ok(true, 'B 调账号管理 403，不能以打手身份开启接单');
  await h.api('action', { token: b.token, body: { version: created.state.version, action: 'accept', payload: { id: orderId } }, status: 400 });
  c.ok(true, 'B 不能接单');

  // 跨店：P 的号码在 ace 未授权，首登仅得老板身份；star 会话不能读 ace 私有数据
  const aceP = (await phoneAuth(h, 'ace', phoneP)).session;
  c.eq(aceP.role, 'boss', 'P 号码在未授权的 ace 首登只得到 boss');
  c.deep(aceP.state.identity.scopes, ['boss'], 'ace 首登不含打手或店长作用域');
  await h.api('state', { club: 'ace', token: p.token, status: 403 });
  await h.api('state', { club: 'ace', token: b.token, status: 403 });
  c.ok(true, 'star 的 P/B 会话均不能访问 ace 私有数据');

  const aFresh = (await phoneAuth(h, 'star', phoneA)).session;
  const starAfter = await h.api('state', { token: aFresh.token });
  const ledgerAfter = (await h.api('platform', { club: '', token: owner })).orders.length;
  c.eq(JSON.stringify({ version: starAfter.state.version, members: starAfter.state.members, orders: starAfter.state.orders }), snapshotAfterOrder, 'B/跨店拒绝操作后 star 成员、订单与版本不变');
  c.eq(ledgerAfter, ledgerBefore, '拒绝操作后平台流水不变');

  // P 打手越权：P 不能确认他人（B）的待验收订单；拒绝后成员、订单与账目不变
  const pAccepted = await h.api('action', {
    token: p.token, body: { version: await h.versionOf(p.token), action: 'accept', payload: { id: orderId } }
  });
  c.eq(pAccepted.state.orders.find(o => o.id === orderId).status, 'active', 'P 接单后 B 的订单进入服务中');
  const pFinished = await h.api('action', {
    token: p.token, body: { version: pAccepted.state.version, action: 'finish', payload: { id: orderId, proof: '提交待验收' } }
  });
  c.eq(pFinished.state.orders.find(o => o.id === orderId).status, 'review', 'P 提交完单后订单进入待验收');
  const beforeDeny = await h.api('state', { token: aFresh.token });
  const ledgerBeforeDeny = (await h.api('platform', { club: '', token: owner })).orders.length;
  const pConfirm = await h.api('action', {
    token: p.token, body: { version: pFinished.state.version, action: 'confirm', payload: { id: orderId } }, status: 400
  });
  c.match(pConfirm.error, /当前身份无法操作这笔订单/, 'P 确认 B 的待验收订单被拒绝');
  const afterDeny = await h.api('state', { token: aFresh.token });
  c.eq(afterDeny.state.orders.find(o => o.id === orderId).status, 'review', 'P 越权确认被拒后订单仍为待验收');
  c.eq(
    JSON.stringify({ version: afterDeny.state.version, members: afterDeny.state.members, orders: afterDeny.state.orders }),
    JSON.stringify({ version: beforeDeny.state.version, members: beforeDeny.state.members, orders: beforeDeny.state.orders }),
    'P 越权确认被拒后成员、订单与版本不变'
  );
  const ledgerAfterDeny = (await h.api('platform', { club: '', token: owner })).orders.length;
  c.eq(ledgerAfterDeny, ledgerBeforeDeny, 'P 越权确认被拒后平台流水与账目不变');
  t.diagnostic('B3 断言通过 ' + c.value + ' 项');
});

test('B4 改权失效与旧码绑定：原会话失效、未完单阻断降权、旧打手编号与历史保留', async t => {
  const c = counter();

  // 案例一：改权后原会话失效，重新登录获新权限，原老板订单仍归本人
  const h1 = await launch(t, 'b4-reauthorize', { demo: false, sms: true });
  const owner1 = await makeClub(h1, 'star');
  const phoneA = synthPhone(301), phoneB = synthPhone(302);
  await authorizeManager(h1, owner1, 'star', phoneA);
  const a1 = (await phoneAuth(h1, 'star', phoneA)).session;
  const bFirst = (await phoneAuth(h1, 'star', phoneB)).session;
  const create1 = await order(h1, 'star', bFirst.token, await h1.versionOf(bFirst.token), 'PRIVATE-B4-KEEP');
  const keepId = create1.state.orders[0].id;
  const bBuyerId = create1.state.orders[0].buyerId;
  c.ok(/^b\d+$/.test(bBuyerId), '下单时锁定 B 的老板账号编号');

  const changed = await h1.api('accounts', {
    token: a1.token, body: { action: 'phone', kind: 'player', phone: phoneB, version: create1.state.version }
  });
  const bPlayer = changed.state.members.find(x => x.phone === phoneB).player;
  await h1.api('state', { token: bFirst.token, status: 401 });
  c.ok(/^p\d+$/.test(bPlayer), '改权后重新登录前已生成打手编号');
  const bAsPlayer = (await phoneAuth(h1, 'star', phoneB)).session;
  c.eq(bAsPlayer.role, bPlayer, '重新登录获得新打手权限');
  const bBack = await h1.api('identity', { token: bAsPlayer.token, body: { role: 'boss' } });
  c.eq(bBack.state.orders[0].id, keepId, '切回本人老板端后原订单仍归本人');
  c.eq(bBack.state.orders[0].buyerId, bBuyerId, '原订单归属账号未变');
  c.ok(bBack.state.orders[0].gameId === 'PRIVATE-B4-KEEP', '本人仍可查看原订单私有信息');

  // 案例二：打手有未完订单时降权失败；完单后降权成功
  const h2 = await launch(t, 'b4-downgrade', { demo: false, sms: true });
  const owner2 = await makeClub(h2, 'star');
  const a2Phone = synthPhone(303), p2Phone = synthPhone(304), b2Phone = synthPhone(305);
  await authorizeManager(h2, owner2, 'star', a2Phone);
  const a2 = (await phoneAuth(h2, 'star', a2Phone)).session;
  const addedP = await h2.api('accounts', {
    token: a2.token, body: { action: 'phone', kind: 'player', phone: p2Phone, version: a2.state.version }
  });
  const p2Actor = addedP.state.members.find(x => x.phone === p2Phone).player;
  const p2 = (await phoneAuth(h2, 'star', p2Phone)).session;
  const b2 = (await phoneAuth(h2, 'star', b2Phone)).session;
  await h2.api('action', { token: p2.token, body: { version: await h2.versionOf(p2.token), action: 'online', payload: { online: true } } });
  const created2 = await order(h2, 'star', b2.token, await h2.versionOf(b2.token), 'PRIVATE-B4-UNFINISHED');
  const order2 = created2.state.orders[0].id;
  const accepted = await h2.api('action', { token: p2.token, body: { version: created2.state.version, action: 'accept', payload: { id: order2 } } });
  c.eq(accepted.state.orders[0].status, 'active', 'P 已接单，存在未完订单');

  const blocked = await h2.api('accounts', {
    token: a2.token, body: { action: 'phone', kind: 'buyer', phone: p2Phone, version: accepted.state.version }, status: 400
  });
  c.match(blocked.error, /请先处理该打手的未完订单/, '有未完订单时降权失败');
  const stillPlayer = await h2.api('state', { token: p2.token });
  c.eq(stillPlayer.role, p2Actor, '降权失败后原会话与打手权限保留');
  c.eq(stillPlayer.state.orders[0].status, 'active', '降权失败不改变订单状态');

  const finished = await h2.api('action', { token: p2.token, body: { version: stillPlayer.state.version, action: 'finish', payload: { id: order2, proof: '完成验证' } } });
  await h2.api('action', { token: b2.token, body: { version: finished.state.version, action: 'confirm', payload: { id: order2 } } });
  const afterDone = await h2.api('state', { token: a2.token });
  const okDown = await h2.api('accounts', {
    token: a2.token, body: { action: 'phone', kind: 'buyer', phone: p2Phone, version: afterDone.state.version }
  });
  c.ok(okDown.state.members.some(x => x.phone === p2Phone), '完单后降权成功，成员绑定保留');
  await h2.api('state', { token: p2.token, status: 401 });
  c.ok(true, '降权后原打手会话失效');
  const p2Boss = (await phoneAuth(h2, 'star', p2Phone)).session;
  c.eq(p2Boss.role, 'boss', '降权后重新登录得到 boss');

  // 案例三：绑定旧打手后成员编号与历史保留，旧登录码失效
  const h3 = await launch(t, 'b4-bind-legacy', { demo: false, sms: true });
  const owner3 = await makeClub(h3, 'star');
  const a3Phone = synthPhone(306), legacyPhone = synthPhone(307), b3Phone = synthPhone(308);
  await authorizeManager(h3, owner3, 'star', a3Phone);
  const a3 = (await phoneAuth(h3, 'star', a3Phone)).session;
  const b3 = (await phoneAuth(h3, 'star', b3Phone)).session;
  const legacy = await h3.api('accounts', {
    token: a3.token, body: { action: 'add', kind: 'player', name: '原打手甲', version: await h3.versionOf(a3.token) }
  });
  const oldActor = legacy.actor, oldCode = legacy.code;
  const legacyLogin = await h3.login('star', oldActor, oldCode);
  c.eq(legacyLogin.role, oldActor, '绑定前旧登录码可登录');
  const loggedIn = await h3.api('action', { token: legacyLogin.token, body: { version: await h3.versionOf(legacyLogin.token), action: 'online', payload: { online: true } } });
  const b3Order = await order(h3, 'star', b3.token, await h3.versionOf(b3.token), 'PRIVATE-B4-HISTORY');
  const histId = b3Order.state.orders[0].id;
  const accepted3 = await h3.api('action', { token: legacyLogin.token, body: { version: b3Order.state.version, action: 'accept', payload: { id: histId } } });
  const fin = await h3.api('action', { token: legacyLogin.token, body: { version: accepted3.state.version, action: 'finish', payload: { id: histId, proof: '历史留存' } } });
  const done = await h3.api('action', { token: b3.token, body: { version: fin.state.version, action: 'confirm', payload: { id: histId } } });
  c.eq(done.state.orders[0].status, 'done', '旧打手完成历史订单');

  const bound = await h3.api('accounts', {
    token: a3.token, body: { action: 'phone', kind: 'player', phone: legacyPhone, bind: oldActor, version: done.state.version }
  });
  c.eq(bound.state.members.find(x => x.phone === legacyPhone).player, oldActor, '旧打手编号绑定新手机号');
  await h3.login('star', oldActor, oldCode, 401);
  c.ok(true, '绑定后旧登录码失效');
  const rebound = (await phoneAuth(h3, 'star', legacyPhone)).session;
  c.eq(rebound.role, oldActor, '新手机号登录仍取得原打手编号');
  c.ok(rebound.state.players.some(x => x.id === oldActor && x.name === '原打手甲'), '原成员资料保留');
  c.ok(rebound.state.orders.some(x => x.id === histId && x.status === 'done'), '原订单历史保留');
  t.diagnostic('B4 断言通过 ' + c.value + ' 项');
});
