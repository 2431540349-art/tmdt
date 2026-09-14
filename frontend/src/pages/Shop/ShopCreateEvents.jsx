import React from 'react'
import DashboardHeader from '../../components/Shop/Layout/DashboardHeader'
import CreateEvent from "../../components/Shop/CreateEvent";
import DashboardSideBar from '../../components/Shop/Layout/DashboardSideBar';

const ShopCreateEvents = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex justify-between w-full">
                <div className="w-[80px] 800px:w-[330px] shrink-0">
                    <DashboardSideBar active={6} />
                </div>
                <div className="w-full justify-center flex min-w-0">
                    <CreateEvent />
                </div>
            </div>
        </div>
    )
}

export default ShopCreateEvents