import React, { useEffect } from "react";
import { AiOutlineMoneyCollect } from "../../Assests/phosphorIcons";
import { MdBorderClear } from "../../Assests/phosphorIcons";
import { FiShoppingBag } from "../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import { DataGrid } from "@material-ui/data-grid";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin } from "../../redux/actions/order";
import Loader from "../Layout/Loader";
import { getAllSellers } from "../../redux/actions/sellers";

const AdminDashboardMain = () => {
  const dispatch = useDispatch();

  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order
  );
  const { sellers } = useSelector((state) => state.seller);

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
    dispatch(getAllSellers());
  }, [dispatch]);

  const adminEarning =
    adminOrders &&
    adminOrders.reduce((acc, item) => acc + item.totalPrice * 0.1, 0);

  const adminBalance = adminEarning?.toFixed(2);

  const columns = [
    { field: "id", headerName: "Mã đơn hàng", minWidth: 150, flex: 0.7 },
    {
      field: "status",
      headerName: "Trạng thái",
      minWidth: 130,
      flex: 0.7,
      cellClassName: (params) => {
        return params.getValue(params.id, "status") === "Delivered"
          ? "greenColor"
          : "redColor";
      },
    },
    {
      field: "itemsQty",
      headerName: "Số lượng",
      type: "number",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "total",
      headerName: "Tổng tiền",
      type: "number",
      minWidth: 130,
      flex: 0.8,
    },
    {
      field: "createdAt",
      headerName: "Ngày đặt",
      type: "number",
      minWidth: 130,
      flex: 0.8,
    },
  ];

  const row = [];
  adminOrders &&
    adminOrders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item?.cart?.reduce((acc, item) => acc + item.qty, 0),
        total: item?.totalPrice + " $",
        status: item?.status,
        createdAt: item?.createdAt ? item.createdAt.slice(0, 10) : "",
      });
    });

  return (
    <>
      {adminOrderLoading ? (
        <Loader />
      ) : (
        <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-70px)]">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-800">
                Tổng Quan Bảng Điều Khiển
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Theo dõi hiệu suất và số liệu hoạt động sàn thương mại Shopee
              </p>
            </div>
            <span className="bg-[#ee4d2d]/10 text-[#ee4d2d] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#ee4d2d]/20">
              Shopee Admin Center
            </span>
          </div>

          <div className="w-full grid grid-cols-1 800px:grid-cols-3 gap-5">
            {/* Card 1 */}
            <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-lg bg-[#fff2ee] flex items-center justify-center text-[#ee4d2d]">
                  <AiOutlineMoneyCollect size={26} />
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                  +10% Hoa hồng
                </span>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-500">
                  Tổng Doanh Thu Sàn
                </h4>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  $ {adminBalance || "0.00"}
                </h3>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <MdBorderClear size={26} />
                </div>
                <Link
                  to="/admin-sellers"
                  className="text-xs font-semibold text-[#ee4d2d] hover:underline"
                >
                  Quản lý -&gt;
                </Link>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-500">
                  Tổng Số Người Bán
                </h4>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {sellers ? sellers.length : 0}
                </h3>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                  <FiShoppingBag size={26} />
                </div>
                <Link
                  to="/admin-orders"
                  className="text-xs font-semibold text-[#ee4d2d] hover:underline"
                >
                  Chi tiết -&gt;
                </Link>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-500">
                  Tổng Số Đơn Hàng
                </h4>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {adminOrders ? adminOrders.length : 0}
                </h3>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-lg font-bold text-gray-800">
                Đơn Hàng Gần Đây
              </h3>
              <Link
                to="/admin-orders"
                className="text-sm font-medium text-[#ee4d2d] hover:underline"
              >
                Xem tất cả đơn hàng
              </Link>
            </div>
            <div className="w-full min-h-[40vh]">
              <DataGrid
                rows={row}
                columns={columns}
                pageSize={5}
                disableSelectionOnClick
                autoHeight
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboardMain;

