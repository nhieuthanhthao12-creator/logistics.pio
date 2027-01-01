// LÕI CỦA THỊ TRẤN. Các khu chỉ nói chuyện với lõi qua TT.dangKy và "api".
const TT = (() => {
  const khu = [];
  const KHOA = 'thitran:';
  // Dữ liệu lưu theo tài khoản trên Cloudflare (xem tk.js)
  const { doc, luu } = TK;
  const el = (tag, thuocTinh = {}, ...con) => { const e = Object.assign(document.createElement(tag), thuocTinh); e.append(...con); return e; };
  const $ = id => document.getElementById(id);
  const dangMo = () => !!document.querySelector('dialog[open]');

  async function veDiem() {
    const d = await doc('diem', 0);
    $('diem').textContent = d;
    $('cap').textContent = 'Cấp ' + (1 + Math.floor(d / 100));
    const tienDo=Math.max(0,Number(d)||0)%100;
    if($('xp')) { $('xp').value=tienDo; $('xp').title=tienDo+'/100 điểm lên cấp'; }
  }
  async function congDiem(n) { await luu('diem', (await doc('diem', 0)) + n); await veDiem(); }

  const apiCho = k => ({
    doc: (ten, macDinh) => doc(k.id + ':' + ten, macDinh),
    luu: (ten, v) => luu(k.id + ':' + ten, v),
    congDiem, el, moKhu, moWeb
  });

  // mỗi trang một khung, chỉ tạo một lần: đóng rồi mở lại vẫn giữ nguyên trang đang xem
  function moWeb(src, ten, ngoai) {
    $('hop').close();
    const hop = $('khung-web');
    let f = [...hop.children].find(x => x.dataset.web === src);
    if (!f) { f = el('iframe', { src, title:ten }); f.dataset.web = src; hop.append(f); }
    [...hop.children].forEach(x => { x.hidden = x !== f; });
    // trang ngoài có thể không cho nhúng, nên luôn có nút mở tab mới
    $('web-ngoai').hidden = !ngoai;
    if (ngoai) { $('web-ngoai').href = src; $('web-ngoai').textContent = ten + ' · mở tab mới ↗'; }
    $('web').setAttribute('aria-label', ten);
    $('web').showModal();
  }

  async function moKhu(id) {
    const k = khu.find(x => x.id === id);
    if (!k) return;
    if (k.web) {
      if(id==='ben-cang') ghiChuyenDi('company');
      $('hop').close();
      moWeb(k.web, 'HT Sale'); return;
    }
    $('hop').dataset.kieu = k.id;
    $('hop-ten').textContent = k.icon + ' ' + k.ten;
    const vung = el('div');
    $('hop-noi-dung').replaceChildren(vung);
    if (!$('hop').open) $('hop').showModal();
    try { await k.ve(vung, apiCho(k)); }
    catch (e) { console.error(e); vung.textContent = 'Khu này đang lỗi, các khu khác vẫn dùng được.'; }
  }

  // ---------- Bản đồ đi bộ kiểu GBA ----------
  // Màn hình nhìn thấy 240x160, camera đi theo nhân vật. Bấm chuột / chạm để đi.
  let VW = 240, VH = 160;
  let S = 3;   // số điểm màn hình thật cho 1 điểm ảnh game, luôn là số nguyên để hình nét
  const NHA_RIENG = { id:'rieng', ten:'Phòng trọ của tôi', icon:'💛', mau:'#f2a03d' };
  // cua = chân cửa các nhà; cay = cây; vat = vật cản khác [x, y, rộng, cao]
  // Cảnh đồ hoạ mới dùng toạ độ game 464×288, giữ bản đồ cũ nếu file ảnh không tải cùng bản cập nhật.
  const ART = typeof HT_ART === 'undefined' ? null : HT_ART;
  const WORLD = typeof CITY_WORLD !== 'undefined' && typeof HT_WORLD_MAP === 'string' ? CITY_WORLD : null;
  const SPRITES = typeof CITY_SPRITES !== 'undefined' ? CITY_SPRITES : null;
  const nenMoi = new Image(), nhanVatMoi = new Image();
  if (ART) { nenMoi.src = ART.nen; nhanVatMoi.src = ART.nguoi; }
  // Ba nền đã duyệt: cùng tỷ lệ pixel, tách khỏi nhân vật và vật thể tương tác.
  // Nếu một script ảnh chưa tải được (cache CDN) thì dùng toàn bộ bản đồ trước đó.
  const MOI = typeof HT_MAP_PHO !== 'undefined' && typeof HT_MAP_TRO !== 'undefined' && typeof HT_MAP_PHONG !== 'undefined';
  const TRA_MOI = MOI && typeof HT_MAP_PHO_QUAN_TRA !== 'undefined';
  const TRUONG_MOI = MOI && typeof HT_MAP_PHO_TRUONG !== 'undefined';
  const nen = {};
  if (MOI) for (const [ten, src] of Object.entries({lang:HT_MAP_PHO, trai:HT_MAP_TRO, nha:HT_MAP_PHONG})) {
    nen[ten] = new Image(); nen[ten].src = src;
  }
  const BD = {
    lang:ART ? { ten:'Thành phố', w:464, h:288,
      cua:{ 'truong-hoc':[187,146], 'ben-cang':[330,146], 'quan-tra':[67,261], 'quan-ca-phe':[183,261] },
      cay:[],
      // Tường/nhà, vườn cây, bờ kè; đường chính và vỉa hè dưới cùng luôn thông nhau.
      vat:[[0,0,416,145],[0,187,114,73],[122,187,15,73],[139,187,116,73],[270,187,116,73],[416,0,48,288],[0,278,416,10]],
      duong:[] } : { ten:'Thành phố', w:480, h:320,
      cua:{ 'truong-hoc':[216,96], 'ben-cang':[360,96], 'quan-tra':[72,240], 'quan-ca-phe':[216,240] },
      cay:[[6,70],[132,70],[152,70],[400,70],[6,214],[132,214],[320,214],[390,214],[8,294],[100,294],[200,294],[340,294]],
      vat:[[424,0,56,150],[424,174,56,146],[36,20,72,76],[112,226,48,12]],
      duong:[] },
    trai:{ ten:'Khu trọ', w:360, h:240,
      cua:{ 'rieng':[90,96], 'vuon':[270,96] },
      cay:[[4,150],[30,206],[190,206],[320,200]],
      vat:[[18,32,192,64],[60,150,110,30],[224,140,48,24],[290,150,52,14],[8,108,48,14]],
      duong:[] },
    nha:{ ten:'Phòng trọ', w:240, h:160, cua:{}, cay:[],
      vat:[[0,0,240,44],[14,48,34,50],[52,48,18,18],[150,44,54,30],[206,44,24,20],[14,126,16,18]],
      duong:[] }
  };
  if (MOI) Object.assign(BD, {
    lang:{ ten:'Thành phố', w:512, h:288,
      cua:{ 'truong-hoc':TRUONG_MOI ? [48,176] : [44,175], 'ben-cang':[179,175], 'quan-tra':TRA_MOI ? [296,180] : [308,144], 'quan-ca-phe':[475,178] },
      cay:[], duong:[],
      // Biển, nhà, chậu cây, ghế và các đồ vật cứng. Chừa vỉa hè, đường lớn, quảng trường.
      vat:[[0,0,512,80],TRUONG_MOI ? [2,49,89,127] : [11,50,59,125],[69,90,39,83],[108,55,153,120],[259,146,13,27],
        ...(TRA_MOI ? [[267,168,6,14],[271,117,52,53],[320,164,22,13]] : [[274,168,6,14],[312,164,24,13],[286,134,14,18]]),
        [283,169,31,13],[400,164,24,13],[410,141,14,17],[308,84,24,11],[354,88,24,15],
        [430,102,82,74],[451,169,55,10],[66,183,43,9],
        [92,257,28,15],[423,256,27,16],[131,275,246,13],[0,278,40,10],[471,274,41,14]] },
    trai:{ ten:'Khu trọ', w:512, h:288,
      cua:{'rieng':[168,139], 'vuon':[389,137]}, cay:[], duong:[],
      vat:[[0,0,512,32],[0,0,26,288],[0,263,512,25],
        [485,0,27,149],[485,174,27,114],[55,33,263,106],[340,57,92,80],
        [61,149,35,21],[32,125,19,21],[325,121,19,25],
        [50,229,40,25],[112,196,120,36],[291,191,57,34],[392,200,61,26]] },
    nha:{ ten:'Phòng trọ', w:384, h:288, cua:{}, cay:[], duong:[],
      vat:[[0,0,384,96],[0,0,48,288],[338,0,46,288],
        [0,241,169,47],[215,241,169,47],[0,250,384,38],
        [62,98,43,78],[108,98,26,30],[230,100,63,36],[251,135,24,11],
        [295,69,37,59],[59,193,29,34]] }
  });
  if (WORLD) for (const z of WORLD.zones) if(!z.legacy&&z.available) BD[z.id]=WORLD.map(z);
  let tenBD = 'nha', CUA = BD.nha.cua, W = BD.nha.w, H = BD.nha.h;
  const p = { x:MOI ? 192 : 120, y:MOI ? 214 : 120, huong:'xuong', buoc:0 };
  const giu = new Set();
  let c, g, goiY, truoc = 0, khoaCua = null, loTrinh = [], dich = null, toi = 0, bao = '';

  const o = (mau, x, y, w, h) => { g.fillStyle = mau; g.fillRect(x, y, w, h); };
  const vatCan = () => {
    const b = BD[tenBD];
    return [
      ...((MOI || ART && tenBD === 'lang') ? [] : Object.entries(b.cua).map(([id, [x, y]]) => { const cao = tenBD === 'lang' ? caoNha(id) : 48; return [x - 32, y - cao, 64, cao]; })),
      ...b.cay.map(([x, y]) => [x + 4, y + 12, 12, 10]),
      ...b.vat
    ];
  };
  // chân nhân vật là khung 10x6
  const dung = (x, y) => {
    if (x < 5 || x > W - 5 || y < 8 || y > H - 2) return true;
    const z=WORLD?.info(tenBD);
    if(z) return !WORLD.walkable(z,x,y);
    return vatCan().some(([a, b, w, h]) => x + 5 > a && x - 5 < a + w && y > b && y - 6 < b + h);
  };

  // ----- cọ vẽ -----
  const tron = (mau, cx, cy, r) => { g.fillStyle = mau; for (let y = -r; y < r; y++) { const w = Math.round(Math.sqrt(r * r - (y + .5) * (y + .5))); g.fillRect(cx - w, cy + y, w * 2, 1); } };
  // vẽ hình từ lưới chữ: mỗi chữ là 1 điểm ảnh
  const hinh = (luoi, bang, x, y, lat) => luoi.forEach((hang, j) => [...hang].forEach((ch, i) => { if (bang[ch]) o(bang[ch], x + (lat ? hang.length - 1 - i : i), y + j, 1, 1); }));
  const bong = (x, y, r) => { g.fillStyle = '#20402038'; g.beginPath(); g.ellipse(x, y, r, r / 3, 0, 0, 7); g.fill(); };
  const nhieu = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return n - Math.floor(n); };

  // ----- bộ hình của Kenney, nạp từ hinh.js -----
  const BO = new Image(); BO.src = HINH_CITY;
  // vẽ khối w x h ô, bắt đầu từ ô (cot, dongO)
  const T = (cot, dongO, x, y, w = 1, h = 1) => { if (BO.complete) g.drawImage(BO, cot * 16, dongO * 16, w * 16, h * 16, x, y, w * 16, h * 16); };
  // mái phẳng: lấy khung 32x32 rồi kéo giãn phần giữa
  const mai = (cot, x, y, w, h) => {
    if (!BO.complete) return;
    const sx = cot * 16, b = 6, ng = [0, b, 32 - b, 32], dx = [0, b, w - b, w], dy = [0, b, h - b, h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.drawImage(BO, sx + ng[i], ng[j], ng[i + 1] - ng[i], ng[j + 1] - ng[j], x + dx[i], y + dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]);
  };
  const tuongNha = (cot, hangO, x, y, n) => { for (let i = 0; i < n; i++) T(cot + (i === 0 ? 1 : i === n - 1 ? 3 : 2), hangO, x + i * 16, y); };
  const CO = (x, y, w, h) => { o('#85c76a', x, y, w, h); for (let j = y + 3; j < y + h - 4; j += 13) for (let i = x + 3; i < x + w - 4; i += 17) { const n = nhieu(i, j); if (n > .8) { o('#fff', i + 1, j, 2, 4); o('#fff', i, j + 1, 4, 2); o('#f6b23c', i + 1, j + 1, 2, 2); } else if (n < .3) { o('#6fb457', i, j, 2, 2); o('#6fb457', i + 4, j + 2, 2, 2); } } };

  // ----- nền -----
  function veNen(t) {
    const z=WORLD?.info(tenBD);
    if(z) return WORLD.paint(g,z);
    if (MOI) {
      const anh = nen[tenBD];
      if (anh.complete && anh.naturalWidth) {
        g.drawImage(anh, 0, 0, W, H);
        if (tenBD === 'nha') {
          const now = phanGioVN();
          // Đồng hồ và ánh sáng cùng theo múi giờ của HT City.
          if (Number(now.hour) >= 6 && Number(now.hour) < 18) {
            o('#9fdbf4c0',169,57,20,26); o('#9fdbf4c0',193,57,19,26);
          }
          g.fillStyle = '#3a281d'; g.font = 'bold 9px system-ui,sans-serif'; g.textAlign = 'center';
          g.fillText(now.hour+':'+now.minute,262,70);
        }
      } else o('#241a2e',0,0,W,H);
      return;
    }
    if (tenBD === 'nha') return veTrongNha(t);
    if (tenBD === 'trai') return veKhuTro(t);
    if (ART) {
      if (nenMoi.complete && nenMoi.naturalWidth) g.drawImage(nenMoi, 0, 0, W, H);
      else o('#405565', 0, 0, W, H);
      return;
    }
    for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) T(1, 20, x, y);
    // đường ngang hàng 7-8 và 16-17, đường dọc cột 17-18
    for (const r of [7, 16]) for (let i = 0; i < 26; i++) { T(10, 19, i * 16, r * 16); T(10, 19, i * 16, r * 16 + 16); o('#e9e9f0', i * 16 + 3, r * 16 + 15, 9, 2); }
    for (let j = 0; j < 20; j++) { T(10, 19, 272, j * 16); T(10, 19, 288, j * 16); o('#f0b400', 287, j * 16, 1, 16); o('#f0b400', 289, j * 16, 1, 16); }
    for (const r of [7, 16]) { for (const x of [272, 288]) { T(10, 19, x, r * 16); T(10, 19, x, r * 16 + 16); } for (const x of [208, 320]) { T(12, 22, x, r * 16); T(12, 22, x, r * 16 + 16); } }
    for (const x of [272, 288]) T(10, 22, x, 160);
    // công viên có hồ phun nước
    for (let y = 16; y < 96; y += 16) for (let x = 32; x < 112; x += 16) T(nhieu(x, y) > .5 ? 1 : 0, 24, x, y);
    T(26, 4, 48, 28, 3, 3);
    for (let i = 0; i < 8; i++) { const q = (t / 800 + i / 8) % 1, b = i % 2 ? 1 : -1; o('#ffffff', Math.round(72 + b * q * 12), Math.round(50 - Math.sin(q * Math.PI) * 10 + q * 10), 2, 2); }
    T(17, 15, 56, 80, 2, 1); T(31, 13, 34, 18); T(33, 13, 94, 18); T(10, 18, 34, 76); T(11, 18, 94, 76);
    // đèn đường, ghế, thùng rác, xe bán hàng
    for (const x of [128, 320, 400]) T(7, 16, x, 62, 1, 3);
    T(7, 16, 246, 66, 1, 3); T(12, 15, 108, 176); T(17, 15, 112, 224, 2, 1); T(34, 14, 322, 278, 1, 2); T(35, 14, 340, 278, 1, 2); T(15, 14, 256, 226); T(14, 18, 310, 230);
    // bờ kè, biển, sóng, cầu tàu
    o('#8b93ad', 416, 0, 8, 150); o('#8b93ad', 416, 174, 8, H - 174); o('#4a98d6', 424, 0, 56, H); o('#3c82c0', 456, 0, 24, H);
    for (let i = 0; i < 30; i++) { const x = 430 + nhieu(i, 1) * 42, y = nhieu(i, 2) * H, q = (t / 900 + nhieu(i, 3)) % 1; if (q < .6) { const w = Math.round(Math.sin(q / .6 * Math.PI) * 8); o('#bfe8ff', Math.round(x - w / 2), Math.round(y), w, 1); } }
    o('#3a2430', 414, 148, 50, 26); for (let x = 416; x < 462; x += 7) { o('#a86a52', x, 150, 6, 22); o('#c98a6c', x, 150, 6, 2); }
    // tàu container
    const c2 = 60 + Math.round(Math.sin(t / 700) * 2);
    o('#3a2430', 428, c2, 50, 22); o('#c64b34', 430, c2 + 2, 46, 12); o('#8f3626', 432, c2 + 14, 42, 6);
    for (const [x, y, m] of [[433,-10,'#f6b93b'],[445,-10,'#5a6b89'],[439,-20,'#85c76a']]) { o('#3a2430', x - 1, c2 + y - 1, 13, 12); o(m, x, c2 + y, 11, 10); o('#ffffff70', x + 2, c2 + y + 2, 1, 6); o('#ffffff70', x + 6, c2 + y + 2, 1, 6); }
    o('#3a2430', 460, c2 - 20, 14, 20); o('#d5dbe8', 461, c2 - 19, 12, 19); o('#6cc7ee', 463, c2 - 15, 8, 4);
  }

  function veCay(x, y) {
    const cot = [31, 33, 36][Math.floor(nhieu(x, y) * 3)];
    bong(x + 10, y + 23, 8); T(cot, 10, x + 2, y - 7, 1, 2);
  }

  function veVuon(k, x, y, t) {
    o('#5a3a22', x - 34, y - 50, 68, 50); o('#b57b46', x - 31, y - 47, 62, 44);
    for (const j of [-38, -24, -11]) o('#8d5c33', x - 28, y + j, 56, 6);
    for (let i = -22, n = 0; i <= 22; i += 11, n++) for (const j of [-38, -22]) {
      const d = Math.round(Math.sin(t / 450 + n + j)), m = [k.mau, '#ffd93d', '#c58cff', '#ff7a6b', k.mau][n];
      o('#2f7a3c', x + i, y + j - 1, 2, 8); o('#55b85a', x + i - 3, y + j + 2, 3, 2); o('#55b85a', x + i + 2, y + j + 3, 3, 2);
      tron(m, x + i + 1 + d, y + j - 3, 4); o('#fff6c0', x + i + d, y + j - 4, 2, 2);
    }
    for (let i = -34; i <= 30; i += 8) if (Math.abs(i + 2) > 9) { o('#5a3a22', x + i, y - 8, 6, 10); o('#f6e7c4', x + i + 1, y - 7, 4, 8); }
    o('#eccb8c', x - 8, y - 4, 16, 4);
  }

  // ----- toà nhà phố -----
  const KIEU = {   // mai: cột ô mái; tang = số tầng
    'ben-cang':{ mai:8, tang:3 }, 'truong-hoc':{ mai:0, tang:2, tuong:0 },
    'quan-tra':{ mai:24, tang:1, tuong:8, bat:27 }, 'quan-ca-phe':{ mai:16, tang:1, tuong:4, bat:23 } };
  const caoNha = id => KIEU[id] ? 32 + KIEU[id].tang * 16 : 48;
  function veToaNha(k, x, y, t) {
    const K = KIEU[k.id], cao = caoNha(k.id), x0 = x - 32, y0 = y - cao;
    bong(x + 2, y, 30);
    mai(K.mai, x0, y0, 64, 32);
    if (k.id === 'ben-cang') {          // toà kính của công ty
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) T(16 + (i === 0 ? 0 : i === 3 ? 2 : 1), j === 2 ? 12 : 11, x0 + i * 16, y0 + 32 + j * 16);
      T(23, 24, x - 16, y - 32, 2, 2); T(27, 14, x0 + 6, y0 + 8); T(30, 14, x0 + 42, y0 + 8);
    } else {
      for (let j = 0; j < K.tang; j++) tuongNha(K.tuong, j === K.tang - 1 ? 8 : 5, x0, y0 + 32 + j * 16, 4);
      if (K.tang > 1) for (const i of [0, 1, 2, 3]) T(25, 19, x0 + i * 16, y0 + 32);
      const cua = k.id === 'quan-tra' ? 26 : k.id === 'quan-ca-phe' ? 23 : 20;
      T(cua, 27, x - 16, y - 16); T(cua + 1, 27, x, y - 16);
      T(25, K.tang > 1 ? 19 : 16, x0, y - 16); T(25, K.tang > 1 ? 19 : 16, x0 + 48, y - 16);
      if (K.bat) { T(K.bat, 11, x0, y - 27); T(K.bat + 1, 11, x0 + 16, y - 27); T(K.bat + 1, 11, x0 + 32, y - 27); T(K.bat + 2, 11, x0 + 48, y - 27); }
    }
    if (k.id === 'quan-tra') for (const a of [-27, 27]) { const d = Math.round(Math.sin(t / 600 + a)); o('#3a2430', x + a + d, y - 15, 1, 3); tron('#e03b3b', x + a + d, y - 8, 4); o('#ffd93d', x + a + d - 1, y - 4, 2, 3); }
    g.font = '10px system-ui,sans-serif'; g.textAlign = 'center'; tron('#3a2430', x, y0 + 16, 8); tron('#fff8e7', x, y0 + 16, 7); g.fillStyle = '#000'; g.fillText(k.icon, x, y0 + 20);
    g.font = 'bold 8px system-ui,sans-serif';
    const w = g.measureText(k.ten).width + 10, by = y0 - 13;
    o('#3a2430', x - w / 2 - 1, by - 1, w + 2, 12); o('#fff8e7', x - w / 2, by, w, 10); g.fillStyle = '#3a2430'; g.fillText(k.ten, x, by + 8);
  }

  function veNha(k, t) {
    const [x, y] = CUA[k.id];
    if (tenBD === 'lang') return veToaNha(k, x, y, t);
    if (k.id === 'rieng') return;   // cửa phòng đã vẽ sẵn trong dãy trọ
    if (k.id === 'vuon') veVuon(k, x, y, t);
    else {
      o('#20402038', x - 27, y, 60, 4);
      // ống khói và khói
      o('#4a2c1c', x + 13, y - 56, 10, 16); o('#c96a50', x + 14, y - 55, 8, 14); o('#4a2c1c', x + 11, y - 58, 14, 4);
      for (let i = 0; i < 3; i++) { const q = (t / 2400 + i / 3 + x / 97) % 1; g.globalAlpha = .85 * (1 - q); tron('#fff', Math.round(x + 18 + Math.sin(q * 5) * 4), Math.round(y - 62 - q * 26), 2 + Math.round(q * 4)); g.globalAlpha = 1; }
      // tường ván gỗ
      o('#4a2c1c', x - 30, y - 30, 60, 30); o('#ffefc9', x - 28, y - 29, 56, 28); for (let j = -23; j < -4; j += 5) o('#efd8a4', x - 28, y + j, 56, 1); o('#a8a29a', x - 28, y - 4, 56, 3);
      // mái ngói
      for (let i = 0; i < 6; i++) {
        const w = 42 + i * 5, yy = y - 49 + i * 4;
        o('#4a2c1c', x - Math.floor(w / 2) - 1, yy, w + 2, 5); o(k.mau, x - Math.floor(w / 2), yy, w, 4);
        o('#ffffff50', x - Math.floor(w / 2), yy, w, 1);
        for (let a = x - Math.floor(w / 2) + (i % 2 ? 2 : 5); a < x + w / 2 - 2; a += 7) o('#00000035', a, yy + 1, 1, 3);
      }
      o('#4a2c1c', x - 34, y - 26, 68, 2);
      // cửa
      o('#4a2c1c', x - 9, y - 21, 18, 21); o('#a9683a', x - 7, y - 19, 14, 19); o('#c4844e', x - 7, y - 19, 14, 3); o('#4a2c1c', x, y - 19, 1, 19); o('#ffd93d', x + 3, y - 10, 2, 2); o('#cfc8bc', x - 11, y - 2, 22, 3);
      // cửa sổ sáng đèn và bồn hoa
      for (const dx of [-25, 13]) {
        o('#4a2c1c', x + dx, y - 22, 12, 13); o('#9fdcf5', x + dx + 1, y - 21, 10, 11); o('#ffffff', x + dx + 2, y - 20, 3, 2); o('#4a2c1c', x + dx + 6, y - 21, 1, 11); o('#4a2c1c', x + dx + 1, y - 16, 10, 1);
        o('#8d5c33', x + dx - 1, y - 9, 14, 4); for (let i = 0; i < 4; i++) { const m = i % 2 ? '#ff6f91' : '#ffd93d'; o('#3f9440', x + dx + i * 3, y - 11, 3, 2); o(m, x + dx + i * 3, y - 12 + Math.round(Math.sin(t / 500 + i) / 2), 2, 2); }
      }
      // biển hiệu tròn trên mái
      tron('#4a2c1c', x - 6, y - 37, 8); tron('#fff8e7', x - 6, y - 37, 7); g.font = '9px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(k.icon, x - 6, y - 34);
      if (k.id === 'quan-tra') for (const a of [-33, 31]) { const d = Math.round(Math.sin(t / 600 + a)); o('#4a2c1c', x + a + d, y - 25, 1, 4); tron('#e03b3b', x + a + d, y - 17, 4); o('#ffd93d', x + a + d - 1, y - 13, 2, 3); }
    }
    g.font = 'bold 8px system-ui,sans-serif'; g.textAlign = 'center';
    const w = g.measureText(k.ten).width + 10, ty = y - (k.id === 'vuon' ? 66 : 70) + Math.round(Math.sin(t / 600 + x));
    o('#4a2c1c', x - w / 2 - 1, ty - 1, w + 2, 13); o('#fff8e7', x - w / 2, ty, w, 11);
    g.fillStyle = '#4a2c1c'; g.fillText(k.ten, x, ty + 8);
  }

  // ----- nhân vật chibi: o viền, h tóc, H tóc sáng, s da, e mắt, m má, a áo, A áo đậm, q quần, g giày, n nón, N băng nón -----
  const MAU_NG = { o:'#3a2418', h:'#6b3f26', H:'#94603a', s:'#ffd7b0', e:'#2a1a20', m:'#ff9a94', a:'#4fb3a9', A:'#2f8a84', q:'#4a5a8f', g:'#6b3a2a', n:'#ffd66b', N:'#e8694f', w:'#ffffff' };
  const DAU = {
    xuong:['.....oooooo.....','...oonnnnnnoo...','...onnnnnnnno...','..oNNNNNNNNNNo..','oonnnnnnnnnnnnoo','.ooohHhhhhHhooo.','..ohhhshhhhhho..','..ohsssssssshho.','..ohsweSSweshho.','..ohseesseeshho.','..ohmsssssmsoo..','...oossooss oo..'],
    len:['.....oooooo.....','...oonnnnnnoo...','...onnnnnnnno...','..oNNNNNNNNNNo..','oonnnnnnnnnnnnoo','.ooohhHhhHhhooo.','..ohhhhhhhhhho..','..ohhHhhhhHhho..','..ohhhhhhhhhho..','..ohhhhhhhhhho..','..oohhhhhhhhoo..','....oohhhhoo....'],
    ngang:['.....oooooo.....','...oonnnnnnoo...','...onnnnnnnno...','..oNNNNNNNNNNo..','oonnnnnnnnnnnnoo','.ooohHhhhhHhooo.','..osshhhhhhhhho.','..osssshhhhhhho.','..ossweshhhhhho.','..osseeshshhhho.','..osmsssshhhho..','...oossssoooo...']
  };
  let nhinPhai = true;
  function veNguoi(t) {
    if (ART && nhanVatMoi.complete && nhanVatMoi.naturalWidth) {
      const x = Math.round(p.x), y = Math.round(p.y);
      const di = p.buoc > 0, f = di ? Math.floor(p.buoc * 1.6) % 2 : Math.floor(t / 600) % 2;
      const ngang = p.huong === 'trai' || p.huong === 'phai';
      if (ngang) nhinPhai = p.huong === 'phai';
      const cot = (ngang ? 0 : p.huong === 'xuong' ? 2 : 4) + f;
      const nhun = di ? f : Math.floor(t / 600) % 2;
      bong(x, y, 7);
      g.save(); g.translate(x, y - nhun);
      if (ngang && !nhinPhai) g.scale(-1, 1);
      const z = MOI && tenBD === 'nha' ? 1.26 : MOI && tenBD === 'trai' ? 1.08 : 1;
      g.drawImage(nhanVatMoi, cot * 32, 0, 32, 55, -8*z, -27*z, 16*z, 27.5*z);
      g.restore();
      return;
    }
    const x = Math.round(p.x), y = Math.round(p.y), di = p.buoc > 0, f = Math.floor(p.buoc) % 4;
    const nhun = di ? (f % 2) : (Math.floor(t / 600) % 2), ngang = p.huong === 'trai' || p.huong === 'phai', lat = p.huong === 'phai';
    bong(x, y, 8);
    const chanT = di && f === 1 ? 2 : 0, chanP = di && f === 3 ? 2 : 0;
    for (const [dx, nh] of [[-5, chanT], [1, chanP]]) { o('#3a2418', x + dx, y - 5 - nh, 4, 5); o(MAU_NG.q, x + dx + 1, y - 5 - nh, 2, 3); o(MAU_NG.g, x + dx + 1, y - 2 - nh, 2, 1); }
    const ay = y - 12 + nhun;
    o('#3a2418', x - 6, ay, 12, 8); o(MAU_NG.a, x - 5, ay, 10, 7); o(MAU_NG.A, x - 5, ay + 5, 10, 2); if (p.huong === 'xuong') o('#fff', x - 1, ay + 1, 2, 4);
    const vung = di ? (f === 1 ? 1 : f === 3 ? -1 : 0) : 0;
    for (const [dx, v] of ngang ? [[-2, vung * 2]] : [[-8, vung], [5, -vung]]) { const tx = x + dx + (ngang ? v : 0), ty = ay + (ngang ? 1 : v); o('#3a2418', tx, ty, 4, 7); o(MAU_NG.A, tx + 1, ty, 2, 3); o(MAU_NG.s, tx + 1, ty + 3, 2, 3); }
    const luoi = DAU[ngang ? 'ngang' : p.huong].slice();
    if (t % 3200 < 140 && p.huong !== 'len') { luoi[8] = luoi[8].replace(/[we]/g, 's'); }
    hinh(luoi.map(h => h.replace(/S/g, 's').replace(/ /g, 'o')), MAU_NG, x - 8, y - 23 + nhun, lat);
  }

  // ----- thú và bướm -----
  const THU = [ { map:'trai', loai:'cho', x:MOI?238:150, y:MOI?165:128 }, { map:'nha', loai:'meo', x:MOI?279:170, y:MOI?190:120 }, { map:'lang', loai:'cho', x:250, y:150 }, { map:'lang', loai:'meo', x:330, y:135 } ]
    .map(v => ({ ...v, gx:v.x, gy:v.y, dx:v.x, dy:v.y, cho:0, lat:false }));
  const HINH_THU = {
    ga:[['.....rr...','....owwo..','....owewy.','oo..owwwo.','owooowwwo.','owwwwwwwo.','.owwggwwo.','..oowwoo..'], { o:'#5a3a2a', w:'#fffdf2', g:'#e8dcc0', r:'#e8433c', y:'#f6a623', e:'#201010' }],
    cho:[['........oo....','.......obbo...','oo.....obebo..','obo....obbbwo.','.obooooobbwko.','..obbbbbbbwo..','..obwwwwbbo...','..obbwwbbbo...'], { o:'#4a2c1c', b:'#d99a55', w:'#fff1d8', e:'#201010', k:'#201010' }],
    meo:[['.......o...o.','.......ogoogo','oo.....oggggo','ogo....ogegeo','.og....oggpgo','.ogoooooggoo.','..ogggggggo..','..ogggggggo..'], { o:'#3a3440', g:'#a9a4b8', e:'#2a1a20', p:'#ff9a94' }]
  };
  function capNhatThu(dt) {
    for (const v of THU) {
      if (MOI && v.map !== tenBD) continue;
      if (v.cho > 0) { v.cho -= dt; continue; }
      const a = v.dx - v.x, b = v.dy - v.y, xa = Math.hypot(a, b);
      if (xa < 1) {
        v.cho = 1 + Math.random() * 3;
        const nx = v.gx + (Math.random() - .5) * 60, ny = v.gy + (Math.random() - .5) * 24;
        if (!MOI || (!dung(nx,ny) && thong(v.x,v.y,nx,ny))) { v.dx = nx; v.dy = ny; }
        continue;
      }
      v.x += a / xa * 18 * dt; v.y += b / xa * 18 * dt; v.lat = a < 0;
    }
  }
  function veThu(v, t) {
    const [luoi, bang] = HINH_THU[v.loai], w = luoi[0].length, di = v.cho <= 0, x = Math.round(v.x - w / 2), y = Math.round(v.y - 10 - (di && Math.floor(t / 130) % 2));
    bong(v.x, v.y, 6); hinh(luoi, bang, x, y, v.lat);
    const chan = di && Math.floor(t / 130) % 2 ? 1 : 0; o('#5a3a2a', x + 3 + chan, y + 8, 1, 2); o('#5a3a2a', x + w - 5 - chan, y + 8, 1, 2);
  }
  // người qua đường: dùng lại khuôn nhân vật, đổi màu
  function veKhach(x, y, ao, toc, lat, t) {
    const f = Math.floor(t / 180) % 2;
    bong(x, y, 7);
    o('#3a2418', x - 4, y - 5 - f, 3, 5); o('#3a2418', x + 1, y - 6 + f, 3, 5);
    o('#3a2418', x - 6, y - 12, 12, 8); o(ao, x - 5, y - 12, 10, 7);
    hinh(DAU.ngang.slice(5).map(h => h.replace(/S/g, 's').replace(/ /g, 'o')), { ...MAU_NG, h:toc, H:toc }, x - 8, y - 18, lat);
  }
  function veXe(t) {
    if (tenBD !== 'lang') return;
    for (const [y, v, pha, hangO] of [[100,40,0,16],[120,-55,200,20],[244,32,90,24],[264,-46,330,16]]) {
      const x = Math.round((((t / 1000 * v + pha) % 500) + 500) % 500 - 56);
      if (x > 368) continue;
      o('#20202830', x + 4, y + 29, 40, 3);
      T(v > 0 ? 34 : 31, hangO, x, y + Math.floor(t / 140) % 2, 3, 2);
    }
    for (const [y, v, pha, ao, toc] of [[108,14,30,'#e8588a','#2a1a20'],[244,-11,260,'#4a90d9','#6b3f26'],[308,9,120,'#f6b93b','#8a5a3a']]) {
      const x = Math.round((((t / 1000 * v + pha) % 400) + 400) % 400 - 8);
      veKhach(x, y, ao, toc, v > 0, t);
    }
  }
  // ----- phố đông vui: xe chạy bên phải đường, người đi bộ trên hai vỉa hè -----
  const vong = (t, v, pha, dai) => (((t / 1000 * v + pha) % dai) + dai) % dai - 60;
  const XE = [ // [làn y, tốc độ (âm = chạy sang trái), lệch pha, loại, màu]
    [215,-46,0,'cont','#2f6fb5'], [215,-46,230,'oto','#e8694f'], [213,-46,420,'xemay','#f2a03d'],
    [243,38,60,'buyt','#f6b93b'], [244,38,270,'xemay','#e8588a'], [243,38,460,'oto','#56856e'] ];
  const banh = (x, y) => { tron('#1f252e', x, y, 4); tron('#aeb6c2', x, y, 2); };
  function veXeMoi(x, y, loai, mau, phai, t=0, scale=1) {
    if(SPRITES) return SPRITES.vehicle(g,x,y,loai,mau,phai,scale,t);
    g.save(); g.translate(x, y); if (!phai) g.scale(-1, 1);   // vẽ đầu xe hướng sang phải
    g.fillStyle = '#10203040'; g.beginPath(); g.ellipse(0, 1, loai === 'xemay' ? 10 : loai === 'oto' ? 21 : 33, 3, 0, 0, 7); g.fill();
    if (loai === 'cont') {
      o('#263344', -33, -7, 66, 4); o('#22415f', -34, -25, 47, 19); o(mau, -33, -24, 45, 17);
      for (let i = -29; i < 10; i += 6) o('#ffffff30', i, -23, 2, 15);
      g.save(); g.translate(-10, -13); if (!phai) g.scale(-1, 1); g.fillStyle = '#fff'; g.font = 'bold 7px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('PIO', 0, 0); g.restore();
      o('#8c2f2a', 16, -22, 18, 18); o('#d95545', 17, -21, 16, 16); o('#bfe8ff', 24, -19, 8, 7);
      for (const i of [-26, -16, 8, 26]) banh(i, -3);
    } else if (loai === 'buyt') {
      o('#7a5a20', -32, -24, 64, 21); o(mau, -31, -23, 62, 19); o('#fff3d6', -31, -23, 62, 3);
      for (let i = -27; i < 24; i += 10) o('#bfe8ff', i, -18, 7, 8); o('#c64b34', -31, -8, 62, 2);
      banh(-19, -3); banh(20, -3);
    } else if (loai === 'oto') {
      o('#3a2430', -12, -18, 22, 8); o(mau, -11, -17, 20, 7); o('#bfe8ff', -8, -15, 7, 5); o('#bfe8ff', 1, -15, 7, 5);
      o('#3a2430', -20, -11, 40, 9); o(mau, -19, -10, 38, 7); o('#fff2a8', 17, -9, 3, 3); o('#c0332b', -19, -9, 2, 3);
      banh(-12, -3); banh(12, -3);
    } else {
      banh(-7, -3); banh(7, -3); o(mau, -8, -9, 14, 4); o('#3a2430', 6, -14, 2, 9);
      o('#4a5a8f', -3, -13, 7, 5); o('#4fb3a9', -4, -21, 7, 9); o('#ffd7b0', -3, -26, 6, 5); tron(mau, 0, -26, 4);
    }
    g.restore();
  }
  function veNguoiDi(x, y, phai, mau, t) {
    bong(x, y, 6);
    if (!(ART && nhanVatMoi.complete && nhanVatMoi.naturalWidth)) return veKhach(x, y, '#e8588a', '#2a1a20', phai, t);
    g.save(); g.translate(x, y - Math.floor(t / 220) % 2); if (!phai) g.scale(-1, 1);
    g.filter = mau;
    g.drawImage(nhanVatMoi, (Math.floor(t / 220) % 2) * 32, 0, 32, 55, -7, -23, 14, 24);
    g.restore();
  }
  function phoDong(t) {
    const ds = XE.map(([y, v, pha, loai, mau]) => [y, () => veXeMoi(Math.round(vong(t, v, pha, 640)), y, loai, mau, v > 0,t,.88)]);
    for (const [y, v, pha, mau] of [[190,13,40,'saturate(1.5)'],[194,-10,330,'brightness(.78)'],[269,11,200,'hue-rotate(340deg)'],[273,-14,520,'sepia(.5)'],[188,8,480,'none']]) {
      const x = Math.round(vong(t, v, pha, 640));
      ds.push([y, () => veNguoiDi(x, y, v > 0, mau, t + pha * 7)]);
    }
    return ds;
  }
  // Actors in new districts use the real lane coordinates and are clipped to the map.
  function dongKhu(z,t) {
    const ds=[];
    const colors=['none','saturate(1.25)','hue-rotate(330deg)','brightness(.85)'];
    for(const [j,y] of (z.pedestrians||[]).entries()) {
      for(let i=0;i<2;i++){
        const v=i%2?-12:10, x=vong(t,v,90+i*270+j*83,z.crop[2]+120);
        if(x>12&&x<z.crop[2]-12&&WORLD.walkable(z,x,y))
          ds.push([y,()=>veNguoiDi(Math.round(x),y,v>0,colors[(j*2+i)%colors.length],t+i*170+j*91)]);
      }
    }
    return ds;
  }
  // vẽ lại tán hai cây ven đường để xe chạy phía sau tán lá
  function veTanCay() {
    const anh = nen.lang;
    if (!anh.complete || !anh.naturalWidth) return;
    g.save(); g.beginPath();
    for (const x of [103, 436]) { g.moveTo(x + 20, 239); g.ellipse(x, 239, 20, 19, 0, 0, 7); }
    g.clip(); g.drawImage(anh, 0, 0, W, H); g.restore();
  }

  function veTroi(t) {
    for (let i = 0; i < (tenBD === 'trai' ? 2 : 0); i++) {
      const x = Math.round(40 + i * 68 + Math.sin(t / 900 + i * 2) * 22), y = Math.round(50 + nhieu(i, 7) * 230 + Math.sin(t / 500 + i) * 9), xoe = Math.floor(t / 130 + i) % 2 ? 3 : 1, m = ['#ffd93d', '#ff8fb8', '#8ec5ff'][i % 3];
      o(m, x - xoe, y - 2, xoe, 3); o(m, x + 1, y - 2, xoe, 3); o('#3a2418', x, y - 2, 1, 4);
    }
    if (tenBD === 'nha') return;
    g.fillStyle = '#1b3a5a14';
    for (let i = 0; i < 3; i++) { const x = (t / 70 + i * 230) % 640 - 100, y = 40 + i * 100; g.beginPath(); g.ellipse(x, y, 44, 17, 0, 0, 7); g.ellipse(x + 26, y - 8, 28, 15, 0, 0, 7); g.fill(); }
  }

  // ----- cảnh riêng của nông trại và trong nhà -----
  function veKhuTro(t) {
    for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) T(4, 20, x, y);
    for (let i = 0; i < 23; i++) T(1, 20, i * 16, 112);
    for (let y = 184; y < 240; y += 16) for (let x = 0; x < 360; x += 16) T(nhieu(x, y) > .5 ? 1 : 0, 24, x, y);
    for (let y = 0; y < 40; y += 16) for (let x = 224; x < 360; x += 16) T(nhieu(x, y) > .5 ? 1 : 0, 24, x, y);
    // dãy trọ 2 tầng: cửa phòng mình ở giữa x = 90
    mai(0, 18, 32, 192, 32);
    tuongNha(8, 5, 18, 64, 12); tuongNha(8, 8, 18, 80, 12);
    for (let i = 0; i < 12; i++) { T(25, 19, 18 + i * 16, 64); if ([1, 4, 7, 10].includes(i)) T(i === 4 ? 26 : 20, 27, 18 + i * 16, 80); else if (i % 3 === 0 || i % 3 === 2) T(25, 16, 18 + i * 16, 80); }
    T(27, 14, 50, 40); T(30, 14, 150, 40); T(28, 14, 110, 40);
    g.font = 'bold 8px system-ui,sans-serif'; g.textAlign = 'center'; const ty = 55 + Math.round(Math.sin(t / 600));
    o('#3a2430', 66, ty - 1, 48, 11); o('#fff8e7', 67, ty, 46, 9); g.fillStyle = '#3a2430'; g.fillText('Phòng tui', 90, ty + 7);
    // dây phơi đồ
    o('#6b5a66', 62, 150, 2, 26); o('#6b5a66', 166, 150, 2, 26); o('#6b5a66', 62, 152, 106, 1);
    ['#c64b34','#5a6b89','#fff8e7','#85c76a','#f6b93b'].forEach((m, i) => { const d = Math.round(Math.sin(t / 500 + i)), x = 72 + i * 18; o('#3a2430', x - 4 + d, 152, 19, 6); o('#3a2430', x - 1 + d, 152, 13, 16); o(m, x + d, 153, 11, 14); o(m, x - 3 + d, 153, 17, 4); });
    // xe đậu, ghế, bồn hoa, bụi cây
    T(34, 24, 224, 134, 3, 2);
    T(17, 15, 12, 108, 2, 1); T(10, 18, 292, 150); T(11, 18, 308, 150); T(9, 18, 324, 150);
    for (let x = 0; x < W; x += 16) T([31, 33][(x / 16) % 2], 13, x, 224);
    o('#5a3a2a', 338, 90, 3, 16); o('#3c6fa8', 320, 80, 38, 12); g.fillStyle = '#fff'; g.font = 'bold 7px system-ui,sans-serif'; g.fillText('Ra phố →', 339, 89);
  }
  function veTrongNha(t) {
    o('#f4d9a6', 0, 0, W, 44); for (let x = 8; x < W; x += 16) o('#ecc98c', x, 0, 6, 40); o('#8d5c33', 0, 40, W, 5);
    for (let y = 45; y < H; y += 12) { o('#c8925a', 0, y, W, 12); o('#a9743f', 0, y + 11, W, 1); for (let x = (y % 24 ? 20 : 4); x < W; x += 48) o('#a9743f', x, y, 1, 11); }
    // cửa sổ, đồng hồ thật, tranh
    o('#5a3a22', 96, 8, 40, 26); o(new Date().getHours() >= 6 && new Date().getHours() < 18 ? '#9fdcf5' : '#2c3566', 99, 11, 34, 20); o('#5a3a22', 115, 11, 2, 20); o('#e8694f', 92, 8, 7, 28); o('#e8694f', 133, 8, 7, 28);
    o('#5a3a22', 160, 10, 34, 16); o('#fff8e7', 162, 12, 30, 12); g.fillStyle = '#3a2418'; g.font = 'bold 8px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(new Date().toTimeString().slice(0, 5), 177, 21);
    // thảm
    o('#c0453a', 84, 80, 72, 46); o('#f6c15a', 88, 84, 64, 38); o('#e8694f', 94, 90, 52, 26);
    // giường
    o('#5a3a22', 14, 48, 34, 52); o('#fff', 17, 52, 28, 14); o('#6fa8dc', 17, 68, 28, 29); o('#4d86bd', 17, 68, 28, 4);
    // tủ đầu giường + sổ nhật ký
    o('#5a3a22', 52, 48, 18, 18); o('#a9683a', 54, 50, 14, 14); o('#e8588a', 56, 46, 10, 8); o('#fff', 58, 48, 6, 1);
    // bàn làm việc + laptop
    o('#5a3a22', 150, 46, 54, 28); o('#c48a52', 152, 48, 50, 20); o('#333a4a', 166, 40, 22, 16); o('#8fd0f4', 168, 42, 18, 11); o('#c9ced8', 164, 57, 26, 5);
    // kệ sách, chậu cây
    o('#5a3a22', 206, 24, 24, 40); for (let j = 28; j < 60; j += 11) for (let i = 0; i < 5; i++) o(['#e8694f','#4a90d9','#5bbf6a','#f6b93b','#8a63b8'][(i + j) % 5], 209 + i * 4, j, 3, 8);
    o('#a9573a', 16, 134, 12, 10); tron('#36934a', 22, 128, 9); tron('#55b85a', 20, 125, 4);
    // thảm chùi chân = cửa ra
    o('#7a5030', 104, 148, 32, 12); o('#d9b26f', 107, 150, 26, 8);
  }

  // ----- các điểm bấm vào được: r = vùng bấm, dung = chỗ đứng -----
  function diem() {
    const z=WORLD?.info(tenBD);
    if(z) return z.spots.map(([id,ten,r,stand,type,value])=>({
      id,ten:'📍 '+ten,r:[...WORLD.local(z,r[0],r[1]),r[2],r[3]],dung:WORLD.local(z,...stand),
      lam:()=>type==='khu'?moKhu(value):type==='old'?vaoKhu(value):moDiemMoi(ten,value)
    }));
    if (MOI) {
      const vung = tenBD === 'lang' ? {
        'truong-hoc':TRUONG_MOI ? [2,49,89,128] : [10,49,60,127],
        'ben-cang':[108,56,153,120],
        'quan-tra':TRA_MOI ? [271,116,53,66] : [284,123,39,31],
        'quan-ca-phe':[430,103,82,77]
      } : tenBD === 'trai' ? {'rieng':[146,104,42,39], 'vuon':[341,58,90,83]} : {};
      const ds = Object.entries(CUA).map(([id,[x,y]]) => {
        const k = khu.find(k=>k.id===id);
        return {id, r:vung[id], dung:[x,y+8],
          ten:id==='rieng'?'🚪 Vào phòng trọ':k.icon+' '+k.ten,
          lam:id==='rieng'?()=>doiMap('nha',192,234,'len'):()=>moKhu(id)};
      });
      if (tenBD === 'nha') ds.push(
        { id:'ban', r:[230,93,64,56], dung:[263,153], ten:'💻 Bàn làm việc: hôm nay', lam:()=>moKhu('nha') },
        { id:'so', r:[108,97,26,32], dung:[122,136], ten:'📔 Sổ nhật ký', lam:()=>moKhu('nhat-ky') },
        { id:'ke', r:[295,69,37,60], dung:[310,136], ten:'📚 Kệ sách', lam:()=>moKhu('truong-hoc') },
        { id:'giuong', r:[62,98,43,78], dung:[113,163], ten:'🛏️ Giường', lam:()=>{toi=1.6;bao='Zzz... ngủ một giấc, khoẻ re!';} }
      );
      return ds;
    }
    const vungPho = { 'truong-hoc':[116,20,138,133], 'ben-cang':[260,15,126,138],
      'quan-tra':[28,188,86,80], 'quan-ca-phe':[137,188,118,80] };
    const ds = Object.entries(CUA).map(([id, [x, y]]) => ({ id, r:ART && tenBD === 'lang' ? vungPho[id] : [x - 36, y - 72, 72, 78], dung:[x, y + 7],
      ten: id === 'rieng' ? '🚪 Vào phòng trọ' : khu.find(k => k.id === id).icon + ' ' + khu.find(k => k.id === id).ten,
      lam: id === 'rieng' ? () => doiMap('nha', 120, 138, 'len') : () => moKhu(id) }));
    if (tenBD === 'nha') ds.push(
      { id:'ban', r:[150,36,54,40], dung:[176,82], ten:'💻 Bàn làm việc: hôm nay', lam:() => moKhu('nha') },
      { id:'so', r:[50,44,22,24], dung:[62,74], ten:'📔 Sổ nhật ký', lam:() => moKhu('nhat-ky') },
      { id:'ke', r:[206,24,28,42], dung:[216,74], ten:'📚 Kệ sách', lam:() => moKhu('truong-hoc') },
      { id:'giuong', r:[14,48,34,52], dung:[56,90], ten:'🛏️ Giường', lam:() => { toi = 1.6; bao = 'Zzz... ngủ một giấc, khoẻ re!'; } });
    return ds;
  }
  function doiMap(ten, x, y, huong) {
    tenBD = ten; const b = BD[ten]; CUA = b.cua; W = b.w; H = b.h;
    p.x = x; p.y = y; p.huong = huong; loTrinh = []; dich = null; khoaCua = null; toi = 1; bao = '📍 ' + b.ten; giu.clear(); canKhung();
    if($('vi-tri'))$('vi-tri').textContent=b.ten;
    if(WORLD?.info(ten)||['lang','trai','nha'].includes(ten)) ghiChuyenDi(ten);
    if(ten==='lang'&&WORLD?.info('square')) ghiChuyenDi('square');
  }

  // Ca làm việc theo giờ Việt Nam, không phụ thuộc múi giờ thiết bị.
  // Mỗi ngày chỉ đặt nhân vật trước PIO một lần; người dùng tự quyết định lúc vào HT Sale.
  const GIO_VN = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Asia/Ho_Chi_Minh', year:'numeric', month:'2-digit', day:'2-digit',
    weekday:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  const THU_ANH=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const THU_VI=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  const phanGioVN = (now=new Date()) => Object.fromEntries(GIO_VN.formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  function lichCa(thu, y, m, d) {
    const le = y ? LICH.le(d, m, y) : '';
    return le ? {loai:'le',tu:0,den:0,gio:'Nghỉ lễ',le} : thu===0 ? {loai:'nghi',tu:0,den:0,gio:'Nghỉ'} :
      thu===6 ? {loai:'sang',tu:510,den:690,gio:'08:30 – 11:30'} :
      {loai:'ngay',tu:510,den:1050,gio:'08:30 – 17:30'};
  }
  function caLam(now = new Date()) {
    const a=phanGioVN(now), ca=lichCa(THU_ANH.indexOf(a.weekday), Number(a.year), Number(a.month), Number(a.day));
    const phut=Number(a.hour)*60+Number(a.minute);
    return phut>=ca.tu && phut<ca.den ? a.year+'-'+a.month+'-'+a.day : null;
  }
  function capNhatGio(now=new Date()) {
    const a=phanGioVN(now);
    const gio=a.hour+':'+a.minute, ngay=THU_VI[THU_ANH.indexOf(a.weekday)]+', '+Number(a.day)+'/'+Number(a.month);
    // Chịu được HTML cũ trong lúc bộ nhớ đệm của web đang cập nhật.
    if($('gio')&&$('ngay-chu')){
      $('gio').textContent=gio; $('ngay-chu').textContent=ngay;
    } else $('ngay').textContent='📅 '+ngay;
    $('ngay').setAttribute('aria-label','Mở lịch tháng, '+ngay+' lúc '+gio);
  }
  let caDaVao = null;
  function capNhatCa(now = new Date()) {
    const ca = caLam(now);
    if (!ca || ca===caDaVao) return;
    // Đã ở trong HT Sale thì không tải lại iframe, tránh mất thông tin đang nhập.
    if ($('web').open) { caDaVao=ca; return; }
    // Không giành màn hình khi đang nhập nhật ký hoặc sử dụng tiện ích khác.
    if (dangMo()) return;
    const [x,y] = BD.lang.cua['ben-cang'];
    doiMap('lang', x, y+(MOI?8:7), 'len');
    ghiChuyenDi('company');
    khoaCua=null; // có thể bấm hoặc đi lên cửa PIO ngay sau khi hiện cảnh
    bao='🏢 Trước PIO · Bấm vào công ty để mở HT Sale';
    caDaVao=ca;
  }

  // ----- tìm đường trên lưới 8px -----
  const thong = (x1, y1, x2, y2) => { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2); for (let i = 1; i <= n; i++) if (dung(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n)) return false; return true; };
  function timDuong(tx, ty) {
    const cot = W / 8, hang = H / 8, tam = i => [i % cot * 8 + 4, Math.floor(i / cot) * 8 + 4];
    const dau = Math.floor(p.y / 8) * cot + Math.floor(p.x / 8), truocDo = new Map([[dau, -1]]), q = [dau];
    let tot = dau, xa = Infinity;
    for (let n = 0; n < q.length; n++) {
      const i = q[n], [x, y] = tam(i), d = Math.hypot(x - tx, y - ty);
      if (d < xa) { xa = d; tot = i; }
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const a = i % cot + dx, b = Math.floor(i / cot) + dy, j = b * cot + a;
        if (a < 0 || b < 0 || a >= cot || b >= hang || truocDo.has(j) || dung(...tam(j)) || (MOI && !thong(x,y,...tam(j)))) continue;
        truocDo.set(j, i); q.push(j);
      }
    }
    let duong = []; for (let i = tot; i !== -1 && i !== dau; i = truocDo.get(i)) duong.unshift(tam(i));
    if (!dung(tx, ty) && xa < 12 && (!MOI || thong(...(duong.at(-1) || [p.x,p.y]),tx,ty))) duong.push([tx, ty]);
    // bỏ bớt điểm giữa cho đường đi mượt
    const gon = []; let x = p.x, y = p.y;
    for (let i = 0; i < duong.length;) { let j = duong.length - 1; while (j > i && !thong(x, y, ...duong[j])) j--; gon.push(duong[j]); [x, y] = duong[j]; i = j + 1; }
    return gon;
  }
  function bam(e) {
    if (toi > 0 || dangMo()) return;
    const r = c.getBoundingClientRect();
    const x = camX + (e.clientX - r.left) / r.width * VW, y = camY + (e.clientY - r.top) / r.height * VH;
    dich = diem().find(d => x >= d.r[0] && x <= d.r[0] + d.r[2] && y >= d.r[1] && y <= d.r[1] + d.r[3]) || null;
    let [tx, ty] = dich ? dich.dung : [x, y];
    if (MOI && !dich) {
      if (tenBD === 'lang' && x < 22 && y >= 175 && y <= 201) [tx,ty] = [6,188];
      if (tenBD === 'trai' && x > W-70 && y >= 114 && y <= 175) [tx,ty] = [W-6,162];
      if (tenBD === 'nha' && y > 228 && Math.abs(x-192) < 26) [tx,ty] = [192,247];
    } else {
      if (!dich && tenBD === 'lang' && x < 20) [tx, ty] = [6, ART ? 165 : 122];
      if (!dich && tenBD === 'trai' && x > W - 40 && y > 76 && y < 140) [tx, ty] = [W - 6, 122];
      if (!dich && tenBD === 'nha' && y > 144 && Math.abs(x - 120) < 24) [tx, ty] = [120, 156];
    }
    loTrinh = timDuong(tx, ty); khoaCua = null;
  }

  function capNhat(dt) {
    if (toi > 0) toi = Math.max(0, toi - dt * 2.2);
    if (dangMo()) { giu.clear(); loTrinh = []; p.buoc = 0; return; }
    const phim = [...giu].pop(), v = 80 * dt;
    let dx = 0, dy = 0;
    if (phim) {
      loTrinh = []; dich = null;
      dx = phim === 'trai' ? -v : phim === 'phai' ? v : 0; dy = phim === 'len' ? -v : phim === 'xuong' ? v : 0;
      if (dung(p.x + dx, p.y + dy)) dx = dy = 0;
      p.huong = phim;
    } else if (loTrinh.length) {
      const [tx, ty] = loTrinh[0], a = tx - p.x, b = ty - p.y, d = Math.hypot(a, b);
      if (d <= v) { p.x = tx; p.y = ty; loTrinh.shift(); }
      else { dx = a / d * v; dy = b / d * v; }
      if (d > .5) p.huong = Math.abs(a) > Math.abs(b) ? (a < 0 ? 'trai' : 'phai') : (b < 0 ? 'len' : 'xuong');
    }
    p.x += dx; p.y += dy; p.buoc = phim || loTrinh.length ? p.buoc + dt * 9 : 0;

    // qua map khác
    if (WORLD?.info(tenBD)) {
      // Use the overview to switch districts; edges of the supplied map are not exits.
    } else if (MOI) {
      if (tenBD==='trai' && p.x>W-10 && p.y>=150 && p.y<=173) return doiMap('lang',22,188,'phai');
      if (tenBD==='lang' && p.x<10 && p.y>=175 && p.y<=201) return doiMap('trai',W-22,162,'trai');
      if (tenBD==='nha' && p.y>244 && Math.abs(p.x-192)<18) return doiMap('trai',168,150,'xuong');
    } else {
      if (tenBD === 'trai' && p.x > W - 10) return doiMap('lang', 20, ART ? 165 : 122, 'phai');
      if (tenBD === 'lang' && p.x < 10) return doiMap('trai', 340, 122, 'trai');
      if (tenBD === 'nha' && p.y > H - 8 && Math.abs(p.x - 120) < 18) return doiMap('trai', 90, 112, 'xuong');
    }

    const ds = diem();
    // tới nơi đã bấm
    if (dich && !loTrinh.length) { const d = dich; dich = null; if (Math.hypot(p.x - d.dung[0], p.y - d.dung[1]) < 12) { p.huong = 'len'; khoaCua = d.id; d.lam(); return; } }
    const gan = ds.find(d => Math.abs(p.x - d.dung[0]) < 10 && Math.abs(p.y - d.dung[1]) < 7);
    if (!gan) khoaCua = null;
    else if (phim === 'len' && khoaCua !== gan.id) { khoaCua = gan.id; giu.clear(); gan.lam(); }
    const chu = gan ? gan.ten : (bao && p.buoc === 0 ? bao : BD[tenBD].ten + ' · bấm vào chỗ muốn tới');
    if (goiY.textContent !== chu) goiY.textContent = chu;
  }

  let camX = 0, camY = 0;
  function khungHinh(t) {
    const dt = Math.min(.05, (t - truoc) / 1000 || 0); capNhat(dt); capNhatThu(dt); truoc = t;
    const cam = (vt, to, nhin) => Math.round(to <= nhin ? (to - nhin) / 2 : Math.max(0, Math.min(to - nhin, vt - nhin / 2)));
    camX = cam(p.x, W, VW); camY = cam(p.y, H, VH);
    g.imageSmoothingEnabled = false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#241a2e'; g.fillRect(0, 0, c.width, c.height);
    g.setTransform(S, 0, 0, S, -camX * S, -camY * S);
    // Clip actors, shadows and the scene at the true map boundary so they never float in the margins.
    g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
    veRia(); veNen(t);
    const z=WORLD?.info(tenBD);
    if(z) {
      const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const dong=motion?dongKhu(z,t):[];
      [...dong,[p.y,()=>veNguoi(t)]].sort((a,b)=>a[0]-b[0]).forEach(v=>v[1]());
    } else if (MOI) {
      // Nền đã có toàn bộ kiến trúc, không vẽ chồng tile cũ.
      if (tenBD === 'lang') veNhanPho();
      const thu = tenBD === 'lang' ? [] : THU.filter(v=>v.map===tenBD).map(v=>[v.y,()=>veThu(v,t)]);
      const dong = tenBD === 'lang' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? phoDong(t) : [];
      [...thu,...dong,[p.y,()=>veNguoi(t)]].sort((a,b)=>a[0]-b[0]).forEach(v=>v[1]());
      if (tenBD === 'lang') veTanCay();
    } else if (ART && tenBD === 'lang') {
      // Chính ảnh nền đã có nhà, biển và công viên. Không vẽ đè bộ tile cũ.
      veNhanPho();
      veNguoi(t);
    } else {
    veXe(t);
    const nhaO = Object.keys(CUA).map(id => id === 'rieng' ? NHA_RIENG : khu.find(k => k.id === id));
    // vẽ theo thứ tự trên -> dưới để nhân vật đứng sau cây thì bị che
    [...BD[tenBD].cay.map(([x, y]) => [y + 22, () => veCay(x, y)]), ...nhaO.map(k => [CUA[k.id][1], () => veNha(k, t)]), ...THU.filter(v => v.map === tenBD).map(v => [v.y, () => veThu(v, t)]), [p.y, () => veNguoi(t)]]
      .sort((a, b) => a[0] - b[0]).forEach(v => v[1]());
    veTroi(t);
    }
    g.restore();
    // dấu chỗ sắp tới
    if (loTrinh.length) { const [x, y] = loTrinh[loTrinh.length - 1], r = 4 + Math.round(Math.sin(t / 120)); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, r + 2, r / 2 + 1, 0, 0, 7); g.stroke(); }
    if (toi > 0) { g.globalAlpha = Math.min(1, toi); o('#1b1026', camX, camY, VW, VH); g.globalAlpha = 1; }
    requestAnimationFrame(khungHinh);
  }

  let chinh = 0;   // người chơi bấm ➖ ➕ để chỉnh độ to nhỏ
  try { chinh = +localStorage.getItem('thitran:phong') || 0; } catch (e) {}
  function canKhung() {
    const dpr = window.devicePixelRatio || 1, rong = innerWidth * dpr, cao = innerHeight * dpr;
    const vua = Math.max(1, Math.floor(Math.min(rong / 200, cao / 280)));
    const vuaMoi = Math.min(rong/W,cao/H);
    // Desktop giữ đúng góc nhìn đã duyệt; màn hình dọc có camera cuộn theo nhân vật.
    const coMoi = tenBD==='nha' ? vuaMoi : WORLD?.info(tenBD) ? Math.max(rong/W,cao/H) : Math.max(vuaMoi,cao/H*.78);
    S = (MOI||WORLD?.info(tenBD)) ? Math.max(.65, coMoi*Math.pow(1.25,chinh)) : ART && tenBD === 'lang' ? Math.max(.75, Math.min(rong / W, cao / H) * Math.pow(1.25, chinh)) : Math.max(1, vua + chinh);
    VW = Math.ceil(rong / S); VH = Math.ceil(cao / S);
    c.width = VW * S; c.height = VH * S; c.style.width = c.width / dpr + 'px'; c.style.height = c.height / dpr + 'px';
  }
  function doiCo(n) {
    const truocDo = S; chinh += n; canKhung();
    if (S === truocDo || S > 12) { chinh -= n; canKhung(); }
    try { localStorage.setItem('thitran:phong', chinh); } catch (e) {}
  }

  function veNhanPho() {
    // Nhãn nhỏ ở phía trên cửa giúp nhận ra bốn khu trải nghiệm.
    const ds = MOI ? [
      ...(TRUONG_MOI ? [] : [['Trường học',44,81]]), ...(TRA_MOI ? [] : [['Quán trà',296,128]]), ['← Khu trọ',15,183]
    ] : [
      ['Trường học',187,27], ['Quán trà',67,198],
      ['Quán cà phê',183,198], ['← Khu trọ',23,157]
    ];
    g.font = 'bold 7px system-ui,sans-serif'; g.textAlign = 'center';
    for (const [ten,x,y] of ds) {
      const w = g.measureText(ten).width + 10;
      g.fillStyle = '#243a40e0'; g.beginPath(); g.roundRect(x-w/2,y-5,w,10,2); g.fill();
      g.fillStyle = '#fff8e7'; g.fillText(ten,x,y+2.5);
    }
  }

  // phần ngoài rìa map: kéo dài cỏ, đường, biển cho kín màn hình
  function veRia() {
    if (MOI || tenBD === 'nha' || (ART && tenBD === 'lang')) return;   // không kéo dài ảnh nền
    for (let y = Math.floor(camY / 16) * 16; y < camY + VH; y += 16) for (let x = Math.floor(camX / 16) * 16; x < camX + VW; x += 16) {
      if (x >= 0 && y >= 0 && x + 16 <= W && y + 16 <= H) continue;
      if (tenBD === 'lang' && x >= 416) { o('#3c82c0', x, y, 16, 16); if (nhieu(x, y) > .7) o('#bfe8ff', x + 4, y + 8, 7, 1); continue; }
      T(0, 24, x, y);
      const duong = tenBD === 'lang' ? (x < 0 && ((y >= 112 && y < 144) || (y >= 256 && y < 288))) : (x >= W && y === 112);
      if (duong) T(tenBD === 'lang' ? 10 : 1, tenBD === 'lang' ? 19 : 20, x, y);
      else if (nhieu(x, y) > .82) T([31, 33, 36][Math.floor(nhieu(y, x + 3) * 3)], 10, x, y - 16, 1, 2);
    }
  }

  function veBanDo() {
    c = el('canvas', { width:VW * S, height:VH * S, tabIndex:0 });
    c.setAttribute('aria-label', 'Bản đồ, bấm vào chỗ muốn đi tới');
    g = c.getContext('2d');
    goiY = el('p', { id:'goi-y' });
    $('ban-do').replaceChildren(c, goiY);
    c.onpointerdown = bam;
    addEventListener('resize', canKhung); canKhung();
    const PHIM = { arrowup:'len', w:'len', arrowdown:'xuong', s:'xuong', arrowleft:'trai', a:'trai', arrowright:'phai', d:'phai' };
    addEventListener('keydown', e => { const h = PHIM[e.key.toLowerCase()]; if (h && !dangMo()) { e.preventDefault(); giu.add(h); } });
    addEventListener('keyup', e => giu.delete(PHIM[e.key.toLowerCase()]));
    addEventListener('blur', () => giu.clear());
    requestAnimationFrame(khungHinh);
  }

  // ---------- Bản đồ tổng quan và hành trình ----------
  const LEGACY_ZONES=[{id:'port',name:'Công ty PIO',icon:'🏢'},{id:'lang',name:'Thành phố cũ',icon:'🏙️'},{id:'trai',name:'Khu trọ',icon:'🏡'},{id:'nha',name:'Phòng riêng',icon:'🛏️'}];
  function vaoKhu(id) {
    if($('hop').open) $('hop').close();
    const z=WORLD?.info(id);
    if(z&&!z.legacy&&z.available) return doiMap(id,...WORLD.local(z,...z.spawn),'xuong');
    if(z?.legacy) id=z.legacy;
    if(id==='nha') return doiMap('nha',MOI?192:120,MOI?214:120,'xuong');
    if(id==='trai') return doiMap('trai',MOI?168:90,MOI?150:112,'xuong');
    if(id==='lang'||id==='port'||id==='company') {
      const at=BD.lang.cua[id==='port'||id==='company'?'ben-cang':'truong-hoc'];
      return doiMap('lang',at[0],at[1]+(MOI?8:7),'len');
    }
  }
  function moBanDo() {
    if(!WORLD) return;
    WORLD.select(moHop('Bản đồ thành phố PIO','world'),el,vaoKhu,tenBD);
  }
  function moDiemMoi(ten,noiDung) {
    const v=moHop('📍 '+ten,'journey');
    v.append(el('p',{textContent:noiDung}),el('button',{textContent:'🗺️ Xem bản đồ',onclick:moBanDo}));
  }
  const HANH_TRINH='city:journey:v1';
  const VIEC=[
    ['contact','Liên hệ khách hàng'],
    ['quote','Gửi báo giá'],
    ['booking','Theo dõi booking lô hàng'],
    ['status','Cập nhật tình hình vận chuyển']
  ];
  const ngayVN=()=>{const a=phanGioVN();return [a.year,a.month,a.day].join('-');};
  const macDinhHT=()=>({name:'Thảo',visited:{},days:{}});
  const docHT=async()=>{
    const a=await doc(HANH_TRINH,macDinhHT());
    return {name:typeof a?.name==='string'?a.name:'Thảo',visited:a?.visited&&typeof a.visited==='object'?a.visited:{},days:a?.days&&typeof a.days==='object'?a.days:{}};
  };
  let dayQueue=Promise.resolve();
  function suaHT(fn){
    const task=dayQueue.catch(()=>{}).then(async()=>{const a=await docHT();if(fn(a)!==false) await luu(HANH_TRINH,a);return a;});
    dayQueue=task.catch(()=>{});return task;
  }
  const daTham=new Set();
  function ghiChuyenDi(id){
    if(daTham.has(id))return;
    daTham.add(id);
    suaHT(a=>{if(a.visited[id])return false;a.visited={...a.visited,[id]:ngayVN()};}).catch(()=>{daTham.delete(id);});
  }
  async function moHanhTrinh(){
    const v=moHop('Nhật ký hành trình','journey');v.className='city-journey';
    v.append(el('p',{textContent:'Đang tải hành trình…'}));
    const ve=a=>{
      if(!v.isConnected)return;
      const ngay=ngayVN(), today=Array.isArray(a.days[ngay])?a.days[ngay]:[];
      const zoneList=WORLD?.zones||LEGACY_ZONES;
      const info={...Object.fromEntries(LEGACY_ZONES.map(z=>[z.id,z])),...Object.fromEntries(zoneList.map(z=>[z.id,z]))};
      const ids=zoneList.map(z=>z.id), visited=ids.filter(id=>a.visited[id]);
      const allVisited=Object.keys(info).filter(id=>a.visited[id]);
      const all=Object.values(a.days).filter(Array.isArray).reduce((sum,day)=>sum+VIEC.filter(([id])=>day.includes(id)).length,0);
      const work=VIEC.filter(([id])=>today.includes(id)).length, coins=allVisited.length*15+all*10, level=coins>=300?3:coins>=100?2:1;
      const xp=Number($('diem')?.textContent)||0;
      const avatar=el('canvas',{width:64,height:110,className:'city-avatar'});avatar.setAttribute('aria-hidden','true');
      const ag=avatar.getContext('2d');ag.imageSmoothingEnabled=false;
      if(nhanVatMoi.complete&&nhanVatMoi.naturalWidth) ag.drawImage(nhanVatMoi,64,0,32,55,0,0,64,110);
      const profile=el('div',{className:'journey-profile'},nhanVatMoi.complete&&nhanVatMoi.naturalWidth?avatar:el('span',{textContent:'👩🏻‍💼'}));
      const name=el('input',{type:'text',maxLength:24,value:a.name||'Thảo',ariaLabel:'Tên nhân vật'});
      const save=el('button',{textContent:'Lưu tên',onclick:async()=>{const n=name.value.trim();if(!n)return;save.disabled=true;try{ve(await suaHT(x=>{x.name=n;}));}catch(e){save.disabled=false;}}});
      const prog=el('progress',{max:100,value:work*25,ariaLabel:'Tiến độ công việc hôm nay'});
      profile.append(el('div',{className:'journey-profile-info'},el('div',{className:'journey-name'},name,save),
        el('b',{textContent:'Cấp '+(1+Math.floor(xp/100))+' · '+xp+' XP'}),
        el('span',{textContent:'Công việc hôm nay: '+work*25+'%'}),prog,
        el('span',{textContent:'🪙 '+coins+' xu hành trình (điểm trò chơi)'})));
      const card=(title,...children)=>el('section',{className:'journey-card'},el('h3',{textContent:title}),...children);
      const tasks=VIEC.map(([id,title])=>{
        const check=el('input',{type:'checkbox',checked:today.includes(id)});
        check.onchange=async()=>{const wanted=check.checked;check.disabled=true;try{ve(await suaHT(x=>{const values=new Set(Array.isArray(x.days[ngay])?x.days[ngay]:[]);if(wanted)values.add(id);else values.delete(id);x.days={...x.days,[ngay]:[...values]};}));}catch(e){check.checked=!wanted;check.disabled=false;}};
        return el('label',{className:'journey-task'},check,el('span',{textContent:title}),el('small',{textContent:'+10 xu'}));
      });
      const main=card('Nhiệm vụ chính',el('b',{textContent:(a.visited.company||a.visited.port)?'✓ Đã đến công ty PIO':'⭐ Bắt đầu hành trình tại PIO'}),
        el('p',{textContent:'Đi đến công ty để mở HT Sale và làm việc.'}),
        el('button',{className:'chinh',textContent:'Đi đến PIO',onclick:()=>vaoKhu('company')}));
      const workCard=card('Công việc hôm nay',el('small',{textContent:'Tự đánh dấu sau khi hoàn thành; chưa đồng bộ trạng thái từ HT Sale.'}),...tasks,
        el('button',{textContent:'Mở HT Sale',onclick:()=>moKhu('ben-cang')}));
      const explore=card('Khám phá thành phố',el('strong',{textContent:visited.length+' / '+ids.length+' khu đã ghé'}),
        el('progress',{max:Math.max(1,ids.length),value:visited.length,ariaLabel:'Số khu đã khám phá'}),
        el('div',{className:'journey-places'},...zoneList.map(z=>el('button',{textContent:(visited.includes(z.id)?'✓ ':z.icon+' ')+z.name,onclick:()=>vaoKhu(z.id)}))),
        ...(WORLD?[el('button',{textContent:'Mở bản đồ',onclick:moBanDo})]:[]));
      const ach=[['⚓','Bắt đầu hành trình',allVisited.length>=1],['🧭','Nhà thám hiểm',allVisited.length>=3],['🌎','Khám phá mọi khu',visited.length===ids.length&&ids.length>0],['🏆','Một ngày năng suất',Object.values(a.days).some(d=>Array.isArray(d)&&VIEC.every(([id])=>d.includes(id)))]];
      const awards=card('Thành tựu',el('div',{className:'journey-awards'},...ach.map(([icon,txt,done])=>el('div',{className:done?'earned':'locked'},el('span',{textContent:icon}),el('b',{textContent:txt}),el('small',{textContent:done?'Đã đạt':'Chưa mở'})))));
      const growth=card('Phát triển PIO trong game',el('div',{className:'journey-growth'},...['🏠','🏢','🏙️'].map((icon,i)=>el('div',{className:level>=i+1?'earned':'locked'},el('span',{textContent:icon}),el('b',{textContent:'Lv.'+(i+1)}),el('small',{textContent:[0,100,300][i]+' xu'})))),el('small',{textContent:'Cấp độ là tiến trình trò chơi, không phải doanh thu thật.'}));
      const history=card('Nhật ký khám phá',...(allVisited.length?allVisited.sort((x,y)=>String(a.visited[y]).localeCompare(String(a.visited[x]))).map(id=>el('div',{className:'journey-event',textContent:info[id].icon+' '+info[id].name+' · '+a.visited[id].split('-').reverse().join('/')})):[el('p',{textContent:'Chưa có chuyến khám phá nào.'})]),
        el('button',{textContent:'📔 Mở sổ nhật ký riêng',onclick:()=>moKhu('nhat-ky')}));
      v.replaceChildren(profile,el('div',{className:'journey-grid'},main,workCard,explore,awards,growth,history));
    };
    try{await dayQueue;ve(await docHT());}catch(e){v.textContent='Chưa đọc được hành trình. Kiểm tra mạng rồi mở lại (không làm mất dữ liệu cũ).';}
  }

  // ---------- các nút tiện ích ----------
  function moHop(ten, kieu='') {
    $('hop').dataset.kieu=kieu;
    $('hop-ten').textContent=ten;
    const v=el('div');
    $('hop-noi-dung').replaceChildren(v);
    if (!$('hop').open) $('hop').showModal();
    return v;
  }

  // Lịch tháng dùng ngày Việt Nam, với thứ Hai là cột đầu và lịch làm việc chung với ca tự động.
  const soNgayThang=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
  const thuCuaNgay=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).getUTCDay();
  function moLich() {
    const v=moHop('🗓️ Lịch tháng','lich');
    const ngayHT=()=>{const a=phanGioVN();return {y:Number(a.year),m:Number(a.month),d:Number(a.day)};};
    let chon=ngayHT(), y=chon.y, m=chon.m;
    const tieuDe=el('h3',{className:'lich-thang'});
    const lui=el('button',{className:'lich-chuyen',type:'button',textContent:'‹',onclick:()=>chuyen(-1)});
    const toi=el('button',{className:'lich-chuyen',type:'button',textContent:'›',onclick:()=>chuyen(1)});
    lui.setAttribute('aria-label','Tháng trước'); toi.setAttribute('aria-label','Tháng sau');
    const homNay=el('button',{className:'lich-hom-nay',type:'button',textContent:'Hôm nay',onclick:()=>{
      chon=ngayHT(); y=chon.y; m=chon.m; veThang();
    }});
    const grid=el('div',{className:'lich-grid'});
    const chiTiet=el('div',{className:'lich-chi-tiet'});
    const legend=el('div',{className:'lich-chu-giai'},
      ...[['ngay','Ngày làm việc'],['sang','Thứ Bảy · nửa ngày'],['nghi','Ngày nghỉ'],['le','Ngày lễ']].map(([loai,ten])=>
        el('span',{},el('i',{className:'lich-cham ca-'+loai}),ten)));
    const nutNgay=new Map();
    function veChiTiet() {
      const thu=thuCuaNgay(chon.y,chon.m,chon.d), ca=lichCa(thu,chon.y,chon.m,chon.d);
      const al=LICH.am(chon.d,chon.m,chon.y), tk=LICH.tiet(chon.d,chon.m,chon.y), kn=LICH.kyNiem(chon.d,chon.m,chon.y);
      chiTiet.className='lich-chi-tiet'+(ca.loai==='nghi'?' nghi':ca.loai==='le'?' le':'');
      const oCty=el('small'), khoa=chon.y+'-'+String(chon.m).padStart(2,'0')+'-'+String(chon.d).padStart(2,'0');
      GIOCTY.doc(khoa).then(ds=>{
        const p=GIOCTY.tong(ds);
        if(p)oCty.textContent='🕰️ Mở web: '+GIOCTY.lau(p)+' ('+GIOCTY.gio(ds[0][0])+' – '+GIOCTY.gio(ds[ds.length-1][1])+')';
      }).catch(()=>{});
      chiTiet.replaceChildren(
        el('div',{},el('b',{textContent:THU_VI[thu]+', '+chon.d+'/'+chon.m+'/'+chon.y}),
          el('small',{textContent:'Âm lịch '+al.ngay+'/'+al.thang+(al.nhuan?' nhuận':'')+' năm '+LICH.canChi(al.nam)}),
          el('small',{textContent:'Tiết '+tk.ten+(tk.batDau?' (bắt đầu hôm nay)':' (ngày thứ '+tk.ngayThu+')')+' · '+tk.ke+' từ '+tk.keNgay}),
          ...[ca.le&&'🎉 '+ca.le+(chon.y===2027&&chon.m===2?' (theo lịch công chức, PIO có thể khác)':''), kn&&'🌸 '+kn].filter(Boolean).map(t=>el('small',{className:'lich-le',textContent:t})),
          el('small',{textContent:ca.loai==='nghi'?'Nghỉ theo lịch tuần':ca.loai==='le'?'Được nghỉ':'Lịch làm việc tại PIO'}), oCty),
        el('span',{className:'lich-gio',textContent:ca.gio}));
      for(const [d, nut] of nutNgay) {
        const selected=chon.y===y&&chon.m===m&&chon.d===d;
        nut.className=nut.dataset.co+(selected?' dang-chon':'');
        nut.setAttribute('aria-pressed',String(selected));
      }
    }
    function veThang() {
      const hn=ngayHT();
      tieuDe.textContent='Tháng '+m+' · '+y;
      nutNgay.clear();
      const ds=['T2','T3','T4','T5','T6','T7','CN'].map((ten,i)=>el('span',{
        className:'lich-thu'+(i>=5?' cuoi-tuan':''),textContent:ten
      }));
      const dau=(thuCuaNgay(y,m,1)+6)%7, n=soNgayThang(y,m);
      for(let i=0;i<dau;i++)ds.push(el('span',{className:'lich-trong'}));
      for(let d=1;d<=n;d++){
        const thu=thuCuaNgay(y,m,d), ca=lichCa(thu,y,m,d), kn=LICH.kyNiem(d,m,y), al=LICH.am(d,m,y), laHomNay=hn.y===y&&hn.m===m&&hn.d===d;
        const co='lich-o ca-'+ca.loai+(kn?' ky-niem':'')+(laHomNay?' hom-nay':'');
        const nut=el('button',{className:co,type:'button',onclick:()=>{
          chon={y,m,d};veChiTiet();
        }},el('span',{textContent:String(d)}),el('small',{className:'lich-am',textContent:al.ngay===1||d===1?al.ngay+'/'+al.thang:String(al.ngay)}),el('i',{className:'lich-cham'}));
        nut.dataset.co=co;
        nut.setAttribute('aria-label',THU_VI[thu]+', '+d+'/'+m+'/'+y+' · '+ca.gio+[ca.le,kn].filter(Boolean).map(t=>' · '+t).join(''));
        nut.title=[ca.le,kn].filter(Boolean).join(' · ');
        if(laHomNay)nut.setAttribute('aria-current','date');
        nutNgay.set(d,nut);ds.push(nut);
      }
      for(let i=0;i<(7-(dau+n)%7)%7;i++)ds.push(el('span',{className:'lich-trong'}));
      grid.replaceChildren(...ds);
      veChiTiet();
    }
    function chuyen(n){
      const next=new Date(Date.UTC(y,m-1+n,1));
      y=next.getUTCFullYear(); m=next.getUTCMonth()+1;
      chon={y,m,d:Math.min(chon.d,soNgayThang(y,m))};
      veThang();
    }
    v.append(el('div',{className:'lich-dieu-huong'},lui,tieuDe,toi,homNay),grid,legend,chiTiet);
    veThang();
  }
  const TP = { 'TP. Hồ Chí Minh':[10.78,106.70], 'Hà Nội':[21.03,105.85], 'Hải Phòng':[20.86,106.68], 'Đà Nẵng':[16.05,108.22], 'Cần Thơ':[10.04,105.75], 'Bình Dương':[10.98,106.65] };
  const troi = m => m === 0 ? ['☀️','Trời quang'] : m <= 3 ? ['⛅','Có mây'] : m <= 48 ? ['🌫️','Sương mù'] : m <= 67 || (m >= 80 && m <= 82) ? ['🌧️','Mưa'] : m >= 95 ? ['⛈️','Dông'] : ['☁️','Nhiều mây'];
  async function layTroi(tp) {
    const [a, b] = TP[tp] || TP['TP. Hồ Chí Minh'];
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${a}&longitude=${b}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=4`);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  async function capNhatTroi() {
    const tp = await doc('thanhpho', 'TP. Hồ Chí Minh');
    try {
      const d = await layTroi(tp), [i, chu] = troi(d.current.weather_code);
      $('troi').textContent = `${i} ${Math.round(d.current.temperature_2m)}°C · ${chu}`; $('troi').title = tp;
    } catch (e) { $('troi').textContent = '🌤️ Chưa xem được trời'; }
  }
  async function moThoiTiet() {
    const v = moHop('🌤️ Thời tiết'), kq = el('div');
    const chon = el('select', {}, ...Object.keys(TP).map(t => el('option', { value:t, textContent:t })));
    chon.value = await doc('thanhpho', 'TP. Hồ Chí Minh');
    const tai = async () => {
      kq.textContent = 'Đang xem trời…';
      try {
        const d = await layTroi(chon.value), [i, chu] = troi(d.current.weather_code);
        kq.replaceChildren(el('div', { className:'the to', textContent:`${i} ${Math.round(d.current.temperature_2m)}°C · ${chu}` }),
          ...d.daily.time.map((ngay, n) => el('div', { className:'the', textContent:`${n ? ngay.slice(8) + '/' + ngay.slice(5, 7) : 'Hôm nay'}: ${troi(d.daily.weather_code[n])[0]} ${Math.round(d.daily.temperature_2m_min[n])}–${Math.round(d.daily.temperature_2m_max[n])}°C · mưa ${d.daily.precipitation_probability_max[n]}%` })),
          el('small', { textContent:'Nguồn: open-meteo.com' }));
      } catch (e) { kq.textContent = 'Không xem được thời tiết. Kiểm tra mạng rồi thử lại.'; }
    };
    chon.onchange = async () => { await luu('thanhpho', chon.value); tai(); capNhatTroi(); };
    v.append(chon, kq); tai();
  }
  async function moDienThoai() {
    const v = moHop('📱 Điện thoại');
    const so = await doc('danhba', []);
    const ten = el('input', { placeholder:'Tên' }), sdt = el('input', { placeholder:'Số điện thoại', inputMode:'tel' }), ds = el('div');
    const ve = () => ds.replaceChildren(...so.map((n, i) => el('div', { className:'the hang' }, el('span', { textContent:n.ten + ' · ' + n.so }),
      el('a', { href:'tel:' + n.so, textContent:'📞 Gọi' }), el('a', { href:'https://zalo.me/' + n.so, target:'_blank', rel:'noopener', textContent:'💬 Zalo' }),
      el('button', { textContent:'Xoá', onclick:() => { so.splice(i, 1); luu('danhba', so); ve(); } }))));
    const them = el('button', { className:'chinh', textContent:'Thêm số', onclick:() => {
      const s0 = sdt.value.replace(/[^0-9+]/g, ''); if (!ten.value.trim() || !s0) return;
      so.push({ ten:ten.value.trim(), so:s0 }); luu('danhba', so); ten.value = sdt.value = ''; ve();
    }});
    v.append(el('div', { className:'apps' }, el('button', { textContent:'🏢 HT Sale', onclick:() => moKhu('ben-cang') }), el('button', { textContent:'📔 Nhật ký', onclick:() => moKhu('nhat-ky') }), el('button', { textContent:'🌤️ Thời tiết', onclick:moThoiTiet })),
      el('p', { textContent:'Danh bạ người quen' }), ten, sdt, them, ds,
      el('p', {}, el('button', { textContent:'Đăng xuất (cả HT Sale)', onclick:TK.dangXuat })));
    ve();
  }

  // Bảng giờ mở web trong ngày và 7 ngày gần đây (dữ liệu do GIOCTY trong lich.js ghi).
  async function moGioLam() {
    const v = moHop('🕰️ Một ngày của bà', 'gio');
    const tom = el('p', { textContent:'Đang tải…' }), thanh = el('div', { className:'giothanh' }), tuan = el('div', { className:'giotuan' });
    v.append(tom, thanh, el('div', { className:'giomoc' }, ...['00:00','06:00','12:00','18:00','24:00'].map(t => el('span', { textContent:t }))), tuan);
    const D = 0, C = 1440, pt = x => (Math.max(D, Math.min(C, x)) - D) / (C - D) * 100;
    const khoang = (a, b, o = {}) => { const i = el('i', o); i.style.left = pt(a) + '%'; i.style.width = Math.max(.5, pt(b) - pt(a)) + '%'; return i; };
    const dau = ds => ds.length ? GIOCTY.gio(ds[0][0]) + ' – ' + GIOCTY.gio(ds[ds.length - 1][1]) : '—';
    try {
      await GIOCTY.ghi();
      const homNay = GIOCTY.bayGio().ngay;
      const ngay = [...Array(7)].map((_, i) => new Date(Date.parse(homNay) - i * 864e5).toISOString().slice(0, 10));
      const kq = await Promise.all(ngay.map(GIOCTY.doc));
      const ds = kq[0];
      tom.textContent = ds.length ? 'Hôm nay mở web từ ' + GIOCTY.gio(ds[0][0]) + ' · tổng ' + GIOCTY.lau(GIOCTY.tong(ds)) : 'Chưa có dữ liệu hôm nay.';
      thanh.replaceChildren(...ds.map(([a, b]) => khoang(a, b, { title:GIOCTY.gio(a) + ' – ' + GIOCTY.gio(b) })));
      tuan.replaceChildren(...ngay.map((n, i) => el('div', {}, el('span', { textContent:n.slice(8) + '/' + n.slice(5, 7) }), el('span', { textContent:dau(kq[i]) }), el('b', { textContent:kq[i].length ? GIOCTY.lau(GIOCTY.tong(kq[i])) : '' }))));
    } catch (e) { tom.textContent = 'Chưa tải được giờ, kiểm tra mạng rồi mở lại nha.'; }
  }

  return {
    dangKy: k => khu.push(k),
    danhSach: () => khu,
    khoiDong() {
      veBanDo();
      $('dong-web').onclick = () => $('web').close();
      $('n-thoitiet').onclick = moThoiTiet; $('troi').onclick = moThoiTiet;
      $('n-nho').onclick = () => doiCo(-1); $('n-to').onclick = () => doiCo(1);
      capNhatTroi(); setInterval(capNhatTroi, 30 * 60000);
      $('n-dienthoai').onclick = moDienThoai;
      $('n-nhatky').onclick = () => moKhu('nhat-ky');
      $('n-giolam').onclick = moGioLam;
      if($('n-world')){$('n-world').onclick=moBanDo;$('n-world').disabled=!WORLD;}
      if($('n-journey'))$('n-journey').onclick=moHanhTrinh;
      addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!dangMo()&&!e.repeat&&WORLD)moBanDo();});
      $('n-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
      $('dong').onclick = () => $('hop').close();
      $('ngay').onclick=moLich;
      if($('vi-tri'))$('vi-tri').textContent=BD[tenBD].ten;
      veDiem();
      const capNhatNgay=()=>{capNhatGio();capNhatCa();};
      capNhatNgay();
      ghiChuyenDi(tenBD);
      setInterval(capNhatNgay,15000);
      addEventListener('focus',capNhatNgay);
      if(document.addEventListener)document.addEventListener('visibilitychange',()=>{
        if(!document.hidden)capNhatNgay();
      });
    }
  };
})();
