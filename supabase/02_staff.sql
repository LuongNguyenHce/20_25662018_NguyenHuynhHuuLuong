-- Chỉ chạy trong SQL Editor sau khi tài khoản đã xác nhận email.
-- Thay email bên dưới bằng email nhân viên mà bạn quản lý.
insert into tramay_private.staff(user_id)
select id from auth.users
where lower(email)=lower('THAY_EMAIL_CUA_BAN') and email_confirmed_at is not null
on conflict do nothing;
select u.email from auth.users u join tramay_private.staff s on s.user_id=u.id;
