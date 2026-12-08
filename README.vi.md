# Ứng dụng nội bộ · Bản tiếng Việt

Ứng dụng web dùng riêng cho hai người, với giao diện tiếng Việt và font Arial không chân.

## Đưa lên Vercel

Xem [hướng dẫn triển khai Vercel](docs/vercel.vi.md) để cấu hình MySQL, kho ảnh riêng tư và kiểm tra bản trực tuyến.

## Chạy trên máy tính

Cần Node.js 22 trở lên, npm và MySQL 8 hoặc MariaDB tương thích. Mở terminal trong thư mục dự án sau khi giải nén.

1. Tạo một cơ sở dữ liệu trống. Ví dụ có thể chạy câu lệnh sau trong MySQL.

   ```sql
   CREATE DATABASE sweet_love CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Sao chép `.env.example` thành `.env`. Đặt thông tin kết nối vào `DATABASE_URL` và tạo một chuỗi bí mật riêng cho `JWT_SECRET`.

   ```dotenv
   DATABASE_URL="mysql://ten_nguoi_dung:mat_khau@127.0.0.1:3306/sweet_love"
   JWT_SECRET="thay-bang-chuoi-bi-mat-ngau-nhien-cua-ban"
   MAX_UPLOAD_MB="5"
   ```

3. Cài gói, đồng bộ cấu trúc cho **cơ sở dữ liệu trống**, rồi chạy ứng dụng.

   ```bash
   npm ci
   npm run db:generate
   npx prisma db push
   npm run dev
   ```

4. Mở [http://localhost:3000](http://localhost:3000). Tạo hai tài khoản để thử. Trên một tài khoản, lấy mã mời và nhập mã đó ở tài khoản còn lại. Vào **Cá nhân** để chỉnh ngày bắt đầu yêu.

## Kiểm tra và cấu hình thêm

- Kiểm tra bằng `npm test` và `npm run lint`. Tạo bản build bằng `npm run build` rồi chạy `npm start`.
- Cấu hình bản đồ và nhà cung cấp AI theo `.env.example` khi cần dùng những tính năng đó.
- Các ảnh tải lên mặc định nằm trong thư mục `uploads/`. Bản tải về không kèm tài khoản hay dữ liệu thử.
- Tệp `db.json` cũ của dự án gốc không dùng để chạy phiên bản MySQL hiện tại. Bản tải về đã bỏ tệp mẫu cũ này.

Mã nguồn gốc và bản chỉnh sửa dùng giấy phép [MIT](LICENSE).
