// Paste this script into MongoDB Compass > Open MongoDB Shell.
// It creates a separate demo database and refuses to overwrite existing data.
const demo = db.getSiblingDB("multivendor_baitap2_demo");

if (demo.getCollectionNames().length > 0) {
  throw new Error(
    "Database multivendor_baitap2_demo is not empty. Use a new demo database name to avoid overwriting data."
  );
}

const ids = {
  users: {
    minhAnh: ObjectId("650000000000000000000001"),
    giaHuy: ObjectId("650000000000000000000002"),
  },
  shops: {
    dienMay: ObjectId("650000000000000000000011"),
    nhaSach: ObjectId("650000000000000000000012"),
  },
  categories: [
    ObjectId("650000000000000000000101"),
    ObjectId("650000000000000000000102"),
    ObjectId("650000000000000000000103"),
    ObjectId("650000000000000000000104"),
    ObjectId("650000000000000000000105"),
    ObjectId("650000000000000000000106"),
    ObjectId("650000000000000000000107"),
    ObjectId("650000000000000000000108"),
    ObjectId("650000000000000000000109"),
    ObjectId("650000000000000000000110"),
  ],
  products: {
    taiNghe: ObjectId("650000000000000000000201"),
    sacDuPhong: ObjectId("650000000000000000000202"),
    soTay: ObjectId("650000000000000000000203"),
    butMay: ObjectId("650000000000000000000204"),
    event: ObjectId("650000000000000000000205"),
  },
  orders: {
    orderOne: ObjectId("650000000000000000000301"),
    orderTwo: ObjectId("650000000000000000000302"),
  },
  coupons: {
    dienMay: ObjectId("650000000000000000000401"),
    nhaSach: ObjectId("650000000000000000000402"),
  },
  withdraw: ObjectId("650000000000000000000501"),
  conversation: ObjectId("650000000000000000000601"),
  messageBucket: ObjectId("650000000000000000000602"),
};

const now = new Date();
const day = 24 * 60 * 60 * 1000;
const categoryRows = [
  ["Máy tính và laptop", "may-tinh-va-laptop", "Máy tính, laptop và thiết bị làm việc."],
  ["Mỹ phẩm và chăm sóc cơ thể", "my-pham-va-cham-soc-co-the", "Mỹ phẩm và sản phẩm chăm sóc cá nhân."],
  ["Phụ kiện", "phu-kien", "Phụ kiện công nghệ và đời sống."],
  ["Quần áo", "quan-ao", "Thời trang và trang phục."],
  ["Giày dép", "giay-dep", "Giày dép dành cho nhiều hoạt động."],
  ["Quà tặng", "qua-tang", "Sản phẩm phù hợp làm quà tặng."],
  ["Chăm sóc thú cưng", "cham-soc-thu-cung", "Sản phẩm dành cho thú cưng."],
  ["Điện thoại và máy tính bảng", "dien-thoai-va-may-tinh-bang", "Điện thoại, máy tính bảng và thiết bị di động."],
  ["Âm nhạc và game", "am-nhac-va-game", "Thiết bị âm thanh và sản phẩm giải trí."],
  ["Khác", "khac", "Các sản phẩm thuộc nhóm khác."],
];

const categories = categoryRows.map(([name, slug, description], index) => ({
  _id: ids.categories[index],
  name,
  slug,
  description,
  image: `https://example.com/categories/${slug}.jpg`,
  status: "Active",
  createdAt: now,
  updatedAt: now,
}));

const users = [
  {
    _id: ids.users.minhAnh,
    name: "Nguyễn Minh Anh",
    email: "minh.anh.demo@example.local",
    googleId: "google-demo-minh-anh",
    phoneNumber: 903456789,
    addresses: [
      {
        _id: ObjectId("650000000000000000000701"),
        address: "12 Nguyễn Huệ, phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
        addressType: "Nhà riêng",
      },
    ],
    role: "user",
    avatar: "demo/buyer-minh-anh.jpg",
    createdAt: now,
  },
  {
    _id: ids.users.giaHuy,
    name: "Trần Gia Huy",
    email: "gia.huy.demo@example.local",
    googleId: "google-demo-gia-huy",
    phoneNumber: 912345678,
    addresses: [
      {
        _id: ObjectId("650000000000000000000702"),
        address: "25 Lê Lợi, phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
        addressType: "Nhà riêng",
      },
    ],
    role: "user",
    avatar: "demo/buyer-gia-huy.jpg",
    createdAt: now,
  },
];

const shops = [
  {
    _id: ids.shops.dienMay,
    name: "Điện Máy Minh Phát",
    email: "dienmay.demo@example.local",
    password: "$2a$10$.zHD8T2cvdvtBqdfhmDwMujAdbHriRU4ocuINquMxw/g58fpkYbjK",
    description: "Cửa hàng thiết bị điện tử và phụ kiện công nghệ.",
    address: "88 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh",
    phoneNumber: 2838123456,
    role: "Seller",
    avatar: "demo/shop-dien-may.jpg",
    availableBalance: 1250000,
    transections: [],
    createdAt: now,
  },
  {
    _id: ids.shops.nhaSach,
    name: "Nhà Sách Mây",
    email: "nhasach.demo@example.local",
    password: "$2a$10$.zHD8T2cvdvtBqdfhmDwMujAdbHriRU4ocuINquMxw/g58fpkYbjK",
    description: "Sách, sổ tay và văn phòng phẩm.",
    address: "15 Nguyễn Trãi, Quận 5, TP. Hồ Chí Minh",
    phoneNumber: 2838765432,
    role: "Seller",
    avatar: "demo/shop-nha-sach.jpg",
    availableBalance: 540000,
    transections: [],
    createdAt: now,
  },
];

const shopSnapshots = {
  dienMay: {
    _id: ids.shops.dienMay,
    name: "Điện Máy Minh Phát",
    email: "dienmay.demo@example.local",
    avatar: "demo/shop-dien-may.jpg",
  },
  nhaSach: {
    _id: ids.shops.nhaSach,
    name: "Nhà Sách Mây",
    email: "nhasach.demo@example.local",
    avatar: "demo/shop-nha-sach.jpg",
  },
};

const products = [
  {
    _id: ids.products.taiNghe,
    type: "normal",
    name: "Tai nghe Bluetooth AirBeat",
    description: "Tai nghe không dây, hộp sạc nhỏ gọn, bảo hành 12 tháng.",
    category: "Âm nhạc và game",
    categoryId: ids.categories[8],
    tags: "bluetooth, âm thanh",
    originalPrice: 890000,
    discountPrice: 749000,
    stock: 35,
    images: ["demo/airbeat-1.jpg"],
    brand: "AirBeat",
    warranty: "12 tháng",
    origin: "Việt Nam",
    highlights: "Bluetooth 5.3, pin dùng đến 24 giờ",
    specifications: { connection: "Bluetooth 5.3", batteryHours: 24 },
    reviews: [],
    ratings: 4.8,
    shopId: ids.shops.dienMay,
    shop: shopSnapshots.dienMay,
    sold_out: 18,
    status: "Active",
    createdAt: now,
  },
  {
    _id: ids.products.sacDuPhong,
    type: "normal",
    name: "Pin sạc dự phòng 10000mAh",
    description: "Pin sạc dung lượng 10000mAh, hỗ trợ sạc nhanh.",
    category: "Điện thoại và máy tính bảng",
    categoryId: ids.categories[7],
    tags: "pin, sạc nhanh",
    originalPrice: 520000,
    discountPrice: 429000,
    stock: 42,
    images: ["demo/pin-sac-1.jpg"],
    brand: "PowerGo",
    warranty: "12 tháng",
    origin: "Việt Nam",
    highlights: "Sạc nhanh 20W, có bảo vệ quá nhiệt",
    specifications: { capacity: "10000mAh", fastCharge: "20W" },
    reviews: [],
    ratings: 4.7,
    shopId: ids.shops.dienMay,
    shop: shopSnapshots.dienMay,
    sold_out: 24,
    status: "Active",
    createdAt: now,
  },
  {
    _id: ids.products.soTay,
    type: "normal",
    name: "Sổ tay bìa cứng Mây",
    description: "Sổ tay giấy dày, phù hợp ghi chép và học tập.",
    category: "Khác",
    categoryId: ids.categories[9],
    tags: "sổ tay, văn phòng phẩm",
    originalPrice: 85000,
    discountPrice: 69000,
    stock: 120,
    images: ["demo/so-tay-1.jpg"],
    brand: "Nhà Sách Mây",
    warranty: "Đổi mới 7 ngày nếu lỗi",
    origin: "Việt Nam",
    highlights: "Bìa cứng, 160 trang",
    specifications: { pages: 160, size: "A5" },
    reviews: [],
    ratings: 4.9,
    shopId: ids.shops.nhaSach,
    shop: shopSnapshots.nhaSach,
    sold_out: 56,
    status: "Active",
    createdAt: now,
  },
  {
    _id: ids.products.butMay,
    type: "normal",
    name: "Bộ bút viết học sinh",
    description: "Bộ 5 bút viết nét đều, phù hợp học tập hàng ngày.",
    category: "Khác",
    categoryId: ids.categories[9],
    tags: "bút, học tập",
    originalPrice: 45000,
    discountPrice: 35000,
    stock: 200,
    images: ["demo/bo-but-1.jpg"],
    brand: "Mây",
    warranty: "Đổi mới 7 ngày nếu lỗi",
    origin: "Việt Nam",
    highlights: "Mực xanh, viết êm",
    specifications: { quantity: 5, ink: "Xanh" },
    reviews: [],
    ratings: 4.6,
    shopId: ids.shops.nhaSach,
    shop: shopSnapshots.nhaSach,
    sold_out: 90,
    status: "Active",
    createdAt: now,
  },
  {
    _id: ids.products.event,
    type: "event",
    eventDetails: {
      start_Date: new Date(now.getTime() - day),
      Finish_Date: new Date(now.getTime() + 6 * day),
      status: "Running",
    },
    name: "Tai nghe AirBeat - Ưu đãi cuối tuần",
    description: "Chương trình ưu đãi có thời hạn cho tai nghe AirBeat.",
    category: "Âm nhạc và game",
    categoryId: ids.categories[8],
    tags: "event, ưu đãi",
    originalPrice: 890000,
    discountPrice: 699000,
    stock: 20,
    images: ["demo/airbeat-event.jpg"],
    brand: "AirBeat",
    warranty: "12 tháng",
    origin: "Việt Nam",
    highlights: "Ưu đãi đến hết thời gian chương trình",
    specifications: { connection: "Bluetooth 5.3", batteryHours: 24 },
    reviews: [],
    ratings: 0,
    shopId: ids.shops.dienMay,
    shop: shopSnapshots.dienMay,
    sold_out: 0,
    status: "Active",
    createdAt: now,
  },
];

const orders = [
  {
    _id: ids.orders.orderOne,
    cart: [
      {
        _id: ids.products.taiNghe,
        name: "Tai nghe Bluetooth AirBeat",
        shopId: ids.shops.dienMay,
        categoryId: ids.categories[8],
        qty: 1,
        discountPrice: 749000,
        images: ["demo/airbeat-1.jpg"],
      },
    ],
    shippingAddress: {
      name: "Nguyễn Minh Anh",
      phoneNumber: 903456789,
      address: "12 Nguyễn Huệ, phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    },
    user: {
      _id: ids.users.minhAnh,
      name: "Nguyễn Minh Anh",
      email: "minh.anh.demo@example.local",
    },
    totalPrice: 749000,
    status: "Delivered",
    paymentInfo: { id: "DEMO-PAY-001", status: "Succeeded", type: "Cash on delivery" },
    paidAt: now,
    deliveredAt: now,
    createdAt: now,
  },
  {
    _id: ids.orders.orderTwo,
    cart: [
      {
        _id: ids.products.soTay,
        name: "Sổ tay bìa cứng Mây",
        shopId: ids.shops.nhaSach,
        categoryId: ids.categories[9],
        qty: 2,
        discountPrice: 69000,
        images: ["demo/so-tay-1.jpg"],
      },
      {
        _id: ids.products.butMay,
        name: "Bộ bút viết học sinh",
        shopId: ids.shops.nhaSach,
        categoryId: ids.categories[9],
        qty: 1,
        discountPrice: 35000,
        images: ["demo/bo-but-1.jpg"],
      },
    ],
    shippingAddress: {
      name: "Trần Gia Huy",
      phoneNumber: 912345678,
      address: "25 Lê Lợi, phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
    },
    user: {
      _id: ids.users.giaHuy,
      name: "Trần Gia Huy",
      email: "gia.huy.demo@example.local",
    },
    totalPrice: 173000,
    status: "Processing",
    paymentInfo: { id: "DEMO-PAY-002", status: "Pending", type: "Cash on delivery" },
    paidAt: now,
    createdAt: now,
  },
];

const coupouncodes = [
  {
    _id: ids.coupons.dienMay,
    name: "MINHPHAT10",
    value: 10,
    minAmount: 300000,
    maxAmount: 100000,
    shopId: ids.shops.dienMay,
    selectedProduct: ids.products.taiNghe,
    selectedProductName: "Tai nghe Bluetooth AirBeat",
    createdAt: now,
  },
  {
    _id: ids.coupons.nhaSach,
    name: "NHASACH5",
    value: 5,
    minAmount: 100000,
    maxAmount: 30000,
    shopId: ids.shops.nhaSach,
    selectedProductName: "Tất cả sản phẩm",
    createdAt: now,
  },
];

const withdraws = [
  {
    _id: ids.withdraw,
    seller: {
      _id: ids.shops.dienMay,
      name: "Điện Máy Minh Phát",
      email: "dienmay.demo@example.local",
      avatar: "demo/shop-dien-may.jpg",
    },
    amount: 500000,
    status: "Processing",
    createdAt: now,
    updatedAt: now,
  },
];

const conversations = [
  {
    _id: ids.conversation,
    groupTitle: "minh-anh-dien-may-minh-phat",
    members: [ids.users.minhAnh, ids.shops.dienMay],
    lastMessage: "Cảm ơn shop, mình đã nhận được hàng.",
    lastMessageId: ids.users.minhAnh,
    messages: [
      {
        _id: ObjectId("650000000000000000000801"),
        sender: ids.shops.dienMay,
        text: "Shop đã gửi đơn hàng cho bạn.",
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      },
      {
        _id: ObjectId("650000000000000000000802"),
        sender: ids.users.minhAnh,
        text: "Cảm ơn shop, mình đã nhận được hàng.",
        createdAt: new Date(now.getTime() - 60 * 60 * 1000),
      },
    ],
    nextBucketNumber: 2,
    createdAt: now,
    updatedAt: now,
  },
];

const messageBuckets = [
  {
    _id: ids.messageBucket,
    conversationId: ids.conversation,
    bucketNumber: 1,
    messages: [
      {
        _id: ObjectId("650000000000000000000803"),
        sender: ids.users.minhAnh,
        text: "Shop cho mình hỏi thời gian giao hàng dự kiến nhé.",
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
      },
      {
        _id: ObjectId("650000000000000000000804"),
        sender: ids.shops.dienMay,
        text: "Dạ đơn dự kiến được giao trong ngày mai ạ.",
        createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
      },
    ],
    createdAt: now,
    updatedAt: now,
  },
];

const collectionNames = [
  "users",
  "shops",
  "categories",
  "products",
  "orders",
  "coupouncodes",
  "withdraws",
  "conversations",
  "messages",
];
for (const name of collectionNames) {
  demo.createCollection(name);
}

demo.users.insertMany(users);
demo.shops.insertMany(shops);
demo.categories.insertMany(categories);
demo.products.insertMany(products);
demo.orders.insertMany(orders);
demo.coupouncodes.insertMany(coupouncodes);
demo.withdraws.insertMany(withdraws);
demo.conversations.insertMany(conversations);
demo.messages.insertMany(messageBuckets);
demo.messages.createIndex(
  { conversationId: 1, bucketNumber: 1 },
  { unique: true }
);

print("Demo data inserted into database: " + demo.getName());
printjson({
  users: demo.users.countDocuments(),
  shops: demo.shops.countDocuments(),
  categories: demo.categories.countDocuments(),
  products: demo.products.countDocuments(),
  normalProducts: demo.products.countDocuments({ type: "normal" }),
  eventProducts: demo.products.countDocuments({ type: "event" }),
  orders: demo.orders.countDocuments(),
  couponCodes: demo.coupouncodes.countDocuments(),
  withdraws: demo.withdraws.countDocuments(),
  conversations: demo.conversations.countDocuments(),
  archivedMessageBuckets: demo.messages.countDocuments(),
});
