// Sổ nhật ký: mặc định gấp lại, bấm vào từng ngày mới thấy chữ.
// Giữ nguyên khoá cũ 'quan-ca-phe:bai' để không mất bài đã viết.
TT.dangKy({ id:'nhat-ky', ten:'Nhật ký', icon:'📔', mau:'#8b5a3c',
  async ve(vung, { el, congDiem }) {
    vung.className = 'khu-nhat-ky';
    let bai = await TK.doc('quan-ca-phe:bai', []);
    const o = el('textarea', { rows:6, placeholder:'Viết cho riêng mình…' });
    o.setAttribute('aria-label', 'Trang nhật ký mới');
    const so = el('div', { className:'so' });
    const veSo = () => {
      const theoNgay = new Map();
      bai.forEach(b => { const [gio, ngay] = String(b.luc).split(' '); const k = ngay || gio; if (!theoNgay.has(k)) theoNgay.set(k, []); theoNgay.get(k).push({ gio:ngay ? gio.slice(0, 5) : '', chu:b.chu }); });
      so.replaceChildren(...[...theoNgay].map(([ngay, ds]) => el('details', {},
        el('summary', {}, el('span', { textContent:ngay }), el('small', { textContent:ds.length + ' trang · 🔒' })),
        ...ds.map(t => el('div', { className:'trang' }, el('small', { textContent:t.gio }), el('p', { textContent:t.chu }))))));
    };
    const dang = el('button', { className:'chinh', textContent:'Cất vào sổ (+10 ⭐)', onclick:async () => {
      const chu = o.value.trim(); if (!chu) return;
      dang.disabled = true;
      try {
        const moi = [{ chu, luc:new Date().toLocaleString('vi-VN') }, ...bai];
        await TK.luu('quan-ca-phe:bai', moi); bai = moi; o.value = ''; veSo(); await congDiem(10);
      } finally { dang.disabled = false; }
    }});
    veSo(); vung.append(o, dang, so);
  }
});
