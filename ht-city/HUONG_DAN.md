# HT City: hướng dẫn cho Claude xây từng khu

Dữ liệu lưu theo tài khoản trên Cloudflare qua `api.doc` / `api.luu` (tk.js). Cả hai có thể báo lỗi khi mất mạng, đừng bỏ qua lỗi rồi ghi đè.

Mã nguồn: repo `nhieuthanhthao12-creator/logistics.pio`, thư mục `ht-city/`. Chỉ sửa trong thư mục này; `index.html` và `worker/` ở ngoài là web HT Sale, không đụng tới. Chạy `git pull` trước khi đẩy lên.

## Cách giao việc
Gửi cho mỗi Claude: file này, `core.js`, `style.css`, `khu/quan-ca-phe.js` (khu mẫu) và file khu cần xây.
Câu mở đầu gợi ý:

> Đọc HUONG_DAN.md. Bạn chỉ xây khu **<tên khu>** trong file `khu/<id>.js`, không sửa file khác. Hỏi tôi trước nếu chưa rõ tôi cần gì. Chưa đưa gì lên mạng.

## Luật chung
1. Mỗi Claude chỉ sửa đúng file khu của mình.
2. Không sửa `core.js`, `style.css`, `index.html`. Cần thì báo lại để một người sửa chung.
3. Lưu dữ liệu chỉ qua `api.doc` và `api.luu`, không gọi thẳng localStorage.
4. CSS riêng phải bắt đầu bằng class `.khu-<id>` để không đè khu khác.
5. Chữ do người dùng nhập phải gắn bằng `textContent`, không dùng `innerHTML`.
6. Phải dùng được trên điện thoại.
7. Dữ liệu khách hàng ở lại web HT Sale, không chép sang đây.

## Khuôn một khu
```js
TT.dangKy({ id, ten, icon, mau, viTri:[x, y], async ve(vung, api) { /* vẽ vào vung */ } });
```
`api`: `doc(ten, macDinh)`, `luu(ten, giaTri)` (đều async), `congDiem(so)`, `el(tag, thuocTinh, ...con)`, `moKhu(id)`.
Hàm `ve` chạy lại mỗi lần mở khu.

## Các khu
| File | Khu | Nội dung |
|---|---|---|
| khu/nha.js | Nhà | Tổng quan hôm nay |
| khu/ben-cang.js | Công ty | Công việc sale log |
| khu/truong-hoc.js | Trường học | Văn bằng 2 |
| khu/quan-tra.js | Quán trà | Tiếng Trung |
| khu/quan-ca-phe.js | Quán cà phê | 3 Phố (Hán Ngữ, Làm Giàu, The Mandarin): link trong danh sách PHO_CA_PHE |
| khu/nhat-ky.js | Nhật ký | Sổ nhật ký riêng (dữ liệu ở khoá quan-ca-phe:bai) |
| khu/vuon.js | Khu vườn | Mục tiêu |

## Hiện trạng
Cần đăng nhập (chung tài khoản HT Sale). Dữ liệu các khu lưu trên Cloudflare theo tài khoản.
Đừng nhập nhật ký quan trọng cho tới khi nối database.

## Bản đồ
Trong `core.js`, hằng `BD` chứa 3 map: `nha` (phòng trọ), `trai` (khu trọ), `lang` (thành phố). Bấm / chạm để đi. Trường `viTri` trong file khu không còn dùng.

Màn hình game lấp đầy cửa sổ. Nút tiện ích nằm trong `index.html` và `core.js`. Khu có trường `web` thì mở trang đó ngay trong game.


## Bản đồ tổng quan & hành trình (city-world)
- `map-world.js`: ảnh WebP tổng quan mới, vẽ theo bố cục người dùng cung cấp và phong cách HT City cũ.
- `city-world.js`: 7 phân khu, mỗi phân khu mới là một cảnh hoàn chỉnh 512×288. Các ảnh mới nằm trong map-coastal.js, map-residential.js, map-port.js, map-forest.js, map-beach.js, map-fun.js. Trung tâm giữ nguyên map-pho-3.js; nhân vật dùng lại sprite chibi gốc trong canh-moi.js. Không đổi tọa độ ảnh nếu chưa chỉnh các vùng đi bộ.
- Nút Bản đồ hoặc phím M để chuyển khu; bấm vào địa điểm / dùng phím mũi tên để đi. Phố cũ và phòng trọ vẫn mở từ bản đồ tổng quan.
- Cả văn phòng PIO cũ và văn phòng cảng đều mở HT Sale. Trong giờ làm nhân vật xuất hiện trước tòa nhà PIO ở map phố cũ như trước.
- Hành trình dùng một khoá riêng theo tài khoản: `city:journey:v1`. Việc hôm nay đánh dấu thủ công, xu/huy hiệu là tiến trình trò chơi; không đọc hay ghi dữ liệu khách hàng.
