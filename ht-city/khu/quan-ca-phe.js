// Quán cà phê: các "Phố" học hỏi. Bấm thì mở ngay trong game như HT Sale.
const PHO_CA_PHE = [
  ['🀄', 'Phố Hán Ngữ', 'https://choi.phohanngu.workers.dev/'],
  ['💰', 'Phố Làm Giàu', 'https://photaulamgiau.prepedu.com/'],
  ['🍊', 'Phố The Mandarin', 'https://www.themandarinlab.vn/']
];
TT.dangKy({ id:'quan-ca-phe', ten:'Quán cà phê', icon:'☕', mau:'#b98247', viTri:[390,450],
  ve(vung, { el, moWeb }) {
    vung.append(el('div', { className:'khu-quan-ca-phe' }, ...PHO_CA_PHE.map(([icon, ten, url]) =>
      el('button', { type:'button', onclick:() => moWeb(url, ten, true) },
        el('span', { textContent:icon }), el('b', { textContent:ten }), el('small', { textContent:new URL(url).hostname })))));
  }
});
