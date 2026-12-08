# Triển khai ứng dụng trên Vercel

Triển khai từ thư mục chứa `package.json` và `vercel.json`. Vercel phục vụ giao diện Vite và các tuyến `/api`. Dữ liệu tài khoản và nội dung nằm trong MySQL. Ảnh và video nằm trong một bucket Amazon S3 riêng tư.

## 1. Chuẩn bị MySQL

Tạo cơ sở dữ liệu **MySQL 8** với bộ ký tự `utf8mb4`. Máy chủ phải cho phép Vercel kết nối qua TLS. Dùng chuỗi kết nối của nhà cung cấp và mã hóa URL cho các ký tự đặc biệt trong mật khẩu.

```text
mysql://USER:PASSWORD@HOST:3306/sweet_love?sslaccept=strict&connection_limit=3
```

`connection_limit=3` là mức khởi đầu cho ứng dụng nhỏ. Dùng tham số TLS và giới hạn kết nối phù hợp với dịch vụ MySQL của bạn. Chọn vùng chạy Vercel gần cơ sở dữ liệu để giảm độ trễ. [Kết nối Prisma trong môi trường serverless](https://www.prisma.io/docs/orm/v6/prisma-client/setup-and-configuration/databases-connections)

Đặt `DATABASE_URL` của cơ sở dữ liệu **mới** trong phiên terminal hiện tại, rồi chạy các lệnh bên dưới. Có thể dùng Bash với `export DATABASE_URL='mysql://...'` hoặc PowerShell với `$env:DATABASE_URL = 'mysql://...'`. Khi hoàn tất, đóng phiên terminal chứa biến này.

```bash
npm ci
npm run db:migrate
```

Chạy lại `npm run db:migrate` khi bản cập nhật có migration mới. Bản dựng Vercel chỉ tạo Prisma Client và giao diện, nên việc dựng một bản xem trước không tự thay đổi cơ sở dữ liệu. Nếu cơ sở dữ liệu đích đã có bảng từ `prisma db push` hoặc một bản nhập SQL, sao lưu và đối chiếu lịch sử trước khi áp dụng migration.

## 2. Chuẩn bị Amazon S3

Tạo bucket riêng cho ứng dụng và bật **Block all public access**. Cấp cho tài khoản kỹ thuật quyền `s3:GetObject` và `s3:PutObject` đối với `arn:aws:s3:::TEN_BUCKET/users/*`. Trình duyệt tải tệp trực tiếp lên bucket bằng chữ ký do ứng dụng cấp. Khi xem tệp, ứng dụng kiểm tra tài khoản và quan hệ ghép đôi trước khi cấp đường dẫn có hiệu lực 5 phút.

Dán cấu hình dưới đây vào **Permissions → Cross-origin resource sharing (CORS)** của bucket. Thay địa chỉ ví dụ bằng địa chỉ thật của dự án. Nếu thử trên tên miền khác, thêm đúng địa chỉ đó vào `AllowedOrigins`.

```json
[
  {
    "AllowedOrigins": ["https://ten-du-an.vercel.app"],
    "AllowedMethods": ["GET", "HEAD", "POST"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 300
  }
]
```

Ảnh và video đi thẳng đến S3 để tránh giới hạn kích thước của yêu cầu Vercel. Chọn `MAX_UPLOAD_MB` theo dung lượng tệp muốn cho phép. [Cấu hình CORS của Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ManageCorsUsing.html) · [Giới hạn Vercel Functions](https://vercel.com/docs/functions/limitations)

## 3. Tạo dự án trên Vercel

1. Nhập kho mã từ Git vào Vercel. Nếu kho có thư mục lồng nhau, chọn thư mục trong cùng chứa `vercel.json` làm **Root Directory**. Với bản tải về chưa đưa lên Git, có thể mở terminal trong thư mục này và dùng `npx vercel link` để liên kết dự án. Sau khi thêm đủ biến môi trường, dùng `npx vercel --prod` để triển khai.
2. Dùng framework **Vite** và **Node.js 24.x**. Dự án đã khai báo lệnh dựng `npm run build:vercel` và thư mục kết quả `dist-vercel`. Bật tùy chọn cung cấp biến hệ thống của Vercel để máy chủ nhận diện môi trường qua `VERCEL=1`.
3. Thêm các biến dưới đây trong **Settings → Environment Variables** cho môi trường **Production**, sau đó triển khai. Dùng cơ sở dữ liệu và bucket riêng nếu bật **Preview**.

| Biến | Giá trị |
| --- | --- |
| `DATABASE_URL` | Chuỗi kết nối MySQL từ bước 1 |
| `JWT_SECRET` | Chuỗi bí mật ngẫu nhiên riêng cho môi trường này |
| `STORAGE_DRIVER` | `s3` |
| `MAX_UPLOAD_MB` | Dung lượng tối đa của mỗi tệp, ví dụ `25` |
| `S3_REGION` | Vùng của bucket, ví dụ `ap-southeast-1` |
| `S3_BUCKET` | Tên bucket |
| `S3_ACCESS_KEY_ID` | Access Key ID của tài khoản kỹ thuật |
| `S3_SECRET_ACCESS_KEY` | Secret Access Key của tài khoản kỹ thuật |

Tạo JWT secret trên máy bằng `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Lưu giá trị ngay trong Vercel. Giữ `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE` và `S3_PUBLIC_URL` ở mặc định khi dùng Amazon S3. Tệp `.env`, ảnh cục bộ và các bản sao lưu được loại khỏi gói tải lên Vercel.

AI và bản đồ cần khóa của dịch vụ tương ứng trong `.env.example`. Giữ khóa AI ở phía máy chủ. Với AMap, cấu hình tên miền triển khai theo yêu cầu của nhà cung cấp. Thay đổi biến dùng ở giao diện có hiệu lực sau khi triển khai lại. [Biến môi trường trên Vercel](https://vercel.com/docs/environment-variables)

## 4. Kiểm tra bản trực tuyến

1. Mở URL Vercel và đăng ký hai tài khoản. Ghép đôi bằng mã mời rồi thử đăng xuất, đăng nhập lại.
2. Tạo một mục nhật ký, một việc cần làm và điểm danh. Tải lại trang để xác nhận dữ liệu được giữ.
3. Tải lên một ảnh và một video ngắn trong giới hạn đã đặt. Xác nhận người ghép đôi xem được cả hai. Mở đường dẫn tệp trong cửa sổ ẩn danh để kiểm tra ứng dụng yêu cầu đăng nhập.
4. Thử đặt ảnh đại diện và xuất một bản sao lưu. Tệp nhập JSON dùng giới hạn 2 MB của ứng dụng. Tệp xuất đi qua API nên vẫn chịu giới hạn phản hồi của Vercel.

Để bật trang quản trị, đăng ký tài khoản trước rồi chạy `npx tsx prisma/seed-admin.ts dien-chi-email` từ terminal đang dùng `DATABASE_URL` của đúng môi trường.

## Chuyển dữ liệu từ máy hiện tại

Bản triển khai mới dùng dữ liệu và ảnh trong các dịch vụ bạn đã chọn. Muốn tiếp tục dùng tài khoản và nội dung cũ, sao lưu cơ sở dữ liệu trên máy, áp dụng migration vào một cơ sở dữ liệu đích trống rồi nhập dữ liệu bảng, bỏ qua bảng lịch sử `_prisma_migrations`. Chuyển các tệp từ `uploads/users/` lên S3 và giữ nguyên khóa theo dạng `users/<id>/<ten-tep>`. Thử đăng nhập và xem ảnh cũ trên bản triển khai trước khi chuyển hẳn sang sử dụng.
