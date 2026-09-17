import { Button } from "@material-ui/core";
import { DataGrid } from "@material-ui/data-grid";
import React, { useEffect } from "react";
import { AiOutlineDelete, AiOutlineEye } from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getAllProductsShop } from "../../redux/actions/product";
import { deleteProduct } from "../../redux/actions/product";
import Loader from "../Layout/Loader";
import axios from "axios";
import { server } from "../../server";
import { useState } from "react";
import { toast } from "react-toastify";

const AllProducts = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get(`${server}/product/admin-all-products`, { withCredentials: true })
      .then((res) => {
        setData(res.data.products);
      });
  }, []);

  const handleToggleStatus = async (id, status) => {
    try {
      const res = await axios.put(
        `${server}/product/update-product-status/${id}`,
        { status },
        { withCredentials: true }
      );
      toast.success(res.data.message);
      // Reload list
      const updatedData = await axios.get(`${server}/product/admin-all-products`, { withCredentials: true });
      setData(updatedData.data.products);
    } catch (err) {
      toast.error("Cập nhật trạng thái thất bại!");
    }
  };

  const columns = [
    { field: "id", headerName: "Mã sản phẩm", minWidth: 130, flex: 0.7 },
    {
      field: "name",
      headerName: "Tên",
      minWidth: 180,
      flex: 1.4,
    },
    {
      field: "price",
      headerName: "Giá",
      minWidth: 100,
      flex: 0.6,
    },
    {
      field: "Stock",
      headerName: "Tồn kho",
      type: "number",
      minWidth: 80,
      flex: 0.5,
    },
    {
      field: "sold",
      headerName: "Đã bán",
      type: "number",
      minWidth: 100,
      flex: 0.6,
    },
    {
      field: "status",
      headerName: "Trạng thái",
      minWidth: 120,
      flex: 0.8,
      renderCell: (params) => {
        const status = params.row.status || "Active";
        const stock = params.row.Stock;
        if (status === "Disabled") {
          return <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded font-bold">VÔ HIỆU HÓA</span>;
        }
        if (status === "Hidden" || stock === 0) {
          return <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded font-bold">ĐÃ ẨN (HẾT HÀNG)</span>;
        }
        return <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded font-bold">HOẠT ĐỘNG</span>;
      },
    },
    {
      field: "Preview",
      flex: 0.5,
      minWidth: 70,
      headerName: "Xem",
      sortable: false,
      renderCell: (params) => {
        return (
          <Link to={`/product/${params.id}`}>
            <Button>
              <AiOutlineEye size={18} />
            </Button>
          </Link>
        );
      },
    },
    {
      field: "Actions",
      flex: 1.1,
      minWidth: 150,
      headerName: "Thao tác (Admin)",
      sortable: false,
      renderCell: (params) => {
        const item = params.row.rawItem;
        const currentStatus = item?.status || "Active";
        return (
          <div className="flex items-center gap-1.5 py-1">
            {currentStatus !== "Disabled" ? (
              <button
                onClick={() => handleToggleStatus(item._id, "Disabled")}
                className="px-2 py-1 bg-red-50 border border-red-300 text-red-700 hover:bg-red-100 text-[11px] font-semibold rounded"
              >
                Vô hiệu hóa
              </button>
            ) : (
              <button
                onClick={() => handleToggleStatus(item._id, "Active")}
                className="px-2 py-1 bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold rounded"
              >
                Mở lại
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const row = [];

  data &&
    data.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: (item.discountPrice ? Number(item.discountPrice).toLocaleString("vi-VN") : 0) + " ₫",
        Stock: item.stock,
        sold: item?.sold_out,
        status: item?.status || "Active",
        rawItem: item,
      });
    });

  return (
    <>
      <div className="w-full mx-8 pt-1 mt-10 bg-white">
        <DataGrid
          rows={row}
          columns={columns}
          pageSize={10}
          disableSelectionOnClick
          autoHeight
        />
      </div>
    </>
  );
};

export default AllProducts;
