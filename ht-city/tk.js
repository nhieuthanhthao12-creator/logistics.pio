// Đăng nhập và lưu dữ liệu. Dùng chung tài khoản với HT Sale (cùng khoá 'ht_token').
const TK = (() => {
  const API = 'https://ht-sale-api.htsale-logistics.workers.dev';
  let tk = ''; try { tk = localStorage.getItem('ht_token') || ''; } catch (e) {}
  const giu = t => { tk = t; try { t ? localStorage.setItem('ht_token', t) : localStorage.removeItem('ht_token'); } catch (e) {} };

  async function goi(duong, method = 'GET', body) {
    const r = await fetch(API + duong, { method, headers:{ ...(tk ? { authorization:'Bearer ' + tk } : {}), ...(body ? { 'content-type':'application/json' } : {}) }, body:body && JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) throw Object.assign(new Error(j.message || 'Lỗi'), { status:r.status });
    return j;
  }
  const hetPhien = e => { if (e.status === 401) { giu(''); location.reload(); } throw e; };

  // Đọc lỗi thì báo lỗi luôn, không trả giá trị mặc định, để khỏi ghi đè mất dữ liệu cũ
  async function doc(k, macDinh) {
    const { v } = await goi('/kho?k=' + encodeURIComponent(k)).catch(hetPhien);
    if (v !== null) return v;
    let cu = null; try { cu = localStorage.getItem('thitran:' + k); } catch (e) {}
    if (cu === null) return macDinh;
    const gt = JSON.parse(cu); await luu(k, gt); localStorage.removeItem('thitran:' + k);   // chuyển dữ liệu cũ trên máy lên tài khoản
    return gt;
  }
  async function luu(k, v) {
    try { await goi('/kho', 'POST', { k, v }).catch(hetPhien); }
    catch (e) { alert('Chưa lưu được. Kiểm tra mạng rồi thử lại.'); throw e; }
  }

  function form(loi) {
    return new Promise(xong => {
      const tao = (tag, o) => Object.assign(document.createElement(tag), o);
      const hop = tao('dialog', { id:'dang-nhap' });
      const e = tao('input', { type:'email', placeholder:'Email', autocomplete:'username', ariaLabel:'Email' });
      const m = tao('input', { type:'password', placeholder:'Mật khẩu', autocomplete:'current-password', ariaLabel:'Mật khẩu' });
      const bao = tao('p', { textContent:loi || '' });
      const nut = tao('button', { className:'chinh', textContent:'Vào thành phố' });
      const f = tao('form', {});
      f.append(tao('h2', { textContent:'🏙️ HT City' }), tao('small', { textContent:'Dùng email và mật khẩu HT Sale' }), e, m, nut, bao);
      f.onsubmit = async ev => {
        ev.preventDefault(); bao.textContent = 'Đang đăng nhập…'; giu('');
        try {
          const r = await goi('/login', 'POST', { email:e.value.trim(), password:m.value });
          giu(r.token); hop.dataset.xong = 1; hop.close(); hop.remove(); xong();
        } catch (x) { bao.textContent = x.status ? x.message : 'Không kết nối được. Kiểm tra mạng rồi thử lại.'; }
      };
      hop.oncancel = ev => ev.preventDefault();
      hop.onclose = () => { if (!hop.dataset.xong) hop.showModal(); };
      hop.append(f); document.body.append(hop); hop.showModal();
    });
  }
  async function canDangNhap() {
    if (!tk) return form();
    try { await goi('/me'); }
    catch (e) { if (e.status === 401) { giu(''); return form(); } return form('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); }
  }
  async function dangXuat() {
    try { await goi('/logout', 'POST'); } catch (e) {}
    giu(''); location.reload();
  }
  return { doc, luu, canDangNhap, dangXuat };
})();
