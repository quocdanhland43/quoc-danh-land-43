QUỐC DANH LAND - BẢN CLOUD SUPABASE

1. Mở config.js và điền:
   window.SUPABASE_URL = "https://...supabase.co";
   window.SUPABASE_KEY = "publishable/anon key";
   Không dùng service_role/secret key.

2. Trong Supabase > SQL Editor, chạy supabase_setup.sql.
   Nếu bạn đã chạy bản SQL cũ bị lỗi ở dòng desc, chạy lại file này.

3. Authentication > Users: tạo tài khoản Email + Password.

4. Lấy UUID của user và chạy:
   insert into public.admins(user_id) values ('UUID-CUA-BAN')
   on conflict (user_id) do nothing;

5. Storage phải có bucket public tên property-images.

6. Mở index.html. Bấm ĐĂNG NHẬP QUẢN TRỊ.
   Đăng nhập bằng Email + Password.
   Bấm + Thêm nhà > chọn ảnh trực tiếp từ điện thoại > ĐĂNG TIN.

Ảnh mới được lưu online trong Supabase Storage, dữ liệu nhà trong bảng properties.
Khách hàng không cần đăng nhập để xem.
