# Hệ thống quản lý giáo dục Trường TH & THCS Lê Văn Hiến

Bản mã nguồn dùng để tiếp tục phát triển trong Google AI Studio. Giao diện và dữ liệu mẫu dùng tiếng Việt. Có thể mở bản thử mà không cần khóa API.

## Nhập dự án vào Google AI Studio

1. Giải nén gói ZIP. Mở thư mục vừa giải nén đến khi thấy `package.json` và `index.html` nằm cùng cấp với các thư mục `src`, `public`, `server` và `tests`.
2. Đăng nhập [GitHub](https://github.com/new). Tạo kho mới, ví dụ `le-van-hien-education`, và chọn **Private** nếu chỉ muốn làm việc riêng. Trong kho trống, bấm **uploading an existing file**. Nếu kho đã có tệp, chọn **Add file → Upload files**.
3. Trên Windows, vào bên trong thư mục giải nén, nhấn **Ctrl + A** rồi kéo toàn bộ nội dung vào GitHub. Giữ nguyên các thư mục con và chọn **Commit changes**. Kiểm tra thấy ngay `package.json` trên trang chính của kho. Nếu chỉ thấy tệp ZIP hoặc một thư mục bao ngoài, hãy tải lại nội dung bên trong thư mục đó.
4. Mở [Google AI Studio – Build](https://aistudio.google.com/apps). Chọn **Web app** nếu có lựa chọn loại ứng dụng. Trong ô nhập yêu cầu, nhấn **+ (Add files) → Import from GitHub**. Kết nối tài khoản GitHub, cấp quyền cho kho vừa tạo và chọn kho đó.
5. Mở `PROMPT-AI-STUDIO.txt`, sao chép nội dung vào AI Studio và gửi. Dùng **Preview** để mở trang. Chọn một điểm trường và bấm **Dùng tài khoản mẫu**.
6. Sau khi xem được trang đăng nhập và bảng tổng quan, mô tả thay đổi tiếp theo cho AI Studio. Nên lưu lại phiên bản hoạt động tốt trước khi yêu cầu thay đổi lớn.

Nếu kho riêng tư không xuất hiện trong danh sách, hãy kiểm tra tài khoản GitHub đã kết nối và quyền truy cập kho. Có thể tiếp tục chạy trên máy trong lúc chờ kết nối.

## Kiểm tra nhanh

| Thông tin | Giá trị |
|---|---|
| Tên đăng nhập mẫu | `giaovien` |
| Mật khẩu mẫu | `LVH2026` |
| Điểm trường | Điểm trường chính, Điểm trường 1, Điểm trường 2 |
| Tạo tài khoản thử | Hỗ trợ đăng nhập → Tạo tài khoản riêng |

Kiểm tra sổ đầu bài bằng cách chọn lớp 5A, chọn tiết 2 và điền môn học, giáo viên, tên bài. Sau khi lưu, mở **Thống kê** cùng ngày. Chuyển điểm trường để đối chiếu. Chọn **Xuất CSV** nếu muốn tải bảng về máy.

## Chạy trên máy tính

Cài Node.js 22.13 trở lên, nên dùng Node.js 24. Mở Terminal tại thư mục có `package.json`, rồi chạy lần lượt:

```sh
npm ci
npm run dev
```

Mở địa chỉ do Terminal in ra, mặc định là [http://localhost:3000](http://localhost:3000). Dừng chương trình bằng **Ctrl + C**.

- `npm test` kiểm tra tài khoản, phân tách dữ liệu, sổ đầu bài và kết xuất giao diện.
- `npm run build` kiểm tra TypeScript và đóng gói giao diện vào `dist`.
- `npm run preview` chạy thử bản đã đóng gói cùng API trên Node.js.

## Các tệp thường chỉnh sửa

| Tệp hoặc thư mục | Chức năng |
|---|---|
| `src/App.tsx`, `src/globals.css` | Trang đăng nhập, ảnh trình chiếu, biểu mẫu tài khoản |
| `src/dashboard.tsx`, `src/inside.css` | Trang tổng quan, danh sách, biểu mẫu, báo cáo |
| `src/sections.ts` | Các phân hệ, trường nhập liệu, kiểm tra sổ và thống kê |
| `src/model.ts` | Tên điểm trường, năm học, dữ liệu mẫu, xuất CSV |
| `src/shared.tsx` | Logo, danh sách chọn điểm trường, hộp thoại |
| `public/` | Logo, ảnh và phông chữ Be Vietnam Pro kèm giấy phép |
| `server/` | API tài khoản, cơ sở dữ liệu SQLite và các lệnh tạo bảng |
| `vite.config.ts` | Cổng chạy và kết nối API cho cả dev và preview |

## Dữ liệu và phạm vi sử dụng

Bản chuyển đổi sử dụng React, Vite, TypeScript và Node.js. API `/api/portal` sử dụng SQLite thay cho dịch vụ lưu trữ của website gốc. Gói xuất không chứa tài khoản thực, dữ liệu riêng hoặc khóa truy cập của trang gốc. Việc chỉnh sửa tại AI Studio không tự cập nhật website đã tạo trước đó.

- Tài khoản mẫu lưu thay đổi trong trình duyệt. Dữ liệu ban đầu được tạo để minh họa, không phải hồ sơ thực tế của trường.
- Tài khoản tự tạo có dữ liệu riêng theo từng tên đăng nhập và điểm trường. Hãy lưu mã khôi phục khi tạo tài khoản. Máy chủ lưu SQLite trong thư mục `.le-van-hien-ai-studio` bên trong thư mục cá nhân của người chạy Node.js. Môi trường xem thử có thể xóa dữ liệu khi được tạo lại. Dữ liệu không đồng bộ giữa các máy chủ.
- Để thử tài khoản riêng, cần chạy cả máy chủ Node.js với `npm run dev` hoặc `npm run preview`. Nếu chỉ đưa `dist` lên dịch vụ tĩnh thì chỉ chế độ mẫu hoạt động.
- Đây là bản phát triển. Chỉ nhập dữ liệu giả lập. Trước khi triển khai cho toàn trường, cần thiết lập dịch vụ lưu trữ lâu dài, tài khoản do nhà trường quản lý, phân quyền theo vai trò và điểm trường, cùng phương án sao lưu.

## Hình ảnh

Logo lấy từ tệp nhà trường đã cung cấp. Ảnh khuôn viên năm 2024 trong `public/campus.jpg` lấy từ [Cổng thông tin điện tử tỉnh Tuyên Quang](https://www.tuyenquang.gov.vn/vi/post/san-sang-buoc-vao-nam-hoc-moi?id=123716&type=NEWS). Ảnh tập thể giáo viên trong `public/team.webp` và nền thung lũng trong `public/valley.webp` là hình minh họa tạo bằng AI. Có thể thay ảnh tập thể bằng ảnh thật đã được phép sử dụng và cập nhật mô tả tương ứng trong `src/App.tsx`.

[Tài liệu nhập dự án của Google](https://aistudio.google.com/docs/aistudio-build-mode) · [Tài liệu tải tệp của GitHub](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
