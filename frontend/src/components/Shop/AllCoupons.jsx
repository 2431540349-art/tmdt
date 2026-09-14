import { Button } from "@material-ui/core";
import { DataGrid } from "@material-ui/data-grid";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { AiOutlineDelete, AiOutlinePlusCircle, RxCross1 } from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import Loader from "../Layout/Loader";
import { getErrorMessage, server } from "../../server";
import { toast } from "react-toastify";

const AllCoupons = () => {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [coupouns, setCoupouns] = useState([]);
    const [minAmount, setMinAmout] = useState(null);
    const [maxAmount, setMaxAmount] = useState(null);
    const [selectedProducts, setSelectedProducts] = useState(null);
    const [value, setValue] = useState(null);
    const { seller } = useSelector((state) => state.seller);
    const { products } = useSelector((state) => state.products);

    const dispatch = useDispatch();

    useEffect(() => {
        setIsLoading(true);
        axios
            .get(`${server}/coupon/get-coupon/${seller._id}`, {
                withCredentials: true,
            })
            .then((res) => {
                setIsLoading(false);
                setCoupouns(res.data.couponCodes);
            })
            .catch((error) => {
                setIsLoading(false);
            });
    }, [dispatch, seller._id]);

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa mã giảm giá này?")) {
            axios.delete(`${server}/coupon/delete-coupon/${id}`, { withCredentials: true }).then((res) => {
                toast.success("Xóa mã giảm giá thành công!");
                window.location.reload();
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        await axios
            .post(
                `${server}/coupon/create-coupon-code`,
                {
                    name,
                    minAmount,
                    maxAmount,
                    selectedProducts,
                    value,
                    shopId: seller._id,
                },
                { withCredentials: true }
            )
            .then((res) => {
                toast.success("Tạo mã giảm giá thành công!");
                setOpen(false);
                window.location.reload();
            })
            .catch((error) => {
                toast.error(getErrorMessage(error));
            });
    };

    const formatVND = (amount) => {
        if (!amount) return "-";
        return Number(amount).toLocaleString("vi-VN") + " ₫";
    };

    const columns = [
        { field: "id", headerName: "Mã ID", minWidth: 140, flex: 0.6 },
        {
            field: "name",
            headerName: "Tên Mã Giảm Giá",
            minWidth: 160,
            flex: 1.2,
            renderCell: (params) => (
                <span className="font-bold text-[#ee4d2d] bg-orange-50 px-2 py-1 rounded border border-[#ee4d2d]/20 text-xs">
                    {params.value}
                </span>
            ),
        },
        {
            field: "price",
            headerName: "Tỷ Lệ Giảm",
            minWidth: 110,
            flex: 0.7,
            renderCell: (params) => (
                <span className="font-semibold text-emerald-600">
                    {params.value}
                </span>
            ),
        },
        {
            field: "minAmount",
            headerName: "Đơn Tối Thiểu",
            minWidth: 130,
            flex: 0.8,
        },
        {
            field: "maxAmount",
            headerName: "Giảm Tối Đa",
            minWidth: 130,
            flex: 0.8,
        },
        {
            field: "selectedProducts",
            headerName: "Sản Phẩm Áp Dụng",
            minWidth: 160,
            flex: 1,
        },
        {
            field: "Delete",
            flex: 0.6,
            minWidth: 100,
            headerName: "Hành Động",
            sortable: false,
            renderCell: (params) => {
                return (
                    <Button onClick={() => handleDelete(params.id)} style={{ color: "#ef4444" }}>
                        <AiOutlineDelete size={18} />
                    </Button>
                );
            },
        },
    ];

    const row = [];

    coupouns &&
        coupouns.forEach((item) => {
            row.push({
                id: item._id,
                name: item.name,
                price: item.value + " %",
                minAmount: formatVND(item.minAmount),
                maxAmount: formatVND(item.maxAmount),
                selectedProducts: item.selectedProducts || "Tất cả sản phẩm",
            });
        });

    return (
        <>
            {isLoading ? (
                <Loader />
            ) : (
                <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-65px)]">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Quản Lý Mã Giảm Giá Shopee</h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    Tạo voucher khuyến mãi để kích thích người mua hoàn tất đơn hàng
                                </p>
                            </div>
                            <button
                                className="bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition cursor-pointer w-fit"
                                onClick={() => setOpen(true)}
                            >
                                <AiOutlinePlusCircle size={18} />
                                <span>Tạo Mã Giảm Giá Mới</span>
                            </button>
                        </div>

                        <DataGrid
                            rows={row}
                            columns={columns}
                            pageSize={10}
                            disableSelectionOnClick
                            autoHeight
                        />
                    </div>

                    {open && (
                        <div className="fixed top-0 left-0 w-full h-screen bg-black/50 backdrop-blur-xs z-[20000] flex items-center justify-center p-4">
                            <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl p-6 relative space-y-4 animate-fadeIn">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                    <h5 className="text-lg font-bold text-gray-800">
                                        Tạo Mã Giảm Giá Mới
                                    </h5>
                                    <RxCross1
                                        size={22}
                                        className="cursor-pointer text-gray-400 hover:text-gray-700"
                                        onClick={() => setOpen(false)}
                                    />
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                                            Tên Mã Giảm Giá (Mã Voucher) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            value={name}
                                            className="w-full px-3 py-2 border border-gray-300 rounded text-xs outline-none focus:border-[#ee4d2d]"
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="VD: SHOPEE20, GIAM30K..."
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                                            Tỷ Lệ Giảm Giá (%) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            name="value"
                                            value={value || ""}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded text-xs outline-none focus:border-[#ee4d2d]"
                                            onChange={(e) => setValue(e.target.value)}
                                            placeholder="VD: 10 (nghĩa là giảm 10%)"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                Đơn Hàng Tối Thiểu (₫)
                                            </label>
                                            <input
                                                type="number"
                                                value={minAmount || ""}
                                                className="w-full px-3 py-2 border border-gray-300 rounded text-xs outline-none focus:border-[#ee4d2d]"
                                                onChange={(e) => setMinAmout(e.target.value)}
                                                placeholder="VD: 100000"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                Giảm Giá Tối Đa (₫)
                                            </label>
                                            <input
                                                type="number"
                                                value={maxAmount || ""}
                                                className="w-full px-3 py-2 border border-gray-300 rounded text-xs outline-none focus:border-[#ee4d2d]"
                                                onChange={(e) => setMaxAmount(e.target.value)}
                                                placeholder="VD: 50000"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                                            Áp Dụng Cho Sản Phẩm
                                        </label>
                                        <select
                                            className="w-full px-3 py-2 border border-gray-300 rounded text-xs outline-none focus:border-[#ee4d2d] bg-white"
                                            value={selectedProducts || ""}
                                            onChange={(e) => setSelectedProducts(e.target.value)}
                                        >
                                            <option value="">Tất cả sản phẩm trong shop</option>
                                            {products &&
                                                products.map((i) => (
                                                    <option value={i.name} key={i._id || i.name}>
                                                        {i.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => setOpen(false)}
                                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-5 py-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white rounded text-xs font-bold uppercase tracking-wide cursor-pointer shadow-sm"
                                        >
                                            Tạo Mã Voucher
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default AllCoupons;