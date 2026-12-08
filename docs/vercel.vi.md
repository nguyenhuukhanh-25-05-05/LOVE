# Triển khai ứng dụng trên Vercel Hobby và Supabase Free

Vercel phục vụ giao diện Vite và các tuyến `/api`. PostgreSQL của Supabase lưu tài khoản, nhật ký và dữ liệu ứng dụng. Supabase Storage lưu ảnh và video trong bucket riêng tư. Gói Supabase Free có hạn mức dung lượng và có thể tạm dừng khi ít hoạt động. [Gói Supabase Free](https://supabase.com/pricing)

## 1. Tạo dự án và kho ảnh trên Supabase

1. Mở [Supabase Dashboard](https://supabase.com/dashboard), chọn **New project**, dùng tổ chức có gói **Free** và đặt mật khẩu cơ sở dữ liệu. Lưu mật khẩu trong trình quản lý mật khẩu.
2. Trong dự án, mở **Storage → New bucket**, đặt tên `media` và giữ **Public bucket** ở trạng thái tắt. Đặt giới hạn mỗi tệp bằng với `MAX_UPLOAD_MB` trên Vercel, ví dụ **25 MB**. Có thể giới hạn định dạng cho ảnh JPEG, PNG, WebP, GIF, AVIF, HEIC, HEIF và video MP4, MOV, WebM, Ogg, M4V.
3. Lấy **Project URL** và **Secret key** `sb_secret_…` từ trang **Connect** hoặc **Settings → API Keys**. Khóa secret chỉ dùng ở máy chủ. Ứng dụng xác thực người dùng và kiểm tra quan hệ ghép đôi trước khi cấp đường dẫn xem ảnh có hiệu lực 5 phút. [Bucket riêng tư và giới hạn tải lên](https://supabase.com/docs/guides/storage/buckets/fundamentals) · [Khóa API Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

## 2. Khởi tạo bảng PostgreSQL

Trong Supabase, bấm **Connect** và lấy hai chuỗi kết nối. Điền mật khẩu cơ sở dữ liệu vào chuỗi kết nối và mã hóa URL nếu mật khẩu chứa ký tự đặc biệt. Giữ các phần còn lại từ Supabase, bao gồm tên máy chủ và phần tên người dùng chứa mã dự án.

| Biến | Lấy từ Supabase và thêm tham số |
| --- | --- |
| `DATABASE_URL` | **Transaction pooler**, cổng `6543`. Thêm `?pgbouncer=true&connection_limit=3&sslmode=require&schema=internal_app`. |
| `DIRECT_URL` | **Session pooler**, cổng `5432`. Thêm `?sslmode=require&schema=internal_app`. |

Nếu đường dẫn đã có `?`, nối các tham số mới bằng `&`. `DIRECT_URL` được dùng cho việc cập nhật cấu trúc bảng. Giữ `internal_app` ngoài danh sách **Exposed schemas** để các bảng ứng dụng chỉ được truy cập từ máy chủ. [Kết nối Prisma với Supabase](https://supabase.com/docs/guides/database/prisma) · [Cấu hình API an toàn](https://supabase.com/docs/guides/api/securing-your-api)

Trong terminal ở thư mục chứa `package.json`, đặt hai biến trên cho phiên làm việc hiện tại rồi tạo bảng. Ví dụ trên PowerShell:

```powershell
$env:DATABASE_URL = 'DÁN CHUỖI TRANSACTION POOLER HOÀN CHỈNH'
$env:DIRECT_URL = 'DÁN CHUỖI SESSION POOLER HOÀN CHỈNH'
npm ci
npm run db:migrate:supabase
```

Nếu đã cài các gói của phiên bản này, chạy trực tiếp `npm run db:migrate:supabase`. Khi bản cập nhật có migration mới, chạy lại lệnh này với kết nối đúng môi trường. Bản dựng Vercel tạo Prisma Client và giao diện. Việc cập nhật cơ sở dữ liệu được thực hiện ở bước này.

## 3. Thêm biến và triển khai trên Vercel

1. Nhập repository từ GitHub, chọn **Root Directory** là `./` và giữ **Vite**. Tệp `vercel.json` khai báo lệnh `npm run build:vercel` và thư mục `dist-vercel`.
2. Mở **Environment Variables** và chọn **Production** cho mỗi biến. Nếu đã nhập cấu hình S3 ở bản trước, đổi `STORAGE_DRIVER` thành `supabase` và thay chuỗi MySQL bằng chuỗi PostgreSQL ở bước 2. [Biến môi trường trên Vercel](https://vercel.com/docs/environment-variables)

| Tên biến | Giá trị |
| --- | --- |
| `DATABASE_URL` | Chuỗi **Transaction pooler** ở bước 2 |
| `DIRECT_URL` | Chuỗi **Session pooler** ở bước 2 |
| `JWT_SECRET` | Chuỗi bí mật ngẫu nhiên dùng để ký phiên đăng nhập |
| `STORAGE_DRIVER` | `supabase` |
| `MAX_UPLOAD_MB` | `25` nếu đặt giới hạn bucket là 25 MB |
| `SUPABASE_URL` | Project URL, dạng `https://<mã-dự-án>.supabase.co` |
| `SUPABASE_SECRET_KEY` | Secret key phía máy chủ `sb_secret_…` hoặc khóa `service_role` cũ |
| `SUPABASE_STORAGE_BUCKET` | `media`, hoặc tên bucket đã tạo |

Tạo JWT secret bằng `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` và lưu trực tiếp trong Vercel. Dùng bộ biến riêng nếu sau này bật Preview. Tệp `.env` cục bộ dành cho bản chạy trên máy.

3. Bấm **Create Project**. Nếu dự án đã tạo, vào **Deployments → Redeploy** sau khi lưu biến mới. Mở URL Vercel, đăng ký hai tài khoản và ghép đôi bằng mã mời. Thử ghi nhật ký, điểm danh, tải vài ảnh hoặc video và kiểm tra người ghép đôi xem được. Thử mở đường dẫn `/api/media/...` trong cửa sổ ẩn danh để kiểm tra yêu cầu đăng nhập.

## Dữ liệu cục bộ, quản trị viên và dịch vụ tùy chọn

- Bản chạy trên máy tiếp tục dùng MySQL và thư mục `uploads/` theo `.env` của máy. Bản Supabase bắt đầu với dữ liệu mới. Chuyển dữ liệu MySQL cũ cần bước nhập riêng và giữ nguyên khóa tệp khi tải ảnh lên bucket.
- Để cấp quyền quản trị trên bản Supabase, đăng ký tài khoản trước, đặt `DATABASE_URL` và `DIRECT_URL` của dự án trong terminal rồi chạy `npm run db:generate:supabase` và `npx tsx prisma/seed-admin.ts email@example.com`.
- AI và bản đồ dùng thiết lập riêng trong `.env.example`. Bản ứng dụng dùng Supabase để lưu dữ liệu và ảnh, còn quy trình đăng nhập vẫn do API của dự án xử lý.
