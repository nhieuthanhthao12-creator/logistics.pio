// Trang HT City: lấy file từ GitHub (nhánh main). /sale/ là trang HT Sale, cùng địa chỉ nên chung đăng nhập.
const GOC = 'https://raw.githubusercontent.com/nhieuthanhthao12-creator/logistics.pio/main/';
const KIEU = { html:'text/html', js:'text/javascript', css:'text/css' };

export default {
  async fetch(req) {
    let p = new URL(req.url).pathname;
    if (p === '/sale') return Response.redirect(new URL('/sale/', req.url), 302);
    if (p === '/') p = '/index.html';
    const duoi = p.split('.').pop();
    const file = p === '/sale/' ? 'index.html' : 'ht-city' + p;
    if (p !== '/sale/' && (!/^\/(khu\/)?[a-z0-9-]+\.(html|js|css)$/.test(p))) return new Response('Không tìm thấy', { status: 404 });
    const r = await fetch(GOC + file, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!r.ok) return new Response('Chưa tải được trang, thử lại sau ít phút.', { status: 502, headers: { 'content-type':'text/plain; charset=utf-8' } });
    return new Response(r.body, { headers: { 'content-type': KIEU[p === '/sale/' ? 'html' : duoi] + '; charset=utf-8', 'cache-control':'no-cache' } });
  }
};
