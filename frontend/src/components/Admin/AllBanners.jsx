import React, { useEffect, useState } from "react";
import { getAllBanners, addNewBanner, deleteBanner } from "../../utils/bannerHelper";
import { AiOutlinePlusCircle, AiOutlineDelete, AiOutlineCamera, AiOutlineLink } from "../../Assests/phosphorIcons";
import { toast } from "react-toastify";

const AllBanners = () => {
  const [banners, setBanners] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [cta, setCta] = useState("Khám Phá Ngay");
  const [imgType, setImgType] = useState("device"); // "device" or "url"
  const [imgUrl, setImgUrl] = useState("");
  const [bgStyle, setBgStyle] = useState("image");

  const bgOptions = [
    { label: "🖼️ Dùng ảnh đã chọn làm Nền Banner (Ảnh tràn toàn bộ)", value: "image" },
    { label: "Lớp phủ Tối Mỏng (Nổi bật chữ trên ảnh)", value: "from-black/70 via-black/40 to-transparent" },
    { label: "Shopee Đỏ Cam Gradient", value: "from-[#ee4d2d] via-orange-500 to-red-600" },
    { label: "Xanh Dương Công Nghệ", value: "from-blue-600 via-sky-500 to-indigo-700" },
    { label: "Xanh Lá Mạ Tươi Mát", value: "from-emerald-600 via-teal-500 to-cyan-700" },
    { label: "Tím Sang Trọng", value: "from-purple-600 via-indigo-600 to-pink-600" },
    { label: "Vàng Rực Rỡ", value: "from-amber-500 via-yellow-500 to-orange-500" },
  ];

  const loadData = () => {
    setBanners(getAllBanners());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("shopee_banners_updated", handleUpdate);
    return () => {
      window.removeEventListener("shopee_banners_updated", handleUpdate);
    };
  }, []);

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Vui lòng chọn ảnh có kích thước dưới 5MB!");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setImgUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateBanner = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Vui lòng nhập tiêu đề Banner!");
      return;
    }
    if (!imgUrl.trim()) {
      toast.error("Vui lòng chọn hoặc dán ảnh Banner!");
      return;
    }

    try {
      addNewBanner({
        title,
        subtitle,
        cta,
        img: imgUrl,
        bg: bgStyle,
      });
      toast.success("Tạo Banner mới thành công!");
      setTitle("");
      setSubtitle("");
      setCta("Khám Phá Ngay");
      setImgUrl("");
      setShowModal(false);
    } catch (err) {
      toast.error("Không thể tạo Banner!");
    }
  };

  const handleDeleteBanner = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa Banner này?")) {
      deleteBanner(id);
      toast.success("Đã xóa Banner!");
    }
  };

  return (
    <div className="w-full p-4 sm:p-6 bg-gray-50 min-h-screen font-sans">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white p-4 rounded-xl shadow-xs border border-gray-200">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Quản Lý Banners Trang Chủ</h2>
          <p className="text-xs text-gray-500 mt-1">
            Thêm, chỉnh sửa hoặc xóa các Banner quảng cáo xuất hiện trên Slide Trang Chủ.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer shrink-0"
        >
          <AiOutlinePlusCircle size={18} />
          <span>Thêm Banner Mới</span>
        </button>
      </div>

      {/* Banners Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners && banners.length > 0 ? (
          banners.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between"
            >
              {/* Preview Banner Box */}
              <div className="relative text-white p-5 flex items-center justify-between min-h-[150px] overflow-hidden rounded-t-2xl">
                {item.img && (
                  <img
                    src={item.img}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover z-0"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
                <div
                  className={`absolute inset-0 z-1 ${
                    item.bg === "image" || !item.bg
                      ? "bg-gradient-to-r from-black/75 via-black/45 to-transparent"
                      : `bg-gradient-to-r ${item.bg}`
                  }`}
                ></div>

                <div className="relative z-10 max-w-[80%] space-y-1">
                  <span className="inline-block bg-yellow-400 text-gray-900 font-extrabold text-[9px] px-2 py-0.5 rounded uppercase">
                    KHUYẾN MÃI
                  </span>
                  <h4 className="text-base font-extrabold line-clamp-1 drop-shadow">{item.title}</h4>
                  <p className="text-xs text-white/95 line-clamp-1 drop-shadow-sm">{item.subtitle}</p>
                  <span className="inline-block bg-[#ee4d2d] text-white font-bold text-[10px] px-3 py-1 rounded-full mt-2 shadow">
                    {item.cta || "Xem Ngay"}
                  </span>
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-3 bg-gray-50 flex items-center justify-between text-xs border-t border-gray-100">
                <span className="text-gray-500 font-medium">ID: {item.id}</span>
                <button
                  onClick={() => handleDeleteBanner(item.id)}
                  className="flex items-center gap-1 text-red-500 hover:text-red-700 font-bold cursor-pointer"
                >
                  <AiOutlineDelete size={16} />
                  <span>Xóa Banner</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 bg-white rounded-xl p-8 text-center text-gray-500 text-sm">
            Chưa có Banner nào. Hãy bấm "Thêm Banner Mới" để tạo!
          </div>
        )}
      </div>

      {/* Add Banner Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Thêm Banner Quảng Cáo Mới
            </h3>
            <form onSubmit={handleCreateBanner} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Tiêu đề Banner <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: ĐẠI TIỆC MUA SẮM SHOPEE 2026"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Mô tả phụ</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="VD: Giảm trực tiếp 50% cho tất cả đơn hàng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Tên nút bấm (CTA)</label>
                <input
                  type="text"
                  value={cta}
                  onChange={(e) => setCta(e.target.value)}
                  placeholder="VD: Mua Ngay, Săn Deal, Xem Chi Tiết"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Màu nền Banner</label>
                <select
                  value={bgStyle}
                  onChange={(e) => setBgStyle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#ee4d2d]"
                >
                  {bgOptions.map((opt, idx) => (
                    <option key={idx} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Image Input Options */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Hình ảnh Banner <span className="text-red-500">*</span></label>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setImgType("device");
                      setImgUrl("");
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1 cursor-pointer border ${
                      imgType === "device"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineCamera size={14} />
                    <span>Tải từ thiết bị</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImgType("url");
                      setImgUrl("");
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1 cursor-pointer border ${
                      imgType === "url"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineLink size={14} />
                    <span>Dùng Link (URL)</span>
                  </button>
                </div>

                {imgType === "device" ? (
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                    <AiOutlineCamera className="w-6 h-6 mb-1 text-gray-400" />
                    <p className="text-xs text-gray-500">Chọn tệp ảnh từ máy tính</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={imgUrl}
                    onChange={(e) => setImgUrl(e.target.value)}
                    placeholder="https://example.com/banner.png"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#ee4d2d]"
                  />
                )}

                {imgUrl && (
                  <div className="mt-2 p-2 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={imgUrl}
                        alt="Preview"
                        className="w-10 h-10 object-contain rounded border bg-white"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3659/3659899.png";
                        }}
                      />
                      <span className="text-xs text-gray-600 font-medium">Đã chọn ảnh</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImgUrl("")}
                      className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#ee4d2d] text-white rounded-lg shadow hover:bg-[#d73211] cursor-pointer"
                >
                  Thêm Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllBanners;
