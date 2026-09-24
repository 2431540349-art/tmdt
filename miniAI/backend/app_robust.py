from flask import Flask, request, jsonify
from flask_cors import CORS

# Import đối tượng kết nối DB và các hàm xử lý AI từ các file bạn đã tạo
from db import db
from recommender import get_recommendations_for_user, get_shop_best_sellers

app = Flask(__name__)

# Kích hoạt CORS để cho phép Frontend gọi API mà không bị chặn bởi chính sách Same-Origin
CORS(app)

# =====================================================================
# API 1: LẤY DANH SÁCH ĐỀ XUẤT SẢN PHẨM (DÀNH CHO TRANG CHỦ NGƯỜI MUA)
# =====================================================================
@app.route('/api/recommendations/<user_id>', methods=['GET'])
def api_recommendations(user_id):
    """
    Endpoint nhận user_id từ Frontend, gọi AI phân tích TF-IDF 
    và trả về danh sách sản phẩm gợi ý.
    """
    try:
        # Lấy tham số 'limit' từ URL (ví dụ: ?limit=15), mặc định là 10 nếu không truyền
        limit = int(request.args.get('limit', 10))
        
        # Gọi hàm xử lý logic từ recommender.py
        results = get_recommendations_for_user(db, user_id, limit)
        
        return jsonify({
            "success": True,
            "message": "Tạo danh sách gợi ý thành công",
            "count": len(results),
            "data": results
        }), 200
        
    except ValueError:
        return jsonify({
            "success": False,
            "message": "Tham số limit phải là một số nguyên hợp lệ."
        }), 400
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Lỗi hệ thống khi xử lý gợi ý: {str(e)}"
        }), 500


# =====================================================================
# API 2: LẤY THỐNG KÊ BÁN CHẠY (DÀNH CHO DASHBOARD NGƯỜI BÁN)
# =====================================================================
@app.route('/api/seller/<shop_id>/best-sellers', methods=['GET'])
def api_shop_best_sellers(shop_id):
    """
    Endpoint nhận shop_id, chạy Aggregation Pipeline trong DB
    để trả về danh sách các mặt hàng bán chạy nhất của shop đó.
    """
    try:
        # Kiểm tra nếu shop_id bị rỗng
        if not shop_id or shop_id.strip() == "":
            return jsonify({
                "success": False,
                "message": "Thiếu mã cửa hàng (shop_id)."
            }), 400

        # Gọi hàm xử lý logic từ recommender.py
        results = get_shop_best_sellers(db, shop_id)
        
        return jsonify({
            "success": True,
            "message": "Lấy dữ liệu thống kê bán chạy thành công",
            "count": len(results),
            "data": results
        }), 200
        
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Lỗi hệ thống khi truy xuất dữ liệu cửa hàng: {str(e)}"
        }), 500

# =====================================================================
# API KIỂM TRA TRẠNG THÁI SERVER (HEALTH CHECK)
# =====================================================================
@app.route('/', methods=['GET'])
def health_check():
    """API cơ bản để kiểm tra xem Backend AI có đang chạy hay không"""
    return jsonify({
        "success": True,
        "message": "Hệ thống miniAI Backend đang hoạt động bình thường!"
    }), 200

# =====================================================================
# KHỞI CHẠY SERVER
# =====================================================================
if __name__ == '__main__':
    # Chạy server ở chế độ debug để dễ dàng xem log khi báo cáo đồ án
    # Port mặc định là 5000
    print("🚀 Khởi động miniAI Backend Server trên port 5000...")
    app.run(host='0.0.0.0', port=5000, debug=True)