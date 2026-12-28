TT.dangKy({ id:'quan-tra', ten:'Quán trà', icon:'🏮', mau:'#c93d3d', viTri:[150,440],
  ve(vung, { el }) {
    vung.append(el('p', { textContent:'🚧 Khu đang xây. Dự kiến:' }),
      ...['Từ vựng tiếng Trung mỗi ngày (你好)','Chuỗi ngày học liên tục'].map(t => el('div', { className:'the', textContent:t })));
  }
});
