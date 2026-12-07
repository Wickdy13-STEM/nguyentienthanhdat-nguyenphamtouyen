# Thiệp cưới Thành Đạt & Tố Uyên — V6

## Cập nhật vào project hiện có (khuyến nghị)
Dùng ZIP bản cập nhật, giải nén rồi chép đè `docs/index.html`, `docs/js/app.js`, `docs/js/config.js`, `docs/css/style.css`, `google-apps-script/Code.gs` và `README.md` vào thư mục repo hiện tại. Giữ `.git` và toàn bộ `docs/assets` đang có trên máy. Nếu dùng ZIP project đầy đủ, chép đè vào repo hiện có, không xóa các font gốc. Các file font không được đóng gói lại; lấy từ project gốc của bạn (đúng đường dẫn đã có).

## Bắt buộc cập nhật backend trước khi kiểm thử
1. Mở Google Sheets: https://docs.google.com/spreadsheets/d/1bIw1HOtPKgEgU4rQbUeo0l6w5x134R9LTnNE5FTln9o/edit
2. Tiện ích mở rộng > Apps Script. Thay toàn bộ nội dung Code.gs bằng file `google-apps-script/Code.gs` trong bản V6. Lưu.
3. Chọn `setupWedding` > Run. Cấp quyền nếu được hỏi. Hàm giữ token cũ, tạo link thiếu, kiểm tra tiêu đề, không xóa dữ liệu phản hồi.
4. Deploy > Manage deployments > chọn deployment Web app hiện có > Edit > Version: New version > Execute as: Me > Who has access: Anyone > Deploy. Nếu tạo deployment mới, copy URL `/exec` mới vào `docs/js/config.js`. URL đã có trong ZIP gốc được giữ nguyên; cần kiểm tra đó là đúng deployment vừa cập nhật.
5. Mở URL `/exec?action=health` trên cửa sổ ẩn danh. Kết quả cần là `{"ok":true,"version":"wedding-v6"}`. Nếu thấy trang đăng nhập, quyền chưa đúng. Nếu không có version, chưa triển khai code mới.
6. Lưu các file trong VS Code, mở Terminal tại repo có `.git`. Chạy `git status`, kiểm tra thay đổi, rồi:
   ```sh
   git add docs/index.html docs/js/app.js docs/js/config.js docs/css/style.css google-apps-script/Code.gs README.md
   git commit -m "Fix personalized wedding invitation and live RSVP V6"
   git push origin main
   ```
   GitHub Pages: main /docs. Chờ trạng thái deployment thành công trong Actions, tải lại trang.

## Kiểm tra thật
- Nhập tên mới ở cột B của tab DANH SÁCH (gõ hoặc dán trực tiếp, kể cả nhiều dòng); cột C và D tự sinh link và token; E mặc định 1. Không cần chạy lại setup hoặc push GitHub mỗi lần thêm tên. Không tự chạy onEdit từ nút Run. Nếu dữ liệu được nhập bằng API/formula, chạy generateGuestLinks thủ công.
- Mở đúng link cột C trong cửa sổ ẩn danh, tên phải hiện đúng. Nếu lỗi, nút RSVP cho thử lại hoặc báo lỗi cụ thể; không cho gửi khi token chưa được xác thực.
- Gửi xác nhận, kiểm tra tab XÁC NHẬN THAM GIA. Gửi lần 2 từ cùng link, kiểm tra cập nhật dòng cũ. Kiểm tra link khách khác.
- Link gốc không có ID chỉ xem thiệp chung, không gửi RSVP. `?demo=1` chỉ chạy demo, không ghi dữ liệu thật.
- `onEdit` là simple trigger của script gắn với Sheet, không cần tạo thêm trigger. Nếu đã cài trigger onEdit thủ công, xóa trigger trùng để tránh chạy 2 lần.
- Sheet luôn để riêng tư. Không đưa guest list hoặc token lên GitHub. Không tái sử dụng dòng/token của người cũ cho khách khác; người có link có thể xem và gửi thay chủ link. Các tên trùng nhau vẫn có token riêng. Cần quyền sử dụng nhạc/font khi xuất bản công khai.

## Nhạc và giao diện
Giữ artboard, CSS căn giữa chữ Valky, QR, bản đồ, favicon, intro logo. Bỏ nút nhạc theo yêu cầu trước đó. Phát nhạc sau khi intro biến mất, fade âm lượng 3 giây khi trình duyệt hỗ trợ; nếu chặn autoplay, phát khi có tương tác hợp lệ. iOS có thể giới hạn volume JavaScript.

## Kiểm thử
Cú pháp JS/Apps Script đã kiểm tra với Node. Logic Apps Script được kiểm thử bằng mô hình Sheet giả lập: tạo link, onEdit, giữ token, xác thực, RSVP upsert, giới hạn số người. Chưa chạy trên Google Apps Script thật; môi trường kiểm thử trình duyệt chặn navigation. Cần kiểm tra end-to-end theo các bước trên.
