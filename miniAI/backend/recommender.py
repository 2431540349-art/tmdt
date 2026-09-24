import random
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from bson import ObjectId

# =====================================================================
# HÀM BỔ TRỢ: LẤY TOP BÁN CHẠY TOÀN SÀN TỪ BẢNG ORDERS (CÓ XÁO TRỘN KHI BẰNG NHAU)
# =====================================================================
def get_global_best_sellers_with_random_tie(db, limit, exclude_ids=[]):
    """
    Tính toán số lượng bán thực tế từ mảng cart trong orders.
    Nếu có các sản phẩm bằng lượt bán nhau -> Sắp xếp ngẫu nhiên.
    """
    pipeline = [
        # 1. Lọc các đơn hàng hợp lệ (Dựa theo dữ liệu mẫu bạn cung cấp)
        { 
            "$match": { 
                "status": { "$in": ["Processing", "Completed", "Delivered", "Success", "Transferred to delivery partner"] } 
            } 
        },
        # 2. Tách mảng cart để đếm
        { "$unwind": "$cart" },
        # 3. Gom nhóm theo ID sản phẩm và cộng dồn số lượng
        {
            "$group": {
                "_id": { "$ifNull": ["$cart.productId", "$cart._id"] }, 
                "totalSold": { "$sum": { "$ifNull": ["$cart.qty", "$cart.quantity"] } }
            }
        },
       # 4. Bỏ qua các sản phẩm đã có và loại bỏ các id bị null
        { "$match": { "_id": { "$nin": exclude_ids, "$ne": None } } },
        
        # CHÈN THÊM: Ép kiểu chuỗi String thành ObjectId
        {
            "$addFields": {
                "product_obj_id": { "$toObjectId": "$_id" }
            }
        },
        
        # 5. Sắp xếp giảm dần theo tổng lượng bán
        { "$sort": { "totalSold": -1 } },
        # 6. Lấy dư ra một chút để có không gian xáo trộn (Gấp đôi limit)
        { "$limit": limit * 2 },
        # 7. Kết nối sang bảng products lấy chi tiết (dùng trường vừa ép kiểu)
        {
            "$lookup": {
                "from": "products",
                "localField": "product_obj_id", # <--- Dùng ID đã được ép kiểu
                "foreignField": "_id",
                "as": "productInfo"
            }
        },
    ]
    
    raw_results = list(db.orders.aggregate(pipeline))
    
    # CƠ CHẾ BẢO VỆ TUYỆT ĐỐI: Nếu sàn CHƯA CÓ BẤT KỲ ĐƠN HÀNG NÀO
    # Dùng $sample để bốc ngẫu nhiên sản phẩm từ bảng products ra hiển thị
    if not raw_results:
        fallback = list(db.products.aggregate([
            { "$match": { "_id": { "$nin": exclude_ids } } },
            { "$sample": { "size": limit } }
        ]))
        for prod in fallback:
            prod["_id"] = str(prod["_id"])
            prod["similarity_score"] = 0 # Đánh dấu là gợi ý ngẫu nhiên
        return fallback

    # Định dạng dữ liệu thô
    formatted_results = []
    for res in raw_results:
        prod = res["productInfo"]
        prod["_id"] = str(prod["_id"])
        prod["totalSold_realtime"] = res["totalSold"] # Biến tạm để so sánh
        prod["similarity_score"] = 0.5 # Điểm mặc định cho hàng bán chạy
        prod.pop("description", None)
        formatted_results.append(prod)

    # LOGIC XỬ LÝ: Gom nhóm theo lượt bán để xáo trộn (Random Tie-breaker)
    sales_groups = {}
    for prod in formatted_results:
        sold = prod["totalSold_realtime"]
        if sold not in sales_groups:
            sales_groups[sold] = []
        sales_groups[sold].append(prod)

    # Lấy danh sách lượt bán xếp từ cao xuống thấp
    sorted_sales = sorted(sales_groups.keys(), reverse=True)

    final_products = []
    for sold in sorted_sales:
        group = sales_groups[sold]
        # Nếu có 2 sản phẩm trở lên trùng lượt bán -> Dùng random.shuffle xáo trộn vị trí
        if len(group) > 1:
            random.shuffle(group)
        final_products.extend(group)

    return final_products[:limit]


# =====================================================================
# CHỨC NĂNG 1: ĐỀ XUẤT SẢN PHẨM CÁ NHÂN HÓA (CHO NGƯỜI MUA)
# =====================================================================
def get_recommendations_for_user(db, str_user_id, limit=10):
    try:
        user_id = ObjectId(str_user_id)
    except Exception:
        user_id = str_user_id

    # 1. Quét bảng orders để tìm lịch sử mua hàng
    orders = list(db.orders.find({
        "$or": [{"user._id": str(user_id)}, {"user.userId": user_id}]
    }))
    
    purchased_product_ids = []
    for order in orders:
        for item in order.get("cart", []):
            pid = item.get("productId") or item.get("_id")
            if pid:
                try:
                    purchased_product_ids.append(ObjectId(pid))
                except Exception:
                    pass
                
    purchased_product_ids = list(set(purchased_product_ids))

    # Nếu chưa từng mua hàng -> Kích hoạt Gợi ý bán chạy toàn sàn
    if not purchased_product_ids:
        return get_global_best_sellers_with_random_tie(db, limit)

    purchased_products = list(db.products.find({"_id": {"$in": purchased_product_ids}}))
    if not purchased_products:
        return get_global_best_sellers_with_random_tie(db, limit)

    purchased_categories = list(set([p.get("category") for p in purchased_products if p.get("category")]))

    # Tìm ứng viên (Cùng danh mục)
    candidate_products = list(db.products.find({
        "category": {"$in": purchased_categories}
    }))
    
    if not candidate_products:
        return get_global_best_sellers_with_random_tie(db, limit)

    # 2. Xử lý TF-IDF cho người dùng đã có lịch sử
    def build_text_features(product):
        name = product.get("name", "")
        brand = product.get("brand", "")
        return f"{name} {brand}".lower()

    purchased_texts = [build_text_features(p) for p in purchased_products]
    candidate_texts = [build_text_features(p) for p in candidate_products]

    vectorizer = TfidfVectorizer(stop_words='english')
    all_texts = purchased_texts + candidate_texts
    
    tfidf_matrix = vectorizer.fit_transform(all_texts)
    purchased_matrix = tfidf_matrix[:len(purchased_texts)]
    candidate_matrix = tfidf_matrix[len(purchased_texts):]
    
    similarity_scores = cosine_similarity(candidate_matrix, purchased_matrix)
    avg_similarity = np.mean(similarity_scores, axis=1)
    
    final_candidates = []
    for idx, prod in enumerate(candidate_products):
        # Đẩy sản phẩm đã mua lên Top 1
        if prod["_id"] in purchased_product_ids:
            prod["similarity_score"] = 1.0 
        else:
            prod["similarity_score"] = float(avg_similarity[idx])
            
        prod["_id"] = str(prod["_id"]) 
        prod.pop("description", None)
        final_candidates.append(prod)
        
    final_candidates.sort(key=lambda x: x["similarity_score"], reverse=True)
    
    # 3. Lấp đầy danh sách nếu AI cá nhân hóa không gom đủ 10 món
    if len(final_candidates) < limit:
        exclude_ids = [ObjectId(p["_id"]) for p in final_candidates]
        fillers = get_global_best_sellers_with_random_tie(db, limit - len(final_candidates), exclude_ids)
        final_candidates.extend(fillers)

    return final_candidates[:limit]


# =====================================================================
# CHỨC NĂNG 2: THỐNG KÊ SẢN PHẨM BÁN CHẠY NHẤT CỦA SHOP (CHO DASHBOARD)
# =====================================================================
def get_shop_best_sellers(db, str_shop_id):
    pipeline = [
        { 
            "$match": { 
                "status": { "$in": ["Processing", "Completed", "Delivered", "Success"] } 
            } 
        },
        { "$unwind": "$cart" },
        {
            "$group": {
                "_id": { "$ifNull": ["$cart.productId", "$cart._id"] }, 
                "totalSold": { "$sum": { "$ifNull": ["$cart.qty", "$cart.quantity"] } }
            }
        },
        # Lọc bỏ rác và ép kiểu dữ liệu sang ObjectId
        { "$match": { "_id": { "$ne": None } } },
        {
            "$addFields": {
                "product_obj_id": { "$toObjectId": "$_id" }
            }
        },
        {
            "$lookup": {
                "from": "products",
                "localField": "product_obj_id", # <--- Dùng ID đã được ép kiểu
                "foreignField": "_id",
                "as": "productInfo"
            }
        },
        { "$unwind": "$productInfo" },
        { 
            "$match": { 
                "productInfo.shopId": str_shop_id 
            } 
        },
        {
            "$project": {
                "_id": 0,
                "productId": "$_id",
                "productName": "$productInfo.name",
                "originalPrice": "$productInfo.originalPrice",
                "discountPrice": "$productInfo.discountPrice",
                "images": "$productInfo.images",
                "stock": "$productInfo.stock",
                "totalSold": 1
            }
        },
        { "$sort": { "totalSold": -1 } }
    ]
    
    raw_results = list(db.orders.aggregate(pipeline))
    
    for res in raw_results:
        if "productId" in res:
            res["productId"] = str(res["productId"])
            
    return raw_results