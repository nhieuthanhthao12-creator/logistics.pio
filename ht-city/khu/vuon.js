TT.dangKy({ id:'vuon', ten:'Khu vườn', icon:'🌷', mau:'#f27ba5', viTri:[640,450],
  ve(vung, { el }) {
    vung.append(el('p', { textContent:'🚧 Khu đang xây. Dự kiến:' }),
      ...['Mỗi mục tiêu là một cái cây','Làm được việc thì cây lớn lên'].map(t => el('div', { className:'the', textContent:t })));
  }
});
