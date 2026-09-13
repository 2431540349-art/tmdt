import React from "react";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar";
import ShopCreateCategory from "../../components/Shop/ShopCreateCategory";

const ShopCategoriesPage = () => {
  return (
    <div>
      <DashboardHeader />
      <div className="flex items-start justify-between w-full">
        <div className="w-[80px] 800px:w-[330px]">
          <DashboardSideBar active={12} />
        </div>
        <div className="w-full flex-1">
          <ShopCreateCategory />
        </div>
      </div>
    </div>
  );
};

export default ShopCategoriesPage;
