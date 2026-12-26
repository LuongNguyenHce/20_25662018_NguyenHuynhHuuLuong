# Trà Mây – Đặt đồ uống tại quầy

Nguyễn Huỳnh Hữu Lượng · 21CSI01 · Lập trình Dart

## Cập nhật Vercel từ GitHub

1. Giải nén. Vào kho đang liên kết Vercel trên nhánh main, chọn Add file → Upload files.
2. Kéo cùng lúc lib, web, sql, test, pubspec.yaml và README.md vào trang. Kiểm tra đường dẫn lib/main.dart và web/index.html. Giữ pubspec.yaml ngay ở gốc.
3. Commit changes. Vercel sẽ chạy lại nếu kho vẫn kết nối và tự triển khai. Mở Deployments kiểm tra bản mới nhất và chọn Visit khi Ready. Nếu đang mở trang cũ, nhấn Ctrl + F5.
4. Giữ lệnh build Flutter đã dùng thành công và thư mục xuất build/web. Không cần cài dịch vụ dữ liệu ngoài.

## Chạy bằng Flutter Web

Dùng Flutter stable có Dart từ 3.3. Tại thư mục chứa pubspec.yaml chạy lần lượt

    flutter pub get
    flutter test
    flutter run -d chrome

Tạo bản phát hành bằng lệnh flutter build web --release. Chỉ đưa thư mục build/web lên dịch vụ lưu trữ tĩnh nếu triển khai thủ công.

## Mã nguồn

- lib/shop.dart chứa dữ liệu 9 món, cấu trúc ly, giá, giỏ và kiểm tra đầu vào.
- lib/main.dart dùng dart:js_interop để nối mã Dart với giao diện DOM. Sau khi Flutter Web khởi động, hàm process tính giá, số ly, ưu đãi, kiểm tra biểu mẫu và trạng thái kế tiếp.
- web/index.html, style.css và store.js tạo giao diện, tương tác và lưu đơn. store.js có phép tính dự phòng để dùng khi Dart đang tải và trong bản xem ngoại tuyến. Có thể kiểm tra Dart đã kết nối bằng cách gõ typeof engine trong Console của trang chạy Flutter, kết quả dự kiến là function.
- web/hero.webp và menu.webp là ảnh minh họa do AI tạo. Giá chưa gồm topping.
- test/shop_test.dart gồm 8 kiểm thử Dart. Thư mục sql chạy độc lập với giao diện bằng python sql/check.py.
- Trang quầy là mô phỏng tại cùng trình duyệt, chưa có tài khoản nhân viên, máy chủ chung hay thanh toán điện tử. Chỉ dùng dữ liệu giả. Lịch sử lưu tên, ba số cuối và ghi chú tại máy. Xóa dữ liệu trang để đặt lại.

## Kịch bản trình bày

1. Tìm o long. Thêm 2 ly L, 50% đường, 50% đá, trân châu đen, sau đó thêm 1 ly M, 30% đường, 100% đá, không topping. Giỏ gồm 2 dòng, 3 ly, 107.000 đ.
2. Sửa 1 ly lớn thành 30% đường. Giỏ thành 3 dòng, tổng giữ nguyên. Áp MAY10 còn 97.000 đ. Bỏ mã nếu muốn giữ hóa đơn giống tiểu luận.
3. Dùng tên An và 0000000000. Xác nhận, vào Quầy · Demo, nhận đơn, pha xong và xác nhận đã thu tiền. Kiểm tra Đơn của tôi, thử tải lại trang và đặt lại.
4. Mở màn hình hẹp, thử tìm kiếm, lọc nhóm, sắp xếp và lưu món bằng hình trái tim.
