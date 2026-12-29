// Ô "Thị trường" chia dòng (Nhập/Xuất - Nước - Cảng - Ngày) và trang tra Mã cảng. Dữ liệu vẫn lưu dạng chữ như cũ.
(() => {
 const bo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
 let tai;
 const taiMa = () => tai || (tai = new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'macang.js?v=3'; s.onload = () => ok(window.MACANG); s.onerror = () => { tai = null; loi() }; document.head.append(s) }));
 const tenNuoc = (c, l) => { try { return new Intl.DisplayNames([l], { type: 'region' }).of(c) } catch (e) { return c } };
 const TAT = { jpn:'JP', nhat:'JP', japan:'JP', han:'KR', korea:'KR', china:'CN', 'trung quoc':'CN', taiwan:'TW', 'dai loan':'TW', thai:'TH', 'thai lan':'TH', my:'US', usa:'US', uc:'AU', anh:'GB', uk:'GB', uae:'AE', sing:'SG', duc:'DE', phap:'FR', y:'IT', italy:'IT', vn:'VN', viet:'VN', 'viet nam':'VN', india:'IN', 'an do':'IN', malaysia:'MY', indo:'ID', cam:'KH', 'ha lan':'NL', netherlands:'NL', mexico:'MX', 'dan mach':'DK' };
 const maNuoc = (t, M) => { const k = bo(t); if (!k) return ''; if (TAT[k]) return TAT[k]; const c = k.toUpperCase(); if (c.length === 2 && M[c]) return c; return Object.keys(M).find(c => bo(tenNuoc(c, 'vi')) === k || bo(tenNuoc(c, 'en')) === k) || '' };
 // loại: B cảng biển, A đường bay (mã LOCODE), D địa điểm, S sân bay (mã IATA)
 const LOAI = { B:'Cảng biển', A:'Đường bay', D:'Cảng / địa điểm', S:'Sân bay' };
 const gon = t => t.split(/\s+-\s+|,|\(/)[0].trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
 const dsCang = (M, c) => (M[c] || '').split(';').filter(Boolean).map(x => { const [ma, du, loai, ghi] = x.split('|'); return { ma, du, loai, ghi, ten: gon(loai === 'S' ? ghi || du : du) } });

 const catPhay = s => { const a = []; let d = 0, x = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if ((c === ',' || c === ';') && d <= 0) { a.push(x); x = '' } else x += c } a.push(x); return a.map(t => t.trim()).filter(Boolean) };
 const NGAY = /(?:\(\s*(T?\d{1,2}\/(?:\d{1,2}\/)?\d{2,4}|T?\d{1,2}\/\d{1,2})\s*\)|\s[-–]\s*(T?\d{1,2}\/(?:\d{1,2}\/)?\d{2,4}|T?\d{1,2}\/\d{1,2}))\s*$/i;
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
 // Chữ lưu / hiển thị:  "Nhập HCM\nCN - Ningbo, Shanghai - 10/12\nXuất HPH\nKR - Busan - 1/1"
 const VN = ['HCM', 'HPH', 'HCM/HPH'];
 const laVN = h => !h.cang && (!h.ngay || /^T/i.test(h.ngay)) && VN.includes(h.nuoc.trim().toUpperCase().replace(/\s/g, ''));
 // gom các dòng chữ thành 2 khối Nhập / Xuất (và khối chưa rõ nếu chữ cũ không ghi), cùng nước cùng ngày là một nhóm nhiều cảng
 function khoi(ds) {
  const k = { 'Nhập': { vn: '', nhom: [] }, 'Xuất': { vn: '', nhom: [] }, '': { vn: '', nhom: [] } };
  ds.forEach(h => {
   const b = k[h.xn];
   if (laVN(h) && !b.vn) { b.vn = h.nuoc.trim().toUpperCase().replace(/\s/g, ''); return }
   const g = h.cang && b.nhom.find(g => g.cang[0] && bo(g.nuoc) === bo(h.nuoc) && g.ngay === h.ngay);
   if (g) g.cang.push(h.cang); else b.nhom.push({ nuoc: h.nuoc, cang: [h.cang], ngay: h.ngay });
  });
  return k;
 }
 const viet = k => ['', 'Nhập', 'Xuất'].map(xn => {
  const dong = k[xn].nhom.map(g => [g.nuoc.trim(), g.cang.map(c => c.trim()).filter(Boolean).join(', ')].filter(Boolean)).map((a, i) => a.length ? a.concat(k[xn].nhom[i].ngay.trim() || []).join(' - ') : '').filter(Boolean);
  const dau = [xn, k[xn].vn].filter(Boolean).join(' ');
  if (!dong.length && !k[xn].vn) return '';
  return (k[xn].vn ? [dau, ...dong] : [(xn ? xn + ' ' : '') + dong[0], ...dong.slice(1)]).join('\n');
 }).filter(Boolean).join('\n');
 const ghep = ds => viet(khoi(ds));

 let so = 0;
 function gan(o) {
  if (!o) return;
  const nhan = o.closest('label') || o.parentElement, hop = el('div', { className: 'thitruong' });
  nhan.hidden = true; nhan.style.display = 'none';
  nhan.parentElement.append(hop);
  let M = null, k = khoi(tach(o.value));
  const luu = () => { o.value = viet(k) };
  const nut = (textContent, onclick, title) => el('button', { type: 'button', textContent, title: title || '', onclick });
  const nhom = (b, g) => {
   const id = 'cang' + (++so), dl = el('datalist', { id }), cot = el('div', { className: 'ttcang' });
   let cs = [];
   const nuoc = el('input', { value: g.nuoc, placeholder: 'Nước (CN, JPN…)' }), ngay = el('input', { value: g.ngay, placeholder: 'Ngày (10/12)' });
   const nap = () => { if (!M) return; cs = dsCang(M, maNuoc(nuoc.value, M)); dl.replaceChildren(...cs.filter((c, i) => cs.findIndex(x => x.ten === c.ten && (x.loai === 'S') === (c.loai === 'S')) === i).map(c => el('option', { value: c.ten, label: c.ma + (c.loai === 'S' ? ' · ' + c.du : c.loai === 'A' ? ' · đường bay' : '') }))) };
   const oCang = i => {
    const cang = el('input', { value: g.cang[i], placeholder: 'Cảng' }), ma = el('small');
    cang.setAttribute('list', id);
    const hien = () => { const t = bo(cang.value), c = cs.find(x => bo(x.ten) === t && (x.loai === 'B' || x.loai === 'D')) || cs.find(x => bo(x.ten) === t); ma.textContent = c ? c.ma : '' };
    cang.oninput = () => { g.cang[i] = cang.value; hien(); luu() };
    cang.onchange = () => { const c = cs.find(x => x.ma === cang.value.trim().toUpperCase()); if (c) { cang.value = g.cang[i] = c.ten; hien(); luu() } };
    hien();
    return el('div', {}, cang, ma);
   };
   const veCang = () => cot.replaceChildren(...g.cang.map((_, i) => oCang(i)), nut('➕ Thêm cảng', () => { g.cang.push(''); veCang() }), dl);
   nuoc.oninput = () => { g.nuoc = nuoc.value; nap(); luu() };
   nuoc.onchange = () => { const c = M && maNuoc(nuoc.value, M); if (c && nuoc.value.trim().length > 3) { nuoc.value = g.nuoc = c; luu() } veCang() };   // gõ China -> CN
   ngay.oninput = () => { g.ngay = ngay.value; luu() };
   nap(); veCang();
   return el('div', { className: 'ttdong' }, nuoc, cot, ngay, nut('✕', () => { b.nhom = b.nhom.filter(x => x !== g); luu(); ve() }, 'Xóa dòng'));
  };
  const o1 = xn => {
   const b = k[xn];
   if (!b.nhom.length) b.nhom.push({ nuoc: '', cang: [''], ngay: '' });
   const vn = el('select', {}, ...['', ...VN].map(v => el('option', { value: v, textContent: v || '— Cảng VN —' })));
   vn.value = b.vn; vn.onchange = () => { b.vn = vn.value; luu() };
   vn.setAttribute('aria-label', 'Cảng Việt Nam ' + xn);
   return el('div', { className: 'ttkhoi' }, el('div', { className: 'ttdau' }, el('b', { textContent: xn || 'Chưa rõ Nhập/Xuất' }), vn),
    ...b.nhom.map(g => nhom(b, g)), nut('➕ Thêm nước', () => { b.nhom.push({ nuoc: '', cang: [''], ngay: '' }); ve() }));
  };
  const ve = () => hop.replaceChildren(o1('Nhập'), o1('Xuất'), ...(k[''].vn || k[''].nhom.length ? [o1('')] : []));
  ve(); taiMa().then(m => { M = m; ve() }).catch(() => {});
 }

 function trang(v) {
  const tim = el('input', { placeholder: '🔎 Gõ mã, tên cảng hoặc tên nước (vd: JPNGO, Nagoya, Nhật)…' }), kq = el('div', { className: 'bang' }), bao = el('small', { textContent: 'Đang tải danh sách…' });
  v.append(el('div', { className: 'card' }, tim, bao), kq);
  taiMa().then(M => {
   const tat = Object.keys(M).flatMap(c => { const vi = tenNuoc(c, 'vi'), en = tenNuoc(c, 'en'); return dsCang(M, c).map(x => ({ ...x, nuoc: vi, k: bo([x.ma, x.du, x.loai === 'S' ? x.ghi : '', vi, en].join(' ')) })) });
   const ve = () => {
    const q = bo(tim.value).split(/\s+/).filter(Boolean);
    const a = q.length ? tat.filter(x => q.every(t => x.k.includes(t))) : [];
    a.sort((x, y) => (y.ma.toLowerCase() === q.join('')) - (x.ma.toLowerCase() === q.join('')) || (x.loai === 'A') - (y.loai === 'A'));
    bao.textContent = q.length ? a.length + ' kết quả' + (a.length > 200 ? ', hiện 200 đầu tiên' : '') : tat.length + ' mã: danh mục của bạn, bổ sung từ UN/LOCODE.';
    kq.hidden = !a.length;
    kq.replaceChildren(el('table', {}, el('tr', {}, ...['Mã', 'Cảng / địa điểm / sân bay', 'Nước', 'Loại', 'Lưu ý'].map(t => el('th', { textContent: t }))), ...a.slice(0, 200).map(x => el('tr', {}, ...[x.ma, x.du, x.nuoc, LOAI[x.loai], x.loai === 'S' ? (x.ghi ? 'TP: ' + x.ghi : '') : x.ghi].map(t => el('td', { textContent: t }))))));
   };
   tim.oninput = ve; ve();
  }).catch(() => { bao.textContent = 'Chưa tải được danh sách mã cảng. Thử tải lại trang.' });
 }
 window.ThiTruong = { gan, trang, tach, ghep };
})();
