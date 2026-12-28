TT.dangKy({ id:'truong-hoc', ten:'Trường học', icon:'🏫', mau:'#8a63b8', viTri:[390,150],
  ve(vung, { el }) {
    vung.append(el('p', { textContent:'🚧 Khu đang xây. Dự kiến:' }),
      ...['Lịch học văn bằng 2','Lịch thi và hạn nộp bài'].map(t => el('div', { className:'the', textContent:t })));
  }
});
