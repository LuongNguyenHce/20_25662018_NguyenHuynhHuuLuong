# Trà Mây

Mã minh họa cho bài tiểu luận Lập trình Dart của Nguyễn Huỳnh Hữu Lượng, lớp 21CSI01.

## Chạy bản Flutter Web

Dùng Flutter có hỗ trợ web và Dart 3.3 trở lên. Mở terminal ở thư mục chứa pubspec.yaml, chạy lần lượt các lệnh sau.

    flutter pub get
    flutter test
    flutter run -d chrome

Chọn ô long cỡ L, 50% đường, 50% đá, thêm trân châu đen, số lượng 2. Thêm một ly M, 30% đường, 100% đá, không món thêm. Giỏ cần có 2 dòng, 3 ly và 107.000 đ. Chọn Sửa 1 ly trên dòng cỡ L rồi đổi thành 30% đường. Giỏ cần có 3 dòng và giữ nguyên tổng tiền.

Dùng dữ liệu giả khi thao tác, chẳng hạn An và 0000000000. Chọn Xác nhận đặt đơn để xem phiếu tại thẻ Quầy. Ứng dụng chỉ lưu dữ liệu trong phiên. Tải lại trang để đặt lại từ đầu. Bốn hình trong bài là thiết kế minh họa, ứng dụng dùng các thành phần Material đơn giản. Chưa chạy kiểm thử Flutter trong môi trường soạn bài.

## Đối chiếu cơ sở dữ liệu

Phần SQLite chạy độc lập với ứng dụng. Có thể chạy bằng Python 3 với thư viện chuẩn.

    python sql/check.py

Chương trình tạo cơ sở dữ liệu trong bộ nhớ, nạp schema.sql và data.sql rồi kiểm tra 10 trường hợp. Tệp sql/ket_qua.txt ghi kết quả lần chạy khi soạn bài. REJECTED nghĩa là SQLite chặn dữ liệu không hợp lệ theo đúng yêu cầu. Không dùng cờ -O vì các phép đối chiếu dùng assert.
