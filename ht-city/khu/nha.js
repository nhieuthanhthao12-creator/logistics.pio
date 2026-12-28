TT.dangKy({ id:'nha', ten:'Nhà', icon:'🏠', mau:'#e8694f', viTri:[150,150],
  ve(vung, { el, moKhu }) {
    vung.append(el('p', { textContent:'Chào bạn về nhà! Hôm nay muốn ghé đâu?' }),
      ...TT.danhSach().filter(k => k.id !== 'nha').map(k => el('button', { textContent:k.icon + ' ' + k.ten, onclick:() => moKhu(k.id), style:'margin:4px' })));
  }
});
