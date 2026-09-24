import React from 'react';
import Header from "../components/Layout/Header";
import Hero from '../components/Route/Hero/Hero';
import CategorySuperDeals from '../components/Route/CategorySuperDeals/CategorySuperDeals';
import MegaFlashSale from '../components/Route/MegaFlashSale/MegaFlashSale';
import PromoBanners from '../components/Route/PromoBanners/PromoBanners';
import CategoryCampaignBlock from '../components/Route/CategoryCampaignBlock/CategoryCampaignBlock';
import SuggestedProducts from '../components/Route/SuggestedProducts/SuggestedProducts';
import TradeInBanner from '../components/Route/TradeInBanner/TradeInBanner';
import Footer from "../components/Layout/Footer";
import AIRecommendedProducts from "../components/AIRecommendedProducts";

const HomePage = () => {
    return (
        <div className="bg-[#f5f5f5] min-h-screen">
            {/* Header remains unchanged */}
            <Header activeHeading={1} />
            
            {/* Hero Slider & Quick Services */}
            <Hero />

            {/* Category Super Deals Section */}
            <CategorySuperDeals />

            {/* Mega Flash Sale: Golden Deal Header & Red Container */}
            <MegaFlashSale />

            {/* Mid Promotional Banners Grid */}
            <PromoBanners />

            {/* Campaign Block 1: Điện máy Tivi & Tủ lạnh */}
            <CategoryCampaignBlock
                title="ĐIỆN MÁY GIA ĐÌNH - TIVI & TỦ LẠNH"
                categoryName="Tivi"
                bannerTitle="Tivi 4K & Tủ Lạnh Inverter"
                bannerDesc="Trợ giá thu cũ đổi mới lên đến 2.000.000đ. Giao lắp miễn phí toàn quốc."
                bgGradient="from-blue-700 via-indigo-800 to-slate-900"
            />

            {/* Campaign Block 2: Đồ gia dụng & Nội thất */}
            <CategoryCampaignBlock
                title="NỘI THẤT & GIA DỤNG THÔNG MINH"
                categoryName="Gia Dụng"
                bannerTitle="Đồ Gia Dụng Nổi Bật"
                bannerDesc="Bảo hành 1 đổi 1 trong 30 ngày. Giảm thêm 10% khi thanh toán bằng ShopeePay."
                bgGradient="from-[#ee4d2d] via-orange-600 to-amber-700"
            />

            {/* Personalized "Gợi Ý Cho Bạn" Feed */}
            <AIRecommendedProducts />

            {/* Trade-in Promo & Brand Logos Footer Bar */}
            <TradeInBanner />

            {/* Main Footer */}
            <Footer />
        </div>
    );
};

export default HomePage;