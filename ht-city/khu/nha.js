TT.dangKy({ id:'nha', ten:'Nhà', icon:'🏠', mau:'#e8694f', viTri:[150,150],
  ve(vung, { el, moKhu }) {
    const moTa = {
      'ben-cang':'HT Sale',
      'truong-hoc':'Lịch học · đang xây',
      'quan-tra':'Tiếng Trung · đang xây',
      'quan-ca-phe':'Đang sửa sang',
      'nhat-ky':'Sổ riêng của bà',
      'vuon':'Mục tiêu · đang xây'
    };
    const ds=TT.danhSach().filter(k=>k.id!=='nha').map(k=>{
      const nut=el('button',{className:'nha-diem',type:'button',onclick:()=>moKhu(k.id)},
        el('span',{className:'nha-icon',textContent:k.icon}),
        el('span',{className:'nha-diem-text'},el('b',{textContent:k.ten}),el('small',{textContent:moTa[k.id]||''})),
        el('span',{className:'nha-mui-ten',textContent:'›'}));
      nut.setAttribute('data-khu',k.id);
      return nut;
    });
    vung.append(el('p',{className:'nha-loi-chao',textContent:'Hôm nay bà muốn ghé đâu?'}),
      el('div',{className:'nha-grid'},...ds));
  }
});
