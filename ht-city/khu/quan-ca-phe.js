// Khu MẪU: có đọc, lưu, cộng điểm. Các khu khác làm theo cách này.
TT.dangKy({ id:'quan-ca-phe', ten:'Quán cà phê', icon:'☕', mau:'#b98247', viTri:[390,450],
  async ve(vung, { el, doc, luu, congDiem }) {
    let bai = await doc('bai', []);
    const o = el('textarea', { rows:3, placeholder:'Hôm nay của bạn thế nào?' }), bang = el('div');
    const veBang = () => bang.replaceChildren(...bai.map(b => el('div', { className:'the' },
      el('small', { textContent:b.luc }), el('div', { textContent:b.chu, style:'white-space:pre-wrap' }))));
    const dang = el('button', { className:'chinh', textContent:'Đăng (+10 ⭐)', onclick:async () => {
      const chu = o.value.trim(); if (!chu) return;
      dang.disabled = true;
      try {
        const moi = [{ chu, luc:new Date().toLocaleString('vi-VN') }, ...bai];
        await luu('bai', moi); bai = moi; o.value = ''; veBang(); await congDiem(10);
      } finally { dang.disabled = false; }
    }});
    veBang(); vung.append(o, dang, bang);
  }
});
