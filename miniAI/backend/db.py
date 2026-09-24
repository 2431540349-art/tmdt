import os
import certifi
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
from dotenv import load_dotenv

# Load các biến môi trường từ file .env (ví dụ: MONGO_URI)
load_dotenv()

# Lấy URI kết nối và tên Database từ file .env
# Nếu trong file .env không có, sẽ lấy giá trị mặc định là local
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://2431540349_db_user:v0ezyAcypFVF1nUh@cluster0.2iac2dt.mongodb.net/")
DB_NAME = os.getenv("DB_NAME", "test") # Đổi tên thành DB thực tế của bạn

try:
    # Khởi tạo kết nối đến MongoDB với timeout 5 giây để tránh treo app
    client = MongoClient(
        MONGO_URI, 
        serverSelectionTimeoutMS=5000,
        tlsCAFile=certifi.where() 
    )

    # Gửi lệnh 'ping' để kiểm tra xem server MongoDB có đang phản hồi không
    client.admin.command('ping')
    print(f"✅ Đã kết nối thành công tới MongoDB. Đang sử dụng database: '{DB_NAME}'")

    # Khởi tạo đối tượng database để export
    db = client[DB_NAME]

    # ---------------------------------------------------------
    # TỐI ƯU HÓA DATABASE (Cực kỳ quan trọng cho Chức năng 1)
    # Tự động tạo Indexes giúp việc tìm kiếm siêu tốc
    # ---------------------------------------------------------

    # Index cho bảng orders: Giúp quét nhanh các đơn hàng của 1 user cụ thể (Bước 1 của hệ gợi ý)
    db.orders.create_index("user.userId")

    # Index cho bảng products: Giúp truy vấn nhanh các sản phẩm cùng loại (Bước 4 của hệ gợi ý)
    db.products.create_index("category")

    # Index cho bảng products: Giúp lấy nhanh Top sản phẩm bán chạy nhất cho cơ chế Fallback (Bước 2)
    db.products.create_index([("sold_out", -1)])

    # Index cho bảng products: Hỗ trợ thêm cho chức năng 2 (Lọc theo shopId nhanh chóng)
    db.products.create_index("shopId")

    print("✅ Đã thiết lập Indexes tối ưu cho các bảng thành công.")

except ConnectionFailure as e:
    print(f"❌ Lỗi kết nối tới MongoDB. Vui lòng kiểm tra lại MONGO_URI hoặc xem DB đã bật chưa.\nChi tiết lỗi: {e}")
    # Dừng app nếu không kết nối được DB
    raise e
except Exception as e:
    print(f"❌ Có lỗi không xác định xảy ra trong quá trình cấu hình DB: {e}")
    raise e

