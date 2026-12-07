# THÀNH ĐẠT & TỐ UYÊN — Wedding Website V4 / GitHub Pages

Project HTML/CSS/JavaScript thuần, không cần npm, Node hay framework. Giao diện lấy từ bản V4 đã gửi; tách tài nguyên khỏi HTML. Backend Apps Script riêng, không công khai bảng khách mời.

## 1. Mở bằng Visual Studio Code

1. Giải nén ZIP. Trong VS Code chọn File > Open Folder > `website`.
2. Chép 4 font gốc bạn đã có vào `website/assets/fonts/` (đúng tên, không đổi đuôi):
   - `NVNValky-Bold.ttf`
   - `SVN-Gilroy Regular.otf`
   - `SVN-Gilroy Medium.otf`
   - `SVN-Gilroy Bold.otf`
   Ba font Gilroy nằm trong file `font phụ.zip` của bạn. Gói source không kèm các tệp font. Nếu thiếu, CSS dùng font dự phòng. Chỉ công khai font nếu có quyền sử dụng web.
3. Cài extension Live Server trong VS Code. Chuột phải `index.html` > Open with Live Server. Hoặc chạy `python3 -m http.server 5500` trong thư mục `website` và mở `http://localhost:5500/`.
4. `js/config.js` mặc định API rỗng, nên trang chạy demo. RSVP demo chỉ lưu localStorage, không ghi Sheets. Link `?demo=1` cũng mở demo.

## 2. Đưa lên GitHub Pages

- Tạo repository `thiep-cuoi` (Public nếu dùng GitHub Free). Upload **nội dung bên trong thư mục website**, không upload thư mục `google-apps-script`, danh sách khách hoặc cả ZIP.
- `index.html` phải nằm ở thư mục gốc của repository, cùng `css`, `js`, `assets`, `.nojekyll`.
- Settings > Pages > Build and deployment > Source: Deploy from a branch > Branch: main > /(root) > Save.
- Mở URL do GitHub Pages cung cấp, ví dụ `https://TEN-GITHUB.github.io/thiep-cuoi/`.
- Mọi đường dẫn tài nguyên là tương đối, hỗ trợ website project trên GitHub Pages.

Nếu dùng Terminal trong VS Code (chỉ chạy khi đang ở thư mục `website` và repo GitHub mới chưa có commit):

```bash
git init
git add .
git commit -m "Wedding website V4"
git branch -M main
git remote add origin https://github.com/TEN-GITHUB/thiep-cuoi.git
git push -u origin main
```

Thay TEN-GITHUB bằng username thật. Nếu repo đã có README/commit, clone repo trước rồi chép nội dung website vào, commit và push.

## 3. Kết nối Google Sheets thật

Đã cấu hình ID Sheet bạn cung cấp trong `google-apps-script/Code.gs`. Không cần công khai quyền xem/chỉnh sửa Sheet. Giữ file Sheet ở chế độ Restricted, chỉ người quản lý có quyền.

1. Mở Sheet DANH SÁCH KHÁCH MỜI ONLINE > Extensions (Tiện ích mở rộng) > Apps Script.
2. Dán toàn bộ nội dung `google-apps-script/Code.gs` vào Code.gs trong Apps Script. Lưu lại.
3. Chọn hàm `setupWedding` ở danh sách hàm, Run, cấp quyền cho script. Hàm tạo tab GUESTS và đặt tiêu đề cho tab XÁC NHẬN THAM GIA nếu trống; không ghi đè tab có tiêu đề khác.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone (nếu tài khoản cho phép). Deploy và sao chép URL kết thúc `/exec`.
5. Mở `website/js/config.js`, dán URL này vào `apiUrl`, lưu và push lên GitHub. Không dùng URL `/dev` hay link Google Sheets ở đây.
6. Trong Apps Script > Project Settings > Script properties, thêm property `PUBLIC_SITE_URL` có giá trị URL GitHub Pages thực tế (không kèm tham số).
7. Khi có danh sách khách, điền cột B (TÊN KHÁCH MỜI) và C (SỐ NGƯỜI TỐI ĐA; 1–20) tại tab GUESTS, bắt đầu từ dòng 2. Chạy `generateGuestLinks` bằng tài khoản chủ sở hữu. Cột A và D tự sinh token ngẫu nhiên và link. Không chỉnh sửa token sau khi gửi.
8. Test trước với một khách mẫu: mở link cột D trong tab ẩn danh, kiểm tra tên và số khách tối đa, gửi xác nhận rồi mở Sheet kiểm tra tab XÁC NHẬN THAM GIA. Gửi lại để kiểm tra cập nhật đúng dòng. Thử token sai và link không có token: không được gửi RSVP. Chỉ khi tất cả kiểm tra thành công mới gửi thư mời thật. Xóa riêng dòng khách test và phản hồi test nếu cần.

API GET chỉ trả tên, số người tối đa và phản hồi của token hợp lệ. POST xác minh token, số người và độ dài lời chúc tại server, khóa ghi để tránh trùng, không tin tên từ trình duyệt. Google Sheets được cập nhật sau khi server ghi thành công. Frontend chỉ báo thành công khi nhận phản hồi JSON ok. Link riêng là bearer link (ai có link đều xem được tên và thay đổi RSVP); không xác thực danh tính bằng OTP. Không đăng link cá nhân công khai.

## 4. Sửa nội dung

- `index.html`: HTML, link Maps, nội dung popup.
- `css/style.css`: màu sắc, kích thước, font, tọa độ nút trên artboard.
- `js/app.js`: intro, nhạc, modal, tên khách, RSVP và QR.
- `js/config.js`: URL API.
- `assets/images/thiep-cuoi.webp`: nền thiệp từ artboard V4, các nội dung tĩnh đã nằm trong ảnh. Nếu thay tỷ lệ, cần điều chỉnh tọa độ % của các nút trong CSS.
- `assets/images/logo.svg`: logo.
- `assets/images/qr-chu-re.png` / `qr-co-dau.webp`: QR gốc.
- `assets/audio/nhac-nen.mp3`: nhạc do bạn cung cấp.

Intro ~1,5 giây khi ảnh đã tải, fade nhạc 0–55% trong 3 giây sau intro. Autoplay có âm thanh có thể bị trình duyệt chặn, đặc biệt Safari/iOS; khi đó nhạc bắt đầu lúc khách tương tác. Chỉ sử dụng nhạc, ảnh, font mà bạn có quyền công khai. Repo/website public đồng nghĩa QR và các tài nguyên công khai; nếu không muốn, dùng hosting có kiểm soát truy cập.

## 5. Kiểm thử và giới hạn

- Đã tách từ HTML V4 và kiểm tra cú pháp JavaScript frontend, backend bằng Node.
- Chưa deploy Apps Script hoặc GitHub Pages. Chưa kiểm thử gọi API thực tế; ContentService chuyển hướng sang googleusercontent.com và cần kiểm tra CORS trên website thật. Nếu request lỗi CORS, không dùng `no-cors` để báo thành công giả; xem console/network và dùng backend proxy cùng origin hoặc host frontend bằng Apps Script nếu cần.
- Trình duyệt kiểm thử trong môi trường tạo file chặn localhost. Cần kiểm tra giao diện và tương tác bằng Live Server, trên iOS/Android.
- Chưa có danh sách khách mời thật; không tự tạo tên khách hoặc ghi dữ liệu vào Sheet.

Tài liệu chính thức:
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/guides/content
