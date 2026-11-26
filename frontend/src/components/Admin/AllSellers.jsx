import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@material-ui/data-grid";
import { AiOutlineDelete, AiOutlineEye } from "../../Assests/phosphorIcons";
import { Button } from "@material-ui/core";
import styles from "../../styles/styles";
import { RxCross1 } from "../../Assests/phosphorIcons";
import axios from "axios";
import { getErrorMessage, server } from "../../server";
import { toast } from "react-toastify";
import { getAllSellers } from "../../redux/actions/sellers";
import { Link } from "react-router-dom";

const AllSellers = () => {
  const dispatch = useDispatch();
  const { sellers } = useSelector((state) => state.seller);
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("");
  const [reviewSeller, setReviewSeller] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    dispatch(getAllSellers());
  }, [dispatch]);

  const handleDelete = async (id) => {
    await axios
      .delete(`${server}/shop/delete-seller/${id}`, { withCredentials: true })
      .then((res) => {
        toast.success(res.data.message);
      });

    dispatch(getAllSellers());
  };

  const handleApprove = async () => {
    if (!reviewSeller) return;

    setApproving(true);
    try {
      const { data } = await axios.put(
        `${server}/shop/approve-seller/${reviewSeller.id}`,
        {},
        { withCredentials: true }
      );
      toast.success(data.message);
      setReviewOpen(false);
      setReviewSeller(null);
      dispatch(getAllSellers());
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setApproving(false);
    }
  };

  const columns = [
    { field: "id", headerName: "Mã người bán", minWidth: 150, flex: 0.7 },

    {
      field: "name",
      headerName: "Tên",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "email",
      headerName: "Email",
      type: "text",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "address",
      headerName: "Địa chỉ cửa hàng",
      type: "text",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "taxCode",
      headerName: "Mã số thuế",
      type: "text",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "approvalStatusLabel",
      headerName: "Trạng thái hồ sơ",
      type: "text",
      minWidth: 150,
      flex: 0.8,
    },
    {
      field: "joinedAt",
      headerName: "Ngày tham gia",
      type: "text",
      minWidth: 130,
      flex: 0.8,
    },
    {
      field: "  ",
      flex: 1,
      minWidth: 150,
      headerName: "Xem cửa hàng",
      type: "number",
      sortable: false,
      renderCell: (params) => {
        return (
          <>
            <Link to={`/shop/preview/${params.id}`}>
              <Button>
                <AiOutlineEye size={20} />
              </Button>
            </Link>
          </>
        );
      },
    },
    {
      field: "review",
      flex: 1,
      minWidth: 140,
      headerName: "Xét duyệt hồ sơ",
      sortable: false,
      renderCell: (params) => (
        <Button
          color="primary"
          onClick={() => {
            setReviewSeller(params.row);
            setReviewOpen(true);
          }}
        >
          Xem / duyệt
        </Button>
      ),
    },
    {
      field: " ",
      flex: 1,
      minWidth: 150,
      headerName: "Xóa người bán",
      type: "number",
      sortable: false,
      renderCell: (params) => {
        return (
          <>
            <Button onClick={() => setUserId(params.id) || setOpen(true)}>
              <AiOutlineDelete size={20} />
            </Button>
          </>
        );
      },
    },
  ];

  const row = [];
  sellers &&
    sellers.forEach((item) => {
      row.push({
        id: item._id,
        name: item?.name,
        email: item?.email,
        joinedAt: item.createdAt.slice(0, 10),
        address: item.address,
        phoneNumber: item.phoneNumber,
        taxCode: item.taxCode || "Chưa cung cấp",
        avatar: item.avatar,
        shopImage: item.shopImage,
        approvalStatus: item.approvalStatus || "Approved",
        approvalStatusLabel:
          item.approvalStatus === "Pending"
            ? "Chờ duyệt"
            : item.approvalStatus === "ApprovalEmailPending"
            ? "Chờ gửi email"
            : "Đã duyệt",
      });
    });

  return (
    <div className="w-full flex justify-center pt-5">
      <div className="w-[97%]">
        <h3 className="text-[22px] font-Poppins pb-2">Người bán</h3>
        <div className="w-full min-h-[45vh] bg-white rounded">
          <DataGrid
            rows={row}
            columns={columns}
            pageSize={10}
            disableSelectionOnClick
            autoHeight
          />
        </div>
        {open && (
          <div className="w-full fixed top-0 left-0 z-[999] bg-[#00000039] flex items-center justify-center h-screen">
            <div className="w-[95%] 800px:w-[40%] min-h-[20vh] bg-white rounded shadow p-5">
              <div className="w-full flex justify-end cursor-pointer">
                <RxCross1 size={25} onClick={() => setOpen(false)} />
              </div>
              <h3 className="text-[25px] text-center py-5 font-Poppins text-[#000000cb]">
                Bạn có chắc muốn xóa người bán này không?
              </h3>
              <div className="w-full flex items-center justify-center">
                <div
                  className={`${styles.button} text-white text-[18px] !h-[42px] mr-4`}
                  onClick={() => setOpen(false)}
                >
                  Hủy
                </div>
                <div
                  className={`${styles.button} text-white text-[18px] !h-[42px] ml-4`}
                  onClick={() => setOpen(false) || handleDelete(userId)}
                >
                  Xác nhận
                </div>
              </div>
            </div>
          </div>
        )}
        {reviewOpen && reviewSeller && (
          <div className="w-full fixed inset-0 z-[1000] bg-[#00000070] flex items-center justify-center p-4">
            <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4 border-b pb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    Xét duyệt hồ sơ cửa hàng
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Trạng thái: {reviewSeller.approvalStatusLabel}
                  </p>
                </div>
                <button
                  type="button"
                  className="text-gray-500 hover:text-gray-800"
                  onClick={() => setReviewOpen(false)}
                  aria-label="Đóng"
                >
                  <RxCross1 size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-5">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">
                    Logo cửa hàng
                  </h4>
                  <img
                    src={reviewSeller.avatar}
                    alt={`Logo ${reviewSeller.name}`}
                    className="w-28 h-28 rounded-full object-cover border"
                  />
                </div>
                <div className="space-y-2 text-sm text-gray-700">
                  <p><strong>Tên shop:</strong> {reviewSeller.name}</p>
                  <p><strong>Email:</strong> {reviewSeller.email}</p>
                  <p><strong>Số điện thoại:</strong> {reviewSeller.phoneNumber}</p>
                  <p><strong>Địa chỉ:</strong> {reviewSeller.address}</p>
                  <p><strong>Mã số thuế:</strong> {reviewSeller.taxCode}</p>
                </div>
              </div>

              <div className="border-t pt-5">
                <h4 className="font-semibold text-gray-700 mb-2">
                  Ảnh cửa hàng / minh chứng
                </h4>
                {reviewSeller.shopImage ? (
                  <a
                    href={reviewSeller.shopImage}
                    target="_blank"
                    rel="noreferrer"
                    title="Mở ảnh kích thước đầy đủ"
                  >
                    <img
                      src={reviewSeller.shopImage}
                      alt={`Ảnh xác minh ${reviewSeller.name}`}
                      className="max-h-72 max-w-full rounded-lg border object-contain"
                    />
                  </a>
                ) : (
                  <p className="text-sm text-red-600">
                    Hồ sơ cũ chưa có ảnh xác minh cửa hàng.
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 border-t pt-4">
                <Button onClick={() => setReviewOpen(false)}>Đóng</Button>
                {reviewSeller.approvalStatus !== "Approved" && (
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={approving}
                    onClick={handleApprove}
                  >
                    {approving ? "Đang gửi email..." : "✓ Duyệt và gửi email"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllSellers;
