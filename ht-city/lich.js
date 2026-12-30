// Âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7), tiết khí và ngày lễ.
const LICH = (() => {
  const INT = Math.floor, PI = Math.PI;
  const jd = (d, m, y) => { const a = INT((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + INT((153 * M + 2) / 5) + 365 * Y + INT(Y / 4) - INT(Y / 100) + INT(Y / 400) - 32045; };
  const socNgay = k => {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let J = 2415020.75933 + 29.53058868 * k + .0001178 * T2 - .000000155 * T3 + .00033 * Math.sin((166.56 + 132.87 * T - .009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - .0000333 * T2 - .00000347 * T3, Mp = 306.0253 + 385.81691806 * k + .0107306 * T2 + .00001236 * T3, F = 21.2964 + 390.67050646 * k - .0016528 * T2 - .00000239 * T3;
    let C = (.1734 - .000393 * T) * Math.sin(M * dr) + .0021 * Math.sin(2 * dr * M) - .4068 * Math.sin(Mp * dr) + .0161 * Math.sin(2 * dr * Mp) - .0004 * Math.sin(3 * dr * Mp) + .0104 * Math.sin(2 * dr * F) - .0051 * Math.sin((M + Mp) * dr) - .0074 * Math.sin((M - Mp) * dr) + .0004 * Math.sin((2 * F + M) * dr) - .0004 * Math.sin((2 * F - M) * dr) - .0006 * Math.sin((2 * F + Mp) * dr) + .001 * Math.sin((2 * F - Mp) * dr) + .0005 * Math.sin((2 * Mp + M) * dr);
    const dt = T < -11 ? .001 + .000839 * T + .0002261 * T2 - .00000845 * T3 - .000000081 * T * T3 : -.000278 + .000265 * T + .000262 * T2;
    return INT(J + C - dt + .5 + 7 / 24);
  };
  // kinh độ mặt trời (độ) lúc 0 giờ Việt Nam của ngày Julius n
  const kinhDo = n => {
    const T = (n - .5 - 7 / 24 - 2451545) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.5291 + 35999.0503 * T - .0001559 * T2 - .00000048 * T * T2;
    const L = 280.46645 + 36000.76983 * T + .0003032 * T2 + (1.9146 - .004817 * T - .000014 * T2) * Math.sin(dr * M) + (.019993 - .000101 * T) * Math.sin(dr * 2 * M) + .00029 * Math.sin(dr * 3 * M);
    return ((L % 360) + 360) % 360;
  };
  const cung = n => INT(kinhDo(n) / 30);
  const thang11 = y => { const k = INT((jd(31, 12, y) - 2415021) / 29.530588853); const n = socNgay(k); return cung(n) >= 9 ? socNgay(k - 1) : n; };
  const nhuan = a => { const k = INT((a - 2415021.076998695) / 29.530588853 + .5); let i = 1, c = cung(socNgay(k + i)), truoc; do { truoc = c; i++; c = cung(socNgay(k + i)); } while (c !== truoc && i < 14); return i - 1; };
  function am(d, m, y) {
    const n = jd(d, m, y), k = INT((n - 2415021.076998695) / 29.530588853);
    let dau = socNgay(k + 1); if (dau > n) dau = socNgay(k);
    let a = thang11(y), b = a, nam;
    if (a >= dau) { nam = y; a = thang11(y - 1); } else { nam = y + 1; b = thang11(y + 1); }
    const lech = INT((dau - a) / 29); let thang = lech + 11, laNhuan = false;
    if (b - a > 365) { const r = nhuan(a); if (lech >= r) { thang = lech + 10; laNhuan = lech === r; } }
    if (thang > 12) thang -= 12;
    if (thang >= 11 && lech < 4) nam -= 1;
    return { ngay: n - dau + 1, thang, nam, nhuan: laNhuan };
  }
  const canChi = y => ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'][(y + 6) % 10] + ' ' + ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'][(y + 8) % 12];
  const TIET = ['Xuân phân','Thanh minh','Cốc vũ','Lập hạ','Tiểu mãn','Mang chủng','Hạ chí','Tiểu thử','Đại thử','Lập thu','Xử thử','Bạch lộ','Thu phân','Hàn lộ','Sương giáng','Lập đông','Tiểu tuyết','Đại tuyết','Đông chí','Tiểu hàn','Đại hàn','Lập xuân','Vũ thủy','Kinh trập'];
  const soTiet = n => INT(kinhDo(n + 1) / 15);   // tiết có hiệu lực trong ngày n
  function tiet(d, m, y) {
    const n = jd(d, m, y), i = soTiet(n);
    let dau = n; while (soTiet(dau - 1) === i) dau--;
    let sau = n + 1; while (soTiet(sau) === i) sau++;
    const x = new Date(Date.UTC(y, m - 1, d + sau - n));
    return { ten: TIET[i], ngayThu: n - dau + 1, batDau: n === dau, ke: TIET[(i + 1) % 24], keNgay: x.getUTCDate() + '/' + (x.getUTCMonth() + 1) };
  }
  // Ngày được nghỉ (chưa tính nghỉ bù)
  function leGoc(d, m, y) {
    if (y === 2027 && m === 2 && d >= 4 && d <= 10) return 'Nghỉ Tết Đinh Mùi';
    const a = am(d, m, y), mai = new Date(Date.UTC(y, m - 1, d + 1)), b = am(mai.getUTCDate(), mai.getUTCMonth() + 1, mai.getUTCFullYear());
    if (y !== 2027 && ((b.ngay === 1 && b.thang === 1) || (a.thang === 1 && a.ngay <= 4 && !a.nhuan))) return 'Tết Nguyên đán';
    if (a.thang === 3 && a.ngay === 10 && !a.nhuan) return 'Giỗ Tổ Hùng Vương';
    const s = d + '/' + m;
    if (s === '1/1') return 'Tết Dương lịch';
    if (s === '30/4') return 'Giải phóng miền Nam';
    if (s === '1/5') return 'Quốc tế Lao động';
    if (s === '2/9') return 'Quốc khánh';
    if ((y === 2027 && s === '3/9') || (y === 2026 && s === '1/9')) return 'Nghỉ Quốc khánh';
    if (s === '24/11' && y >= 2026) return 'Ngày Văn hóa Việt Nam';
    return '';
  }
  // lễ rơi vào Chủ nhật thì nghỉ bù ngày làm việc kế tiếp
  function le(d, m, y) {
    const goc = leGoc(d, m, y); if (goc) return goc;
    const t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCDay() === 0 || (y === 2027 && m === 2)) return '';
    for (let i = 1; i <= 4; i++) {
      const x = new Date(Date.UTC(y, m - 1, d - i)), ten = leGoc(x.getUTCDate(), x.getUTCMonth() + 1, x.getUTCFullYear());
      if (x.getUTCDay() === 0 && ten) return 'Nghỉ bù ' + ten;
      if (!ten) break;
    }
    return '';
  }
  // Ngày kỷ niệm, vẫn đi làm
  function kyNiem(d, m, y) {
    const a = am(d, m, y), duong = { '14/2':'Valentine', '8/3':'Quốc tế Phụ nữ', '1/6':'Quốc tế Thiếu nhi', '28/6':'Ngày Gia đình Việt Nam', '27/7':'Thương binh Liệt sĩ', '10/10':'Giải phóng Thủ đô', '13/10':'Ngày Doanh nhân', '20/10':'Phụ nữ Việt Nam', '31/10':'Halloween', '20/11':'Nhà giáo Việt Nam', '22/12':'Quân đội Nhân dân', '24/12':'Đêm Giáng sinh', '25/12':'Giáng sinh' }[d + '/' + m];
    const amL = a.nhuan ? '' : { '15/1':'Rằm tháng Giêng', '3/3':'Tết Hàn thực', '15/4':'Phật Đản', '5/5':'Tết Đoan ngọ', '15/7':'Vu Lan', '15/8':'Tết Trung thu', '23/12':'Ông Công, Ông Táo' }[a.ngay + '/' + a.thang];
    return [duong, amL].filter(Boolean).join(' · ');
  }
  return { am, canChi, tiet, le, kyNiem };
})();

// Giờ mở web mỗi ngày (giờ Việt Nam): lưu các đoạn [bắt đầu, kết thúc] tính bằng phút trong ngày.
const GIOCTY = (() => {
  const API = 'https://ht-sale-api.htsale-logistics.workers.dev';
  const goi = async (duong, body) => {
    let tk = ''; try { tk = localStorage.getItem('ht_token') || ''; } catch (e) {}
    if (!tk) throw new Error('chưa đăng nhập');
    const r = await fetch(API + duong, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + tk, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  const bayGio = () => { const t = new Date(Date.now() + 7 * 36e5); return { ngay: t.toISOString().slice(0, 10), phut: t.getUTCHours() * 60 + t.getUTCMinutes() }; };
  const doc = async ngay => (await goi('/kho?k=' + encodeURIComponent('congty:gio:' + ngay))).v || [];
  // nối dài đoạn đang chạy; nghỉ quá 3 phút (tắt web, máy ngủ) thì mở đoạn mới
  function noi(ds, phut) {
    const c = ds[ds.length - 1];
    if (c && phut >= c[0] && phut - c[1] <= 3) c[1] = Math.max(c[1], phut); else ds.push([phut, phut]);
    return ds;
  }
  let dang = false;
  async function ghi() {
    if (dang) return; dang = true;
    try { const { ngay, phut } = bayGio(); await goi('/kho', { k: 'congty:gio:' + ngay, v: noi(await doc(ngay), phut) }); }
    catch (e) {}   // chưa đăng nhập hoặc mất mạng: phút sau ghi tiếp
    finally { dang = false; }
  }
  const gio = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  const lau = p => Math.floor(p / 60) + ' giờ ' + p % 60 + ' phút';
  const tong = (ds, tu = 0, den = 1440) => ds.reduce((s, [a, b]) => s + Math.max(0, Math.min(b, den) - Math.max(a, tu)), 0);
  if (typeof document !== 'undefined') {
    setTimeout(ghi, 3000); setInterval(ghi, 60000);
    document.addEventListener('visibilitychange', ghi);
  }
  return { doc, ghi, noi, gio, lau, tong, bayGio };
})();
