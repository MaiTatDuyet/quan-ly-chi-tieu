# 💸 Sổ Chi Tiêu Cá Nhân (Telegram + Google Sheets + GitHub Pages)

Hệ thống quản lý chi tiêu **miễn phí 100%**, không cần thuê server:
- **Nhập liệu qua Telegram**: Nhắn `xăng 100k, rau 20k` $\rightarrow$ Bot tự tách từng món, quy đổi tiền Việt và tự phân loại vào đầu mục chi tiêu.
- **Database trên Google Drive**: Lưu trực tiếp trong file **Google Sheet** của riêng bạn.
- **Giao diện Web trên GitHub Pages**: Xem biểu đồ thống kê theo tháng/ngày, tìm kiếm, sửa/xóa giao dịch, quản lý từ khóa phân loại và có khóa mã PIN.

---

## Cấu trúc thư mục

- `index.html`, `styles.css`, `app.js`, `config.js`: Giao diện Web tĩnh (đẩy lên GitHub Pages là chạy ngay).
- `gas/Code.gs`: Mã nguồn Google Apps Script (làm Telegram Bot Webhook + API đồng bộ với Google Sheet).

---

## Hướng dẫn cài đặt từng bước (khoảng 5 phút)

### Bước 1: Tạo Bot Telegram
1. Mở Telegram, tìm **@BotFather** và nhắn `/newbot`.
2. Đặt tên Bot và username (kết thúc bằng `bot`, vd: `chi_tieu_ca_nhan_bot`).
3. Copy **HTTP API Token** mà `@BotFather` trả về.

### Bước 2: Tạo Google Sheet & Apps Script
1. Vào [Google Drive](https://drive.google.com), tạo một **Google Sheet** mới (ví dụ đặt tên: `So Chi Tieu`).
2. Trên thanh menu, chọn **Tiện ích mở rộng (Extensions)** $\rightarrow$ **Apps Script**.
3. Xóa code mặc định, dán toàn bộ nội dung file `gas/Code.gs` vào.
4. Sửa phần `CONFIG` ở đầu file `Code.gs`:
   - `TELEGRAM_BOT_TOKEN`: Dán Token vừa lấy ở Bước 1.
   - `WEB_PIN`: Đổi thành mã PIN bạn muốn (mặc định là `1234`).
5. Nhấn **Lưu (Ctrl+S)**, chọn hàm `setupSheets` ở thanh công cụ phía trên và bấm **Chạy (Run)** để tự động tạo 2 tab `ChiTieu` và `DanhMuc_TuKhoa` (cấp quyền cho script khi Google hỏi).

### Bước 3: Triển khai Web App (Lấy link API)
1. Trong Apps Script, bấm **Triển khai (Deploy)** $\rightarrow$ **Tùy chọn triển khai mới (New deployment)**.
2. Chọn loại: **Ứng dụng web (Web App)**.
   - Thực thi với tư cách (Execute as): **Tôi (Me)**.
   - Ai có quyền truy cập (Who has access): **Bất kỳ ai (Anyone)**.
3. Bấm **Triển khai (Deploy)** và copy **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`).

### Bước 4: Kết nối Telegram Bot với Google Sheet (Set Webhook)
Mở trình duyệt và truy cập đường link sau (thay `<BOT_TOKEN>` và `<WEB_APP_URL>` bằng giá trị của bạn):

```text
https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=<WEB_APP_URL>
```

Nếu trình duyệt hiện `{"ok":true,"result":true,"description":"Webhook was set"}` là thành công!

> **Mẹo bảo mật:** Nhắn `/start` cho bot của bạn trên Telegram. Bot sẽ trả về **Chat ID** của bạn. Hãy copy số đó dán vào `ALLOWED_CHAT_IDS: ['123456789']` trong `Code.gs` và **Triển khai lại phiên bản mới** để chỉ mình bạn dùng được bot.

### Bước 5: Đưa Web lên GitHub Pages
1. Tạo một repository mới trên GitHub và đẩy các file (`index.html`, `styles.css`, `app.js`, `config.js`) lên nhánh `main`.
2. *(Tùy chọn)* Bạn có thể dán URL Web App vào `config.js` trước khi push để không phải nhập lại link mỗi lần mở trình duyệt mới.
3. Vào **Settings** $\rightarrow$ **Pages** của repository $\rightarrow$ chọn **Branch: `main` / `/ (root)`** $\rightarrow$ **Save**.
4. Mở link GitHub Pages, nhập URL Apps Script + mã PIN để sử dụng!

---

## Cú pháp nhắn tin Telegram được hỗ trợ
- `xăng 100k`
- `xăng 100k, rau 20k, cafe 35k` (nhập nhiều món trên 1 tin nhắn)
- `tiền nhà 3tr5` hoặc `bún 35.5k` hoặc `trà đá 5000`
- Lệnh nhanh: `/homnay`, `/thang`, `/xoa` (xóa món vừa nhập nhầm).
