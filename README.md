Tính năng
Trang xác thực người dùng 

Đăng ký người dùng 
xác minh email
Tải ảnh đại diện lên
Đăng nhập người dùng 
Trang chủ 

Xem tất cả sản phẩm đã đăng tải của người bán 
Lọc theo danh mục 
Sản phẩm bán chạy nhất (Sắp xếp theo dữ liệu Sold_out) 
Tất cả sản phẩm 
Tất cả các sự kiện 
Câu hỏi thường gặp 
Bộ lọc để sắp xếp bài đăng 

Sắp xếp bài đăng theo Quần áo, Chương trình truyền hình, Quà tặng, v.v...
Thanh tìm kiếm người dùng

Tìm kiếm sản phẩm 
Nhấp vào người dùng để chuyển đến trang chi tiết sản phẩm 
danh sách mong muốn 

Thêm vào giỏ hàng 
Thêm vào giỏ hàng 

Kiểm tra để thanh toán 
Chúng tôi có 3 hệ thống thanh toán: PayPal , Stripe, momo, vnpay và Thanh toán khi nhận hàng (COD).
Áp dụng mã giảm giá 

Trang Khám Phá Sản Phẩm 

Xem sản phẩm từ người bán khác 
Xem đánh giá từ những người dùng khác 
Nút hình con mắt hiển thị Chi tiết sản phẩm 
Giá gốc và giá khuyến mãi 
HowMeney Mua sản phẩm này 
Sản phẩm Inc và Dec 
Hiển thị mô tả sản phẩm 
Xem hồ sơ người bán 
Trò chuyện với người bán 
Hiển thị thông tin người bán 
Hiển thị các sản phẩm liên quan 
Thêm vào danh sách yêu thích 
Thêm vào giỏ hàng 
Trang hồ sơ người dùng 

Chỉnh sửa thông tin hồ sơ của bạn - ảnh đại diện, tên, email, số điện thoại 
Thay đổi mật khẩu 
Xem tất cả đơn hàng 
Sau khi nhận hàng, người dùng có thể yêu cầu hoàn trả sản phẩm. 
Hộp thư người dùng Trò chuyện với người bán. 
Bạn có thể theo dõi đơn hàng. 
Thông tin địa chỉ cửa hàng số 3. Ví dụ: Địa chỉ mặc định, nhà riêng, văn phòng.
Chỉ quản trị viên mới hiển thị bảng điều khiển quản trị 
Đăng xuất 
Viết đánh giá sau khi nhận sản phẩm 
Sau khi sản phẩm được bán hết, số lượng sẽ tăng lên và số lượng hàng tồn kho trong cơ sở dữ liệu sẽ giảm xuống.
Tin nhắn 

Hình ảnh cát 
Hiển thị trạng thái hoạt động hay không 
Thông điệp thời khắc cát 
Các sự kiện nổi bật 

Hiển thị các sự kiện gần đây
Phản hồi nhanh 

Tất cả các màn hình đều có khả năng thích ứng
Cảnh báo 

Thông báo trong ứng dụng để thông báo cho người dùng về các thao tác thành công/thất bại.

## Lưu trữ và tải lịch sử chat

Tin nhắn được lưu thành từng document trong collection `messages`, có index theo `conversationId`, `createdAt` và `_id`. API chỉ tải 30 tin mới nhất mỗi lần; giao diện có thể tải thêm tin cũ theo cursor.

Để chuyển dữ liệu chat cũ ở MongoDB local:

1. Dừng backend để không có tin nhắn mới trong lúc chuyển đổi.
2. Từ thư mục `backend`, chạy `node scripts/migrate-chat-messages.js` để xem dry-run.
3. Nếu kết quả đúng, chạy `node scripts/migrate-chat-messages.js --apply`.
4. Chạy lại backend phiên bản mới. Script chỉ cho phép MongoDB local; khi áp dụng, nó tạo bản sao các collection chat, chuyển dữ liệu vào `messages`, rồi gỡ collection `chat_messages` cũ nếu có.

Endpoint `GET /api/v2/message/get-all-messages/:id` hỗ trợ `limit` (mặc định 30, tối đa 100) và cursor `beforeCreatedAt` + `beforeId`. Không chạy migration khi backend còn nhận ghi chat.

## Lưu ảnh lên Cloudinary

Ảnh tải lên từ ứng dụng (avatar khách hàng/cửa hàng, ảnh sản phẩm/sự kiện/chat và ảnh danh mục tùy chỉnh) được backend đưa lên Cloudinary. MongoDB lưu URL ảnh Cloudinary; file tối đa 10 MB và chỉ nhận JPEG, PNG, WebP hoặc GIF. Không đưa API secret lên frontend.

1. Tạo tài khoản Cloudinary và lấy `cloud_name`, API key và API secret từ Dashboard.
2. Thêm các biến sau vào `backend/config/.env` (API key và API secret hiện có thể giữ nguyên nếu đã đặt đúng tên):

   ```dotenv
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

3. Cài dependencies trong thư mục `backend` bằng `npm install`, sau đó khởi động lại backend.

Upload và xóa ảnh được thực hiện qua backend. Không có thao tác chuyển ảnh cũ; ảnh danh mục mặc định hoặc URL nhập thủ công vẫn giữ nguyên, còn ảnh chọn từ thiết bị được tải lên Cloudinary.

Trang xác thực người bán 

Đăng ký người bán 
Tên cửa hàng, Số điện thoại, Địa chỉ email, Địa chỉ, Mã bưu điện, Mật khẩu 
Tải ảnh đại diện lên 
Xác minh email 
Đăng nhập người bán 
Bảng điều khiển người bán 
Tổng quan về sản phẩm và các đơn hàng gần đây 
Số dư tài khoản (đã bao gồm 10% phí dịch vụ) 
Tất cả đơn hàng 

Người bán cập nhật trạng thái giao hàng sản phẩm 
Tạo sản phẩm 
tên*
Sự miêu tả *
Các danh mục * như: Máy tính và máy tính xách tay, Mỹ phẩm và chăm sóc cơ thể, Phụ kiện, Quần áo, Giày dép, Quà tặng, Chăm sóc thú cưng, Điện thoại di động và máy tính bảng, Âm nhạc và trò chơi, Khác 
Tất cả sản phẩm 
Người bán có thể xóa sản phẩm 
Xem tất cả sản phẩm 
Tạo sự kiện 

Tên* 
Sự miêu tả *
Các danh mục * như: Máy tính và máy tính xách tay, Mỹ phẩm và chăm sóc cơ thể, Phụ kiện, Quần áo, Giày dép, Quà tặng, Chăm sóc thú cưng, Điện thoại di động và máy tính bảng, Âm nhạc và trò chơi, Khác
Thẻ
Giá gốc
Giá (đã giảm giá) *
Số lượng hàng tồn kho *
Ngày bắt đầu sự kiện * 
Ngày kết thúc sự kiện * (Mặc định 3 ngày) 
Tải lên nhiều hình ảnh * 
Tất cả các sự kiện 

Sự kiện trình diễn 
Xóa sự kiện 
Rút tiền 

Thêm thông tin ngân hàng 
Không rút số dư cao nhất 
Gửi thư cát để bán kèm số lượng 
Xóa thông tin tài khoản ngân hàng 
Hộp thư cửa hàng 

Tất cả tin nhắn 
Hình ảnh cát gửi cho người dùng 
Hiển thị chức năng Activ 
Mã giảm giá 

Tạo mã giảm giá 
Xóa mã giảm giá 
Áp dụng cho tất cả sản phẩm của cửa hàng 
Có thể áp dụng sản phẩm cụ thể 
Hoàn tiền 

Người bán có thể cập nhật trạng thái sản phẩm 
Cài đặt ⚛

Cập nhật hình ảnh, địa chỉ cửa hàng, số điện thoại cửa hàng, mã bưu điện cửa hàng 
Thêm mô tả cửa hàng 
Mua sắm bàn làm việc 

Mua sắm sản phẩm 
Các sự kiện chạy bộ 
Đánh giá cửa hàng 
Đăng xuất ↪
Trang xác thực quản trị viên (người dùng thông thường trong vai trò quản trị viên trong cơ sở dữ liệu) 

Đăng ký quản trị viên 
Đăng nhập quản trị viên 
Tổng quan  - Tổng thu nhập  - Tất cả người bán  - Tất cả đơn hàng  - Đơn hàng mới nhất 
Hiển thị tất cả đơn hàng của người bán 
Hiển thị tất cả người bán và Xóa 
Hiển thị tất cả người dùng và Xóa 
Tất cả sản phẩm trong cơ sở dữ liệu. 
Tất cả sự kiện của người bán 
Xác minh yêu cầu rút tiền của người bán và gửi email thông báo cập nhật 
Nếu xóa ảnh, thao tác này cũng sẽ xóa ảnh khỏi thiết bị cục bộ.
 Hướng dẫn chạy ứng dụng trên máy tính cục bộ! 

STAP-1
git clone https://github.com/2431540349-art/tmdt.git

STAP-2
cd frontend
npm install
npm start

STAP-3
cd backend
npm install
npm install google-auth-library
tạo thư mụcuploads
Tạo configthư mục và .envtệp
sử dụng tệp in.env của Cradincial.
PORT = 8000
DB_URL = ""
JWT_SECRET_KEY = ""
JWT_EXPIRES = 7d
ACTIVATION_SECRET = 
SMPT_HOST = 'smtp.gmail.com'
SMPT_PORT = 465
SMPT_PASSWORD = 
SMPT_MAIL =
STRIPE_API_KEY = 
STRIPE_SECRET_KEY = 
npm start
STAP-4
cd socket
npm install
tạo một .envtệp
PORT = 4000
npm start

## Trợ lý mua sắm AI với Gemini

Trợ lý gửi câu hỏi cùng một danh sách giới hạn sản phẩm đang hoạt động/còn hàng và giá sự kiện hiện tại đến Gemini API. Gemini không truy cập MongoDB; mã sản phẩm trả về được kiểm tra với danh sách ứng viên, còn giá và tồn kho trên giao diện luôn lấy từ backend.

1. Thêm các dòng trong `backend/config/.env.example` vào `backend/config/.env` hiện có; không ghi đè các biến cấu hình khác.
2. Điền API key của bạn vào `GEMINI_API_KEY` trong `backend/config/.env`. Không thêm key vào frontend hoặc commit file `.env`.
3. Có thể chọn model và thời gian chờ bằng `GEMINI_MODEL` và `GEMINI_TIMEOUT_MS`. Mặc định là `gemini-3.8-flash` và 60 giây.
4. Khởi động lại backend. Trợ lý gọi Gemini khi khách gửi câu hỏi; backend không cần cài thêm thư viện AI.

## Trợ lý tìm shop gần bạn

Khách có thể chủ động chia sẻ GPS hoặc nhập địa chỉ để tìm tối đa 10 shop gần nhất trong bán kính 5–200 km. Kết quả có khoảng cách, trang shop và liên kết chỉ đường. Khi Gemini API không sẵn sàng, danh sách gần nhất vẫn hiển thị và giao diện báo rõ AI đang tạm lỗi.

- Người bán cần vào **Cài đặt cửa hàng**, ghim đúng vị trí trên bản đồ rồi lưu thông tin. Shop chưa có tọa độ sẽ không xuất hiện trong tìm kiếm khoảng cách.
- Tọa độ được lưu trong trường GeoJSON `location` của shop; backend dùng chỉ mục `2dsphere` để tìm shop gần nhất.
- Nếu khách nhập địa chỉ, backend gửi địa chỉ đó đến Nominatim/OpenStreetMap để đổi thành tọa độ. Tọa độ GPS của khách chỉ gửi đến backend để tìm shop, không gửi cho Gemini. Gemini nhận nhu cầu tìm kiếm và tên, mô tả, địa chỉ, khoảng cách của các shop ứng viên để tạo tư vấn.
- Dữ liệu bản đồ nền dùng OpenStreetMap và có attribution trong giao diện. Geocoding được cache và giới hạn tối thiểu khoảng một yêu cầu/giây; không dùng luồng này cho autocomplete hoặc bulk geocoding. Điền `NOMINATIM_USER_AGENT` trong `backend/config/.env` với tên ứng dụng và email liên hệ, theo `.env.example`.
- Vị trí của shop hiện có cần được người bán ghim một lần trong trang cài đặt; không có migration nào chạy tự động trên dữ liệu shop.

## Các MongoDB collections

| Collection | Chức năng |
| --- | --- |
| `users` | Đăng ký, đăng nhập, hồ sơ và địa chỉ người mua; lưu cả tài khoản quản trị qua trường `role`. |
| `shops` | Quản lý tài khoản nhà bán, thông tin và vị trí cửa hàng, số dư, phương thức rút tiền. |
| `categories` | Quản lý danh mục sản phẩm hiển thị trên giao diện. |
| `products` | Quản lý sản phẩm thường, giá, tồn kho, hình ảnh và thông tin cửa hàng. |
| `events` | Quản lý sản phẩm sự kiện, thời gian chạy, giá ưu đãi và số lượng dành cho sự kiện. |
| `carts` | Lưu giỏ hàng của người mua, gồm sản phẩm hoặc sản phẩm sự kiện và số lượng. |
| `orders` | Lưu đơn hàng, thông tin giao hàng, thanh toán, mã giảm giá và trạng thái đơn. |
| `orderitems` | Lưu chi tiết từng mặt hàng trong đơn, cửa hàng bán và giá tại thời điểm mua. |
| `reviews` | Lưu đánh giá và nhận xét của người mua cho sản phẩm hoặc sản phẩm sự kiện. |
| `coupouncodes` | Quản lý mã khuyến mãi theo cửa hàng và sản phẩm được áp dụng. |
| `withdraws` | Quản lý yêu cầu rút tiền, số tiền và trạng thái xử lý của người bán. |
| `conversations` | Lưu phòng trò chuyện giữa người mua và cửa hàng cùng tin nhắn gần nhất. |
| `messages` | Lưu lịch sử tin nhắn theo từng document, gắn với phòng trò chuyện. |