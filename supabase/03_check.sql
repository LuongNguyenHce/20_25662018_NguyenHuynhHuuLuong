-- Chạy sau khi đặt đơn thử. Chỉ đọc các con số, không hiển thị dữ liệu người nhận.
select left(o.id::text,8) as ma_don, o.status, count(*) as so_dong,
  sum(i.qty) as so_ly, sum(i.amount) as tong_chi_tiet,
  o.subtotal, o.discount, o.total,
  sum(i.amount)=o.subtotal and o.total=o.subtotal-o.discount as khop
from public.orders o join public.order_items i on i.order_id=o.id
group by o.id order by o.created_at desc limit 10;
