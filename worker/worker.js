// API của HT Sale: đăng nhập + lưu dữ liệu vào Cloudflare D1 (binding: DB)
const H = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization,content-type',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'access-control-max-age': '86400',
  'cache-control': 'no-store'
};
const tra = (o, status = 200) => Response.json(o, { status, headers: H });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const ngauNhien = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
async function bam(matKhau, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(matKhau), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256));
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      if (req.method === 'GET' && ['/', '/index.html'].includes(new URL(req.url).pathname)) return await trangWeb();
      return await xuLy(req, env);
    }
    catch (e) { console.error(e); return tra({ message: 'Lỗi máy chủ' }, 500); }
  }
};

// Trang web lấy từ GitHub (nhánh main), nên đẩy code lên GitHub là link này tự cập nhật
async function trangWeb() {
  const r = await fetch('https://raw.githubusercontent.com/nhieuthanhthao12-creator/logistics.pio/main/index.html', { cf: { cacheTtl: 60, cacheEverything: true } });
  if (!r.ok) return new Response('Chưa tải được trang web, thử lại sau ít phút.', { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return new Response(r.body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } });
}

async function xuLy(req, env) {
  const url = new URL(req.url), p = url.pathname, m = req.method, db = env.DB;
  const body = ['POST', 'PATCH'].includes(m) ? await req.json().catch(() => ({})) : {};

  if (p === '/login' && m === 'POST') {
    const truoc = Date.now() - 15 * 60000;
    const sai = await db.prepare('SELECT count(*) n FROM fails WHERE at>?').bind(truoc).first('n');
    if (sai >= 10) return tra({ message: 'Sai quá nhiều lần, thử lại sau 15 phút' }, 429);
    const u = await db.prepare('SELECT * FROM users WHERE email=?').bind(String(body.email || '').toLowerCase()).first();
    if (!u || (await bam(String(body.password || ''), u.salt)) !== u.pass) {
      await db.batch([db.prepare('DELETE FROM fails WHERE at<=?').bind(truoc), db.prepare('INSERT INTO fails VALUES(?)').bind(Date.now())]);
      return tra({ message: 'Sai email hoặc mật khẩu' }, 400);
    }
    const token = ngauNhien();
    await db.batch([
      db.prepare('DELETE FROM sessions WHERE expires<=?').bind(Date.now()),
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(token), u.id, Date.now() + 30 * 864e5)
    ]);
    return tra({ token, user: { email: u.email, user_metadata: JSON.parse(u.meta) } });
  }

  // tỷ giá bán ra Vietcombank theo ngày (dữ liệu công khai, không cần đăng nhập)
  if (p === '/tygia' && m === 'GET') return await tyGia(url.searchParams.get('date'));

  const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const ma = await sha(token);
  const u = token && await db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?').bind(ma, Date.now()).first();
  if (!u) return tra({ message: 'Chưa đăng nhập' }, 401);

  if (p === '/logout' && m === 'POST') {
    await db.prepare('DELETE FROM sessions WHERE token=?').bind(ma).run();
    return tra({});
  }
  if (p === '/me' && m === 'GET') return tra({ email: u.email, user_metadata: JSON.parse(u.meta) });
  if (p === '/me' && m === 'PATCH') {
    if (body.data) await db.prepare('UPDATE users SET meta=json_patch(meta,?) WHERE id=?').bind(JSON.stringify(body.data), u.id).run();
    if (body.password !== undefined) {
      if (typeof body.password !== 'string' || body.password.length < 8) return tra({ message: 'Mật khẩu quá ngắn' }, 400);
      const salt = ngauNhien();
      await db.batch([
        db.prepare('UPDATE users SET pass=?,salt=? WHERE id=?').bind(await bam(body.password, salt), salt, u.id),
        db.prepare('DELETE FROM sessions WHERE user_id=? AND token<>?').bind(u.id, ma)
      ]);
    }
    return tra({});
  }
  if (p === '/items' && m === 'GET') {
    const from = Math.max(0, +url.searchParams.get('from') || 0);
    const { results } = await db.prepare('SELECT id,data FROM items WHERE user_id=? ORDER BY id LIMIT 1000 OFFSET ?').bind(u.id, from).all();
    return tra(results.map(r => ({ id: r.id, data: JSON.parse(r.data) })));
  }
  if (p === '/items' && m === 'POST') {
    const rows = body.rows;
    if (!Array.isArray(rows) || rows.length > 500 || rows.some(r => !r || typeof r.id !== 'string' || typeof r.data !== 'object' || !r.data)) return tra({ message: 'Dữ liệu không hợp lệ' }, 400);
    const cau = db.prepare('INSERT INTO items(user_id,id,data) VALUES(?,?,?) ON CONFLICT(user_id,id) DO UPDATE SET data=excluded.data');
    if (rows.length) await db.batch(rows.map(r => cau.bind(u.id, r.id, JSON.stringify(r.data))));
    return tra({});
  }
  if (p === '/items' && m === 'DELETE') {
    await db.prepare('DELETE FROM items WHERE user_id=? AND id=?').bind(u.id, url.searchParams.get('id') || '').run();
    return tra({});
  }
  // kho dữ liệu của HT City: mỗi tài khoản một ngăn riêng
  if (p === '/kho' && m === 'GET') {
    const v = await db.prepare('SELECT v FROM kho WHERE user_id=? AND k=?').bind(u.id, url.searchParams.get('k') || '').first('v');
    return tra({ v: v === null ? null : JSON.parse(v) });
  }
  if (p === '/kho' && m === 'POST') {
    const v = JSON.stringify(body.v);
    if (typeof body.k !== 'string' || !body.k || body.k.length > 80 || v === undefined || v.length > 500000) return tra({ message: 'Dữ liệu không hợp lệ' }, 400);
    await db.prepare('INSERT INTO kho(user_id,k,v) VALUES(?,?,?) ON CONFLICT(user_id,k) DO UPDATE SET v=excluded.v').bind(u.id, body.k, v).run();
    return tra({});
  }
  return tra({ message: 'Không tìm thấy' }, 404);
}

async function tyGia(date) {
  const homNay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  const ngay = /^\d{4}-\d{2}-\d{2}$/.test(date || '') && date < homNay ? date : homNay;
  const r = await fetch('https://www.vietcombank.com.vn/api/exchangerates?date=' + ngay, { headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0' }, cf: { cacheTtl: 600, cacheEverything: true } });
  if (!r.ok) return tra({ message: 'Chưa lấy được tỷ giá Vietcombank' }, 502);
  const j = await r.json();
  const ban = ma => Number(((j.Data || j.data || []).find(x => (x.currencyCode || x.CurrencyCode) === ma) || {}).sell) || 0;
  const usd = ban('USD'), eur = ban('EUR');
  if (!usd || !eur) return tra({ message: 'Ngày này Vietcombank chưa có tỷ giá' }, 502);
  return tra({ ngay, usd, eur });
}
