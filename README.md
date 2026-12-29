# Skill Toàn Lê AI — Sàn Skill Tạo Video & Tool Flow AI

Nền tảng bán **Skill tạo video AI** và **Tool làm video Flow** (tải file cài đặt `.zip`), giao diện tối hiện đại kiểu Tech/AI, tích hợp thanh toán **VietQR + Telegram duyệt tay** và **Admin Dashboard** đầy đủ.

## 1. Chạy thử trên máy cá nhân (Local)

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.
- Trang chủ sàn: `/`
- Trang chi tiết sản phẩm: `/san-pham/[slug]`
- Đăng nhập / Đăng ký khách hàng: `/dang-nhap`
- Thư viện tải file của khách: `/tai-khoan`
- Trang quản trị Admin: `/admin` (đăng nhập bằng `ADMIN_USERNAME` và `ADMIN_PASSWORD`)

> Khi chạy local chưa điền Upstash Redis, dữ liệu đơn hàng, tài khoản và sản phẩm tự động lưu vào file `.data/store.json`.

---

## 2. Đẩy lên GitHub & Deploy lên Vercel

1. Tạo repository mới trên GitHub và đẩy toàn bộ code này lên:
   ```bash
   git init
   git add .
   git commit -m "Initial Skill Toan Le AI marketplace"
   git branch -M main
   git remote add origin <URL_REPO_GITHUB_CUA_BAN>
   git push -u origin main
   ```
2. Đăng nhập **Vercel** → **Add New Project** → Import repo GitHub vừa tạo.
3. Trong mục **Environment Variables** trên Vercel, thêm các biến từ file `.env.example`:
   - `SESSION_SECRET`: Chuỗi ngẫu nhiên dài (VD: tạo từ `openssl rand -hex 32`).
   - `ADMIN_USERNAME` & `ADMIN_PASSWORD`: Tên đăng nhập và mật khẩu để vào `/admin` (có thể ghi đè mặc định qua biến môi trường trên Vercel).
   - `NEXT_PUBLIC_SITE_URL`: Tên miền Vercel của bạn (VD: `https://skill-toan-le-ai.vercel.app`).

---

## 3. Gửi Email mã kích hoạt tự động (Gmail SMTP miễn phí)

Khi Admin bấm **Duyệt & Mở khóa**, hệ thống tự sinh mã kích hoạt `TL-XXXX-XXXX` và gửi email kèm link kích hoạt `/kich-hoat` cho khách nếu bạn thêm 2 biến môi trường sau trên Vercel:
- `SMTP_USER`: Địa chỉ Gmail gửi thư (VD: `skilltoanle@gmail.com`)
- `SMTP_PASS`: **App Password** 16 ký tự của Gmail (tạo tại Google Account → Security → 2-Step Verification → App Passwords).
*(Hoặc dùng `RESEND_API_KEY` nếu bạn gửi qua Resend).*

---

## 4. Tạo Telegram Bot nhận thông báo đơn hàng tức thì

1. Mở Telegram, tìm `@BotFather` → gõ `/newbot` → đặt tên bot → lấy `TELEGRAM_BOT_TOKEN`.
2. Nhắn tin cho bot vừa tạo 1 tin bất kỳ, sau đó mở `@userinfobot` (hoặc truy cập `https://api.telegram.org/bot<TOKEN>/getUpdates`) để lấy `TELEGRAM_CHAT_ID` của bạn.
3. Điền `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` vào `.env.local` (nếu chạy local) hoặc **Environment Variables** trên Vercel.

---

## 5. Đổi số tài khoản VietQR & Link tải file `.zip` thật

1. Đăng nhập vào `/admin` bằng tài khoản quản trị (`ADMIN_USERNAME` / `ADMIN_PASSWORD`).
2. Vào tab **Cài đặt VietQR & Giá**: điền mã ngân hàng (VD: `MB`, `VCB`, `TCB`, `ACB`), số tài khoản, tên chủ tài khoản và link Zalo của bạn.
3. Vào tab **Sản phẩm**: bấm **Sửa** từng Skill/Tool và dán link Google Drive / Cloudflare R2 / S3 chứa file `.zip` thật vào ô **Link tải file**.
