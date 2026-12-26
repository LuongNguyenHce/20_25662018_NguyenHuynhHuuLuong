# Trà Mây V3 · Dart, Flutter Web và Supabase

Nguyễn Huỳnh Hữu Lượng · 21CSI01

## Cập nhật từ V2

1. Dự án Supabase hiện đã có năm bảng V2. Trong SQL Editor mở truy vấn mới, dán toàn bộ supabase/01_upgrade.sql và chạy. Kết quả mong đợi là V3 OK và 9. Đây cũng là nội dung file Tra_May_V3_SQL.txt. Chỉ cần dùng một trong hai. Không chạy lại script tạo năm bảng.
2. Trong Supabase, vào Authentication → URL Configuration. Đặt Site URL là địa chỉ website chính thức lấy từ Vercel → Domains, dạng https://…vercel.app, thêm địa chỉ trang chủ đó có dấu / cuối vào Redirect URLs nếu cần. Trong phần Providers kiểm tra đăng nhập Email và cho phép đăng ký, giữ xác nhận email.
3. Trên GitHub, mở nhánh main, chọn Add file → Upload files. Kéo lib, web, sql, test, supabase, pubspec.yaml và README.md vào gốc. Không kéo nguyên thư mục cha hoặc tệp nén. Kiểm tra web/cloud.js, lib/main.dart trước khi Commit changes. Vercel dùng lại cấu hình build Flutter và thư mục build/web. Khi bản mới Ready, mở Visit và nhấn Ctrl + F5.
4. Dưới các nút phân loại phải hiện “Đã đồng bộ · 9 món đang bán”. Nếu mất mạng, trang chỉ cho xem và giữ giỏ. Mở Đơn của tôi → Đăng ký bằng email của bạn, xác nhận trong thư rồi đăng nhập. Dùng mật khẩu riêng của tài khoản khách, không dùng mật khẩu cơ sở dữ liệu. Nếu không nhận thư, kiểm tra thư rác, URL chuyển hướng và giới hạn gửi email trong Supabase.
5. Để cấp quyền quầy, mở supabase/02_staff.sql bằng trình soạn thảo. Sao chép vào một truy vấn mới trong SQL Editor. Chỉ thay THAY_EMAIL_CUA_BAN trong SQL Editor bằng email đã xác nhận của người quản lý. Chạy một lần, kiểm tra email xuất hiện trong kết quả. Không đăng email cá nhân vào kho công khai. Không cần bước này cho khách. Dùng Quầy pha chế ở chân trang và bấm Làm mới để cập nhật.
6. Nếu chưa thể đăng ký, chủ dự án có thể tạo tài khoản thử trong Supabase Authentication → Users → Add user, rồi đăng nhập vào website. Không gửi mật khẩu hay khóa bí mật trong tin nhắn.

## Kiểm tra thực tế

- Đặt hai ô long L, 50% đường, 50% đá, trân châu đen và một ô long M, 30% đường, 100% đá, không thêm. Với giá gốc, tạm tính 107.000 đ. Áp MAY10 còn 97.000 đ. Nhập tên An, 0000000123 làm dữ liệu thử. Ghi lại mã đơn TM-… sau khi gửi.
- Chạy supabase/03_check.sql trong SQL Editor. Đối chiếu 2 dòng, 3 ly, 107000, 10000, 97000 và khop = true. Đăng nhập cùng tài khoản trên máy khác và kiểm tra Đơn của tôi.
- Tài khoản thứ hai chưa cấp quyền không được xem đơn của tài khoản đầu hoặc xử lý đơn tại quầy. Tài khoản nhân viên bấm Nhận đơn, Đã pha xong, Đã giao và thu tiền. Khách bấm Làm mới để kiểm tra. Chỉ đơn mới chờ xác nhận mới được hủy.
- Mất mạng khi gửi đơn thì xem Đơn của tôi trước khi bấm lại. Giữ nguyên lựa chọn và ghi chú để dùng lại mã yêu cầu.

## Phạm vi

- lib/main.dart và lib/shop.dart tính tiền theo bảng giá lấy từ Supabase. web/cloud.js dùng supabase-js v2 qua CDN, Supabase Auth và RPC tramay_v3. web/store.js điều khiển giao diện và xử lý tạm khi Flutter khởi động. Giá cuối cùng do PostgreSQL tính trong giao dịch. Không dùng khóa đặc quyền trên web.
- Ảnh minh họa tạo bằng AI. Giữ mã sản phẩm, chỉ số ảnh và mã topping TC, TH như V2. Giá món và phụ thu topping được đọc khi tải trang. Cỡ L cộng 5.000 đ. Thực đơn hỗ trợ 9 mã đã khai báo.
- Giỏ và yêu thích theo trình duyệt. Đơn V2 ở máy cũ không tự chuyển lên máy chủ. V3 lưu tên, ghi chú và 3 số cuối điện thoại trong đơn. Đăng nhập bằng email do Supabase Auth quản lý. Không nhập dữ liệu nhạy cảm vào ghi chú. Danh sách và thống kê gồm tối đa 100 đơn gần nhất. Đây là bản thực hành nhận món và thanh toán tại quầy.
- Chạy tại máy với Flutter stable bằng flutter pub get, flutter test, flutter run -d chrome. Thư mục sql là bài tập SQLite độc lập của V2. Không dán mã SQLite đó vào Supabase. Tệp test/cloud_test.cjs chạy với Node 20+ bằng node test/cloud_test.cjs từ gốc, dùng dịch vụ giả lập. Để kiểm tra PostgreSQL thật cần làm các bước trên.
