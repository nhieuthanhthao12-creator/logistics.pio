// Quán cà phê: để dành cho tính năng khác. Nhật ký đã chuyển sang khu/nhat-ky.js.
TT.dangKy({ id:'quan-ca-phe', ten:'Quán cà phê', icon:'☕', mau:'#b98247', viTri:[390,450],
  ve(vung, { el }) {
    vung.append(el('p', { textContent:'🚧 Quán đang sửa sang, sắp có món mới.' }));
  }
});
