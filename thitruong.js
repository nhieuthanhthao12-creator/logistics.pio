// Ô "Thị trường" chia dòng (Nhập/Xuất - Nước - Cảng - Ngày) và trang tra Mã cảng. Dữ liệu vẫn lưu dạng chữ như cũ.
(() => {
 const bo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
 let tai;
 const taiMa = () => tai || (tai = new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'macang.js?v=2'; s.onload = () => ok(window.MACANG); s.onerror = () => { tai = null; loi() }; document.head.append(s) }));
 const tenNuoc = (c, l) => { try { return new Intl.DisplayNames([l], { type: 'region' }).of(c) } catch (e) { return c } };
 const TAT = { jpn:'JP', nhat:'JP', japan:'JP', han:'KR', korea:'KR', china:'CN', 'trung quoc':'CN', taiwan:'TW', 'dai loan':'TW', thai:'TH', 'thai lan':'TH', my:'US', usa:'US', uc:'AU', anh:'GB', uk:'GB', uae:'AE', sing:'SG', duc:'DE', phap:'FR', y:'IT', italy:'IT', vn:'VN', viet:'VN', 'viet nam':'VN', india:'IN', 'an do':'IN', malaysia:'MY', indo:'ID', cam:'KH', 'ha lan':'NL', netherlands:'NL', mexico:'MX', 'dan mach':'DK' };
 const maNuoc = (t, M) => { const k = bo(t); if (!k) return ''; if (TAT[k]) return TAT[k]; const c = k.toUpperCase(); if (c.length === 2 && M[c]) return c; return Object.keys(M).find(c => bo(tenNuoc(c, 'vi')) === k || bo(tenNuoc(c, 'en')) === k) || '' };
 // loại: B cảng biển, A đường bay (mã LOCODE), D địa điểm, S sân bay (mã IATA)
 const LOAI = { B:'Cảng biển', A:'Đường bay', D:'Địa điểm', S:'Sân bay' };
 const gon = t => t.split(/\s+-\s+|,|\(/)[0].trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
 const dsCang = (M, c) => (M[c] || '').split(';').filter(Boolean).map(x => { const [ma, du, loai, ghi] = x.split('|'); return { ma, du, loai, ghi, ten: gon(loai === 'S' ? ghi || du : du) } });

 const catPhay = s => { const a = []; let d = 0, x = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if ((c === ',' || c === ';') && d <= 0) { a.push(x); x = '' } else x += c } a.push(x); return a.map(t => t.trim()).filter(Boolean) };
 const NGAY = /(?:\(\s*(T?\d{1,2}\/(?:\d{1,2}\/)?\d{2,4}|T?\d{1,2}\/\d{1,2})\s*\)|\s[-–]\s*(\d{1,2}\/\d{1,2}(?:\/\d{4})?))\s*$/i;
 function tach(text) {
  const s = String(text || '').normalize('NFC').replace(/\(\s*(?:Nhập|Xuất)\s+(?=T\d)/giu, '(');
  const ra = [];
  s.split(/(?<!\(\s*)(?=(?:Nhập|Xuất)(?![\p{L}]))/iu).forEach(phan => {
   const m = phan.match(/^\s*(Nhập|Xuất)(?![\p{L}])[\s:]*/iu), xn = m ? (m[1].toLowerCase() === 'nhập' ? 'Nhập' : 'Xuất') : '', nhom = [];
   (m ? phan.slice(m[0].length) : phan).split('\n').forEach(dong => {
    const hang = []; let nuocTruoc = '', ngayDong = '';
    catPhay(dong).forEach(muc => {
     let ngay = ''; const n = muc.match(NGAY); if (n) { ngay = n[1] || n[2]; muc = muc.slice(0, n.index).trim(); ngayDong = ngay }
     if (!muc) return;
     let g = muc.match(/^(.+?)\s+[-–]\s+(.+)$/);
     if (g) { nuocTruoc = g[1]; hang.push({ xn, nuoc: g[1], cang: g[2], ngay }); return }
     g = muc.match(/^([^(]+?)\s*\(([^()]*)\)$/);
     if (g) { g[2].split(/[,\/]/).map(t => t.trim()).filter(Boolean).forEach(c => hang.push({ xn, nuoc: g[1], cang: c, ngay })); nuocTruoc = ''; return }
     hang.push(nuocTruoc ? { xn, nuoc: nuocTruoc, cang: muc, ngay } : { xn, nuoc: muc, cang: '', ngay });
    });
    hang.forEach(h => h.ngay = h.ngay || ngayDong); nhom.push(...hang);
   });
   const cuoi = nhom[nhom.length - 1]?.ngay || '';
   if (/^T/i.test(cuoi)) nhom.forEach(h => h.ngay = h.ngay || cuoi);
   ra.push(...nhom);
  });
  return ra;
 }
 // Cùng Nhập/Xuất, cùng nước, cùng ngày thì gom cảng vào một dòng: "TW - Taichung, Kaohsiung (11/9/2026)"
 const ghep = ds => ['', 'Nhập', 'Xuất'].map(xn => {
  const gom = [];
  ds.filter(h => h.xn === xn && (h.nuoc.trim() || h.cang.trim())).forEach(h => {
   const nuoc = h.nuoc.trim(), cang = h.cang.trim(), ngay = h.ngay.trim();
   const g = nuoc && cang && gom.find(g => g.cang && bo(g.nuoc) === bo(nuoc) && g.ngay === ngay);
   if (g) g.cang += ', ' + cang; else gom.push({ nuoc, cang, ngay });
  });
  return gom.map((h, i) => (i || !xn ? '' : xn + ' ') + [h.nuoc, h.cang].filter(Boolean).join(' - ') + (h.ngay ? ' (' + h.ngay + ')' : '')).join('\n');
 }).filter(Boolean).join('\n');

 let so = 0;
 function gan(o) {
  if (!o) return;
  const hop = el('div', { className: 'thitruong' }), khung = o.closest('label') || o.parentElement;
  khung.parentElement.append(hop);
  let ds = [], M = null;
  const viet = () => { o.value = ghep(ds) };
  const dong = h => {
   const id = 'cang' + (++so), dl = el('datalist', { id }), ma = el('small');
   const xn = el('select', {}, ...['Nhập', 'Xuất', ''].map(v => el('option', { value: v, textContent: v || '—' }))); xn.value = h.xn;
   const nuoc = el('input', { value: h.nuoc, placeholder: 'Nước (JPN, KR…)' }), cang = el('input', { value: h.cang, placeholder: 'Cảng' }), ngay = el('input', { value: h.ngay, placeholder: 'Ngày' });
   cang.setAttribute('list', id);
   let cs = [];
   const nap = () => { if (!M) return; cs = dsCang(M, maNuoc(nuoc.value, M)); dl.replaceChildren(...cs.map(c => el('option', { value: c.ten, label: c.ma + (c.loai === 'S' ? ' · ' + c.du : c.loai === 'A' ? ' · đường bay' : '') }))); hien() };
   const hien = () => { const k = bo(cang.value), c = ['B', 'D', 'A', 'S'].map(l => cs.find(x => bo(x.ten) === k && x.loai === l)).find(Boolean); ma.textContent = c ? c.ma : '' };
   xn.onchange = () => { h.xn = xn.value; viet() };
   nuoc.oninput = () => { h.nuoc = nuoc.value; nap(); viet() };
   cang.oninput = () => { h.cang = cang.value; hien(); viet() };
   cang.onchange = () => { const c = cs.find(x => x.ma === cang.value.trim().toUpperCase()); if (c) { cang.value = h.cang = c.ten; hien(); viet() } };
   ngay.oninput = () => { h.ngay = ngay.value; viet() };
   const xoa = el('button', { type: 'button', textContent: '✕', title: 'Xóa dòng', onclick: () => { ds = ds.filter(x => x !== h); viet(); ve() } });
   nap();
   return el('div', { className: 'ttdong' }, xn, nuoc, el('div', {}, cang, ma, dl), ngay, xoa);
  };
  const ve = () => hop.replaceChildren(el('small', { textContent: 'Thị trường: Nhập/Xuất · Nước · Cảng · Ngày' }), ...ds.map(dong),
   el('button', { type: 'button', textContent: '➕ Thêm dòng', onclick: () => { const t = ds[ds.length - 1]; ds.push({ xn: t ? t.xn : 'Nhập', nuoc: '', cang: '', ngay: '' }); ve() } }));
  const doc = () => { ds = tach(o.value); ve() };
  o.addEventListener('change', doc);
  doc(); taiMa().then(m => { M = m; ve() }).catch(() => {});
 }

 function trang(v) {
  const tim = el('input', { placeholder: '🔎 Gõ mã, tên cảng hoặc tên nước (vd: JPNGO, Nagoya, Nhật)…' }), kq = el('div', { className: 'bang' }), bao = el('small', { textContent: 'Đang tải danh sách…' });
  v.append(el('div', { className: 'card' }, tim, bao), kq);
  taiMa().then(M => {
   const tat = Object.keys(M).flatMap(c => { const vi = tenNuoc(c, 'vi'), en = tenNuoc(c, 'en'); return dsCang(M, c).map(x => ({ ...x, nuoc: vi, k: bo([x.ma, x.du, x.loai === 'S' ? x.ghi : '', vi, en].join(' ')) })) });
   const ve = () => {
    const q = bo(tim.value).split(/\s+/).filter(Boolean);
    const a = q.length ? tat.filter(x => q.every(t => x.k.includes(t))) : [];
    a.sort((x, y) => (y.ma.toLowerCase() === q.join('')) - (x.ma.toLowerCase() === q.join('')) || 'BSAD'.indexOf(x.loai) - 'BSAD'.indexOf(y.loai));
    bao.textContent = q.length ? a.length + ' kết quả' + (a.length > 200 ? ', hiện 200 đầu tiên' : '') : tat.length + ' mã: danh mục của bạn, bổ sung từ UN/LOCODE.';
    kq.hidden = !a.length;
    kq.replaceChildren(el('table', {}, el('tr', {}, ...['Mã', 'Cảng / địa điểm / sân bay', 'Nước', 'Loại', 'Lưu ý'].map(t => el('th', { textContent: t }))), ...a.slice(0, 200).map(x => el('tr', {}, ...[x.ma, x.du, x.nuoc, LOAI[x.loai], x.loai === 'S' ? (x.ghi ? 'TP: ' + x.ghi : '') : x.ghi].map(t => el('td', { textContent: t }))))));
   };
   tim.oninput = ve; ve();
  }).catch(() => { bao.textContent = 'Chưa tải được danh sách mã cảng. Thử tải lại trang.' });
 }
 window.ThiTruong = { gan, trang, tach, ghep };
})();
