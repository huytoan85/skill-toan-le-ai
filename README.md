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

## 3. Gắn Upstash Redis miễn phí (Bắt buộc khi chạy trên Vercel)

Trên Vercel (Serverless), hệ thống không lưu file `.data/store.json` lâu dài được nên cần nối **Upstash Redis** (có gói miễn phí):
1. Trong dự án trên Vercel, vào tab **Storage** → **Create Database** → chọn **Upstash Redis** (hoặc tạo trực tiếp tại `console.upstash.com`).
2. Copy `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN` dán vào **Environment Variables** của Vercel rồi **Redeploy**.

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
