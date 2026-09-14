import React from 'react'
import DashboardHeader from '../../components/Shop/Layout/DashboardHeader'
import WithdrawMoney from "../../components/Shop/WithdrawMoney";
import DashboardSideBar from '../../components/Shop/Layout/DashboardSideBar';

const ShopWithDrawMoneyPage = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex justify-between w-full">
                <div className="w-[80px] 800px:w-[330px] shrink-0">
                    <DashboardSideBar active={7} />
                </div>
                <div className="w-full justify-center flex min-w-0">
                    <WithdrawMoney />
                </div>
            </div>
        </div>
    )
}

export default ShopWithDrawMoneyPage