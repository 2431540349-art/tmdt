import React, { useEffect } from "react";
import { AiOutlineArrowRight, AiOutlineMoneyCollect, AiOutlineCheckCircle, AiOutlineClockCircle } from "../../Assests/phosphorIcons";
import styles from "../../styles/styles";
import { Link } from "react-router-dom";
import { MdBorderClear } from "../../Assests/phosphorIcons";
import { FiShoppingBag, FiPackage } from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { getAllProductsShop } from "../../redux/actions/product";
import { Button } from "@material-ui/core";
import { DataGrid } from "@material-ui/data-grid";
import AIBestSellers from "../../pages/Shop/AIBestSellers";

const DashboardHero = () => {
    const dispatch = useDispatch();
    const { orders } = useSelector((state) => state.order);
    const { seller } = useSelector((state) => state.seller);
    const { products } = useSelector((state) => state.products);

    useEffect(() => {
        if (seller?._id) {
            dispatch(getAllOrdersOfShop(seller._id));
            dispatch(getAllProductsShop(seller._id));
        }
    }, [dispatch, seller]);

    const availableBalance = seller?.availableBalance || 0;

    // Filter order counts for Shopee To-Do list
    const pendingOrders = orders ? orders.filter(o => o.status === "Processing" || o.status === "Initial").length : 0;
    const shippingOrders = orders ? orders.filter(o => o.status === "Transferred to delivery partner").length : 0;
    const deliveredOrders = orders ? orders.filter(o => o.status === "Delivered").length : 0;
    const refundOrders = orders ? orders.filter(o => o.status === "Processing refund" || o.status === "Refund Success").length : 0;

    const columns = [
        { field: "id", headerName: "Mã đơn hàng", minWidth: 160, flex: 0.8 },
        {
            field: "status",
            headerName: "Trạng thái",
            minWidth: 140,
            flex: 0.7,
            renderCell: (params) => {
                const status = params.row.status;
                let badgeStyle = "bg-gray-100 text-gray-700 border-gray-200";
                let statusText = status;

                if (status === "Delivered") {
                    badgeStyle = "bg-emerald-50 text-emerald-600 border-emerald-200";
                    statusText = "Đã giao hàng";
                } else if (status === "Processing") {
                    badgeStyle = "bg-blue-50 text-blue-600 border-blue-200";
                    statusText = "Chờ xử lý";
                } else if (status === "Transferred to delivery partner") {
                    badgeStyle = "bg-orange-50 text-[#ee4d2d] border-orange-200";
                    statusText = "Đang vận chuyển";
                } else if (status === "Processing refund" || status === "Refund Success") {
                    badgeStyle = "bg-purple-50 text-purple-600 border-purple-200";
                    statusText = "Trả hàng/Hoàn tiền";
                }

                return (
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-none border ${badgeStyle}`}>
                        {statusText}
                    </span>
                );
            },
        },
        {
            field: "itemsQty",
            headerName: "Số lượng",
            type: "number",
            minWidth: 100,
            flex: 0.6,
        },
        {
            field: "total",
            headerName: "Tổng tiền",
            type: "number",
            minWidth: 140,
            flex: 0.8,
        },
        {
            field: " ",
            flex: 0.6,
            minWidth: 100,
            headerName: "Thao tác",
            sortable: false,
            renderCell: (params) => {
                return (
                    <Link to={`/order/${params.id}`} className="text-xs font-bold text-[#ee4d2d] hover:underline">
                        Chi tiết
                    </Link>
                );
            },
        },
    ];

    const row = [];

    orders && orders.forEach((item) => {
        row.push({
            id: item._id,
            itemsQty: item.cart ? item.cart.reduce((acc, item) => acc + item.qty, 0) : 0,
            total: (item.totalPrice ? Number(item.totalPrice).toLocaleString("vi-VN") : 0) + " ₫",
            status: item.status,
        });
    });

    return (
        <div className="w-full p-6 bg-[#f6f6f6] min-h-[calc(100vh-60px)] space-y-6">
            
            {/* Header Title Bar */}
            <div className="bg-white p-5 border border-gray-200 rounded-none shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <span className="w-1.5 h-5 bg-[#ee4d2d]"></span>
                        <span>Danh Mục Cần Xử Lý</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">Những việc bạn phải làm trong hôm nay cho Shop của mình</p>
                </div>
                <span className="bg-orange-50 text-[#ee4d2d] border border-orange-200 text-xs font-bold px-3 py-1 rounded-none">
                    Shopee Seller Centre
                </span>
            </div>

            {/* Shopee Seller To-Do List Grid (Sharp Boxes) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Link to="/dashboard-orders" className="bg-white p-4 border border-gray-200 rounded-none hover:border-[#ee4d2d] transition-all text-center group">
                    <h4 className="text-xl font-semibold text-[#ee4d2d]">{pendingOrders}</h4>
                    <p className="text-xs font-semibold text-gray-700 mt-1 group-hover:text-[#ee4d2d]">Chờ Xác Nhận</p>
                </Link>
                <Link to="/dashboard-orders" className="bg-white p-4 border border-gray-200 rounded-none hover:border-[#ee4d2d] transition-all text-center group">
                    <h4 className="text-xl font-semibold text-blue-600">{shippingOrders}</h4>
                    <p className="text-xs font-semibold text-gray-700 mt-1 group-hover:text-[#ee4d2d]">Đang Vận Chuyển</p>
                </Link>
                <Link to="/dashboard-orders" className="bg-white p-4 border border-gray-200 rounded-none hover:border-[#ee4d2d] transition-all text-center group">
                    <h4 className="text-xl font-semibold text-emerald-600">{deliveredOrders}</h4>
                    <p className="text-xs font-semibold text-gray-700 mt-1 group-hover:text-[#ee4d2d]">Đã Giao Thành Công</p>
                </Link>
                <Link to="/dashboard-refunds" className="bg-white p-4 border border-gray-200 rounded-none hover:border-[#ee4d2d] transition-all text-center group">
                    <h4 className="text-xl font-semibold text-purple-600">{refundOrders}</h4>
                    <p className="text-xs font-semibold text-gray-700 mt-1 group-hover:text-[#ee4d2d]">Đơn Trả Hàng/Hoàn Tiền</p>
                </Link>
            </div>

            {/* Section: Phân Tích Bán Hàng & Số Dư */}
            <div>
                <div className="flex items-center gap-2 mb-3">
                    <span className="w-1.5 h-5 bg-[#ee4d2d]"></span>
                    <h3 className="text-base font-bold text-gray-900 uppercase tracking-wide">Hiệu Quả Bán Hàng & Tài Chính</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {/* Card 1: Số Dư */}
                    <div className="bg-white p-5 border border-gray-200 rounded-none shadow-2xs">
                        <div className="flex items-center justify-between">
                            <div className="w-10 h-10 bg-orange-50 text-[#ee4d2d] flex items-center justify-center">
                                <AiOutlineMoneyCollect size={24} />
                            </div>
                            <Link to="/dashboard-withdraw-money" className="text-xs font-bold text-[#ee4d2d] hover:underline">
                                Rút Tiền -&gt;
                            </Link>
                        </div>
                        <div className="mt-4">
                            <span className="text-xs font-bold text-gray-400 uppercase">Số Dư Tài Khoản Shop</span>
                            <h3 className="text-xl font-semibold text-[#ee4d2d] mt-1">
                                {Number(availableBalance).toLocaleString("vi-VN")} ₫
                            </h3>
                            <p className="text-[11px] text-gray-400 mt-0.5">(Đã khấu trừ 10% phí dịch vụ)</p>
                        </div>
                    </div>

                    {/* Card 2: Đơn Hàng */}
                    <div className="bg-white p-5 border border-gray-200 rounded-none shadow-2xs">
                        <div className="flex items-center justify-between">
                            <div className="w-10 h-10 bg-blue-50 text-blue-600 flex items-center justify-center">
                                <FiShoppingBag size={24} />
                            </div>
                            <Link to="/dashboard-orders" className="text-xs font-bold text-[#ee4d2d] hover:underline">
                                Xem Đơn -&gt;
                            </Link>
                        </div>
                        <div className="mt-4">
                            <span className="text-xs font-bold text-gray-400 uppercase">Tổng Tất Cả Đơn Hàng</span>
                            <h3 className="text-2xl font-black text-gray-900 mt-1">
                                {orders ? orders.length : 0} <span className="text-xs font-normal text-gray-500">Đơn</span>
                            </h3>
                            <p className="text-[11px] text-gray-400 mt-0.5">Tổng số đơn hàng phát sinh</p>
                        </div>
                    </div>

                    {/* Card 3: Sản Phẩm */}
                    <div className="bg-white p-5 border border-gray-200 rounded-none shadow-2xs">
                        <div className="flex items-center justify-between">
                            <div className="w-10 h-10 bg-purple-50 text-purple-600 flex items-center justify-center">
                                <FiPackage size={24} />
                            </div>
                            <Link to="/dashboard-products" className="text-xs font-bold text-[#ee4d2d] hover:underline">
                                Sản Phẩm -&gt;
                            </Link>
                        </div>
                        <div className="mt-4">
                            <span className="text-xs font-bold text-gray-400 uppercase">Sản Phẩm Đang Đăng Bán</span>
                            <h3 className="text-2xl font-black text-gray-900 mt-1">
                                {products ? products.length : 0} <span className="text-xs font-normal text-gray-500">Mặt hàng</span>
                            </h3>
                            <p className="text-[11px] text-gray-400 mt-0.5">Sản phẩm có sẵn trong gian hàng</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. CHÈN BẢNG THỐNG KÊ AI VÀO ĐÂY */}
            <AIBestSellers />

            {/* Section: Đơn Hàng Mới Nhất */}
            <div className="bg-white p-5 border border-gray-200 rounded-none shadow-2xs">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
                    <div>
                        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-[#ee4d2d]"></span>
                            <span>Đơn Hàng Mới Nhất</span>
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">Danh sách các đơn hàng mới cần chuẩn bị gửi vận chuyển</p>
                    </div>
                    <Link to="/dashboard-orders" className="text-xs font-bold text-[#ee4d2d] hover:underline bg-orange-50 px-3 py-1.5 border border-orange-200">
                        Quản lý tất cả đơn hàng
                    </Link>
                </div>

                <div className="w-full min-h-[40vh]">
                    <DataGrid
                        rows={row}
                        columns={columns}
                        pageSize={8}
                        disableSelectionOnClick
                        autoHeight
                    />
                </div>
            </div>

        </div>
    );
};

export default DashboardHero;