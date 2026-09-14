import React from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import ShopInfo from "../../components/Shop/ShopInfo";
import ShopProfileData from "../../components/Shop/ShopProfileData";

const ShopPreviewPage = () => {
  return (
    <div>
      <Header />
      <div className="w-full bg-[#f5f5f5] min-h-screen pb-12">
        <div className="w-full max-w-[1200px] mx-auto pt-4 px-2 800px:px-4">
          <ShopInfo isOwner={false} />
          <div className="mt-4">
            <ShopProfileData isOwner={false} />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ShopPreviewPage;
