// Helper to manage Admin Banners in localStorage

const STORAGE_KEY = "shopee_admin_banners";

const defaultBanners = [
  {
    id: "1",
    title: "SẠCH BỤI LỌC KHUẨN - SIÊU DEALS ĐIỆN MÁY",
    subtitle: "Giảm tới 50% + Trợ giá thu cũ đến 2.000.000đ",
    bg: "image",
    cta: "Khám Phá Ngay",
    img: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "2",
    title: "ĐẠI TIỆC CÔNG NGHỆ SHOPEE - GIÁ SỐC KỊCH SÀN",
    subtitle: "Miễn phí vận chuyển toàn quốc + Trả góp 0%",
    bg: "image",
    cta: "Săn Deal Ngay",
    img: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "3",
    title: "GIA DỤNG THÔNG MINH - NÂNG TẦM CUỘC SỐNG",
    subtitle: "Bảo hành 1 đổi 1 tận nhà trong 30 ngày",
    bg: "image",
    cta: "Xem Chi Tiết",
    img: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=1200&auto=format&fit=crop",
  },
];

export const getAllBanners = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultBanners));
      return defaultBanners;
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultBanners;
  } catch (err) {
    console.error("Error reading admin banners:", err);
    return defaultBanners;
  }
};

export const addNewBanner = (bannerData) => {
  const current = getAllBanners();
  const newBanner = {
    id: Date.now().toString(),
    title: bannerData.title || "BANNER MỚI",
    subtitle: bannerData.subtitle || "Khuyến mãi cực hot",
    bg: bannerData.bg || "image",
    cta: bannerData.cta || "Xem Ngay",
    img: bannerData.img || "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200&auto=format&fit=crop",
  };
  const updated = [newBanner, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("shopee_banners_updated"));
  return newBanner;
};

export const deleteBanner = (id) => {
  const current = getAllBanners();
  const updated = current.filter((b) => b.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("shopee_banners_updated"));
  return updated;
};
