import { Button } from "@material-ui/core";
import { DataGrid } from "@material-ui/data-grid";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Loader from "../Layout/Loader";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { AiOutlineArrowRight } from "../../Assests/phosphorIcons";

const AllOrders = () => {
    const { orders, isLoading } = useSelector((state) => state.order);
    const { seller } = useSelector((state) => state.seller);

    const dispatch = useDispatch();

    useEffect(() => {
        if (seller?._id) {
            dispatch(getAllOrdersOfShop(seller._id));
        }
    }, [dispatch, seller?._id]);

    const getStatusBadge = (status) => {
        let bgClass = "bg-gray-100 text-gray-700";
        let text = status || "Đang xử lý";

        if (status === "Delivered" || status === "Đã giao hàng") {
            bgClass = "bg-emerald-50 text-emerald-600 border-emerald-200";
            text = "Đã giao thành công";
        } else if (status === "Processing" || status === "Đang xử lý") {
            bgClass = "bg-blue-50 text-blue-600 border-blue-200";
            text = "Chờ xác nhận";
        } else if (status === "Transferred to delivery partner" || status === "Shipping") {
            bgClass = "bg-orange-50 text-[#ee4d2d] border-orange-200";
            text = "Đang vận chuyển";
        } else if (status === "Refund Success") {
            bgClass = "bg-purple-50 text-purple-600 border-purple-200";
            text = "Đã hoàn tiền";
        }

        return (
            <span className={`px-2.5 py-1 rounded border text-xs font-semibold ${bgClass}`}>
                {text}
            </span>
        );
    };

    const columns = [
        { field: "id", headerName: "Mã Đơn Hàng", minWidth: 160, flex: 0.8 },

        {
            field: "status",
            headerName: "Trạng Thái Đơn Hàng",
            minWidth: 170,
            flex: 1,
            renderCell: (params) => getStatusBadge(params.value),
        },
        {
            field: "itemsQty",
            headerName: "Số Lượng",
            type: "number",
            minWidth: 100,
            flex: 0.6,
        },

        {
            field: "total",
            headerName: "Tổng Thanh Toán",
            type: "number",
            minWidth: 150,
            flex: 0.9,
            renderCell: (params) => (
                <span className="font-bold text-[#ee4d2d]">
                    {params.value}
                </span>
            ),
        },

        {
            field: "actions",
            flex: 0.6,
            minWidth: 110,
            headerName: "Chi Tiết",
            sortable: false,
            renderCell: (params) => {
                return (
                    <Link to={`/order/${params.id}`}>
                        <Button style={{ minWidth: "auto", padding: "6px" }}>
                            <AiOutlineArrowRight size={18} className="text-[#ee4d2d]" />
                        </Button>
                    </Link>
                );
            },
        },
    ];

    const row = [];

    orders &&
        orders.forEach((item) => {
            row.push({
                id: item._id,
                itemsQty: item.cart ? item.cart.length : 0,
                total: (item.totalPrice ? Number(item.totalPrice).toLocaleString("vi-VN") : 0) + " ₫",
                status: item.status,
                actions: item._id,
            });
        });

    return (
        <>
            {isLoading ? (
                <Loader />
            ) : (
                <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-65px)]">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 space-y-4">
                        <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Quản Lý Tất Cả Đơn Hàng</h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    Theo dõi trạng thái xử lý và vận chuyển đơn hàng Kênh Người Bán Shopee
                                </p>
                            </div>
                            <span className="bg-orange-50 text-[#ee4d2d] text-xs font-bold px-3 py-1.5 rounded-full border border-[#ee4d2d]/20">
                                Tổng đơn: {orders ? orders.length : 0}
                            </span>
                        </div>

                        <DataGrid
                            rows={row}
                            columns={columns}
                            pageSize={10}
                            disableSelectionOnClick
                            autoHeight
                        />
                    </div>
                </div>
            )}
        </>
    );
};

export default AllOrders;