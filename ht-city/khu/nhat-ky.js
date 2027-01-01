// Sổ nhật ký: mặc định gấp lại, bấm vào từng ngày mới thấy chữ.
// Giữ nguyên khoá cũ 'quan-ca-phe:bai' để không mất bài đã viết.
TT.dangKy({ id:'nhat-ky', ten:'Nhật ký', icon:'📔', mau:'#8b5a3c',
  async ve(vung, { el, congDiem }) {
    vung.className = 'khu-nhat-ky';
    // Khoá màn hình: mỗi lần mở sổ đều hỏi mật khẩu. Chỉ lưu mã băm, không lưu mật khẩu.
    await new Promise(mo => {
      const o = el('input', { type:'password', placeholder:'Mật khẩu', autocomplete:'off' }), bao = el('small', { className:'sai' });
      o.setAttribute('aria-label', 'Mật khẩu mở nhật ký');
      const form = el('form', { className:'khoa', onsubmit:async e => {
        e.preventDefault();
        const bam = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(o.value)))].map(x => x.toString(16).padStart(2, '0')).join('');
        if (bam === '647107ea001c09e8d26a7e7592179f12e24ed0f8329cbadb87e21a29631116d3') { vung.replaceChildren(); mo(); }
        else { bao.textContent = 'Sai mật khẩu rồi nha.'; o.value = ''; o.focus(); }
      }}, el('p', { textContent:'🔒 Sổ riêng, nhập mật khẩu để mở.' }), o, el('button', { className:'chinh', textContent:'Mở sổ' }), bao);
      vung.append(form); o.focus();
    });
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
    const dang = el('button', { className:'chinh', textContent:'Viết vào sổ (+10 ⭐)', onclick:async () => {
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
