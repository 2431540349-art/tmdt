import React from "react";
import ShopSettings from "../../components/Shop/ShopSettings";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar";

const ShopSettingsPage = () => {
    return (
        <div className="bg-[#f5f5f5] min-h-screen">
            <DashboardHeader />
            <div className="flex justify-between w-full">
                <div className="w-[80px] 800px:w-[330px] shrink-0">
                    <DashboardSideBar active={11} />
                </div>
                <div className="w-full justify-center flex min-w-0">
                    <ShopSettings />
                </div>
            </div>
        </div>
    );
};

export default ShopSettingsPage;