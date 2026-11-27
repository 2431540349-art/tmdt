import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { RxCross1, AiOutlineDelete } from "../../Assests/phosphorIcons";
import axios from "axios";
import { getErrorMessage, server } from "../../server";
import { toast } from "react-toastify";
import { loadSeller } from "../../redux/actions/user";

const WithdrawMoney = () => {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const { seller } = useSelector((state) => state.seller);
  const [paymentMethod, setPaymentMethod] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdraws, setWithdraws] = useState([]);
  const [bankInfo, setBankInfo] = useState({
    bankName: "",
    bankCountry: "Việt Nam",
    bankSwiftCode: "",
    bankAccountNumber: "",
    bankHolderName: "",
    bankAddress: "",
  });

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllOrdersOfShop(seller._id));
      axios
        .get(`${server}/withdraw/get-seller-withdraws`, {
          withCredentials: true,
        })
        .then((response) => setWithdraws(response.data.withdraws))
        .catch((error) =>
          toast.error(getErrorMessage(error) || "Không thể tải lịch sử rút tiền.")
        );
    }
  }, [dispatch, seller]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bankInfo.bankName || !bankInfo.bankAccountNumber || !bankInfo.bankHolderName) {
      toast.error("Vui lòng điền đầy đủ thông tin ngân hàng!");
      return;
    }

    const withdrawMethod = {
      bankName: bankInfo.bankName,
      bankCountry: bankInfo.bankCountry || "Việt Nam",
      bankSwiftCode: bankInfo.bankSwiftCode || "N/A",
      bankAccountNumber: bankInfo.bankAccountNumber,
      bankHolderName: bankInfo.bankHolderName,
      bankAddress: bankInfo.bankAddress || "Việt Nam",
    };

    try {
      await axios.put(
        `${server}/shop/update-payment-methods`,
        { withdrawMethod },
        { withCredentials: true }
      );
      toast.success("Thêm tài khoản ngân hàng thành công!");
      dispatch(loadSeller());
      setPaymentMethod(false);
      setBankInfo({
        bankName: "",
        bankCountry: "Việt Nam",
        bankSwiftCode: "",
        bankAccountNumber: "",
        bankHolderName: "",
        bankAddress: "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error) || "Không thể thêm tài khoản ngân hàng!");
    }
  };

  const deleteHandler = async () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa tài khoản ngân hàng này?")) {
      try {
        await axios.delete(`${server}/shop/delete-withdraw-method`, {
          withCredentials: true,
        });
        toast.success("Đã xóa tài khoản ngân hàng!");
        dispatch(loadSeller());
      } catch (error) {
        toast.error("Xóa thất bại!");
      }
    }
  };

  const availableBalance = seller?.availableBalance || 0;

  const withdrawHandler = async (e) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (!amount || amount < 50000) {
      toast.error("Số tiền rút tối thiểu là 50.000 ₫!");
      return;
    }
    if (amount > availableBalance) {
      toast.error("Số tiền vượt quá số dư khả dụng!");
      return;
    }

    try {
      const { data } = await axios.post(
        `${server}/withdraw/create-withdraw-request`,
        { amount },
        { withCredentials: true }
      );
      setWithdraws((items) => [data.withdraw, ...items]);
      toast.success("Yêu cầu rút tiền đã gửi thành công!");
      setWithdrawAmount("");
      setOpen(false);
      dispatch(loadSeller());
    } catch (error) {
      toast.error(getErrorMessage(error) || "Gửi yêu cầu thất bại!");
    }
  };

  const formatVND = (num) => Number(num || 0).toLocaleString("vi-VN") + " ₫";

  return (
    <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-60px)] font-sans">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">Ví Shopee & Rút Tiền</h3>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý số dư và rút doanh thu về tài khoản ngân hàng của shop
          </p>
        </div>
        <button
          onClick={() => {
            if (availableBalance < 50000) {
              toast.error("Số dư khả dụng cần tối thiểu 50.000 ₫ để rút tiền!");
            } else {
              setOpen(true);
            }
          }}
          className="bg-[#ee4d2d] hover:bg-[#d73211] text-white font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer w-fit shadow-xs text-sm"
        >
          Rút Tiền Ngay
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Card: Balance Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Clean Balance Display Banner */}
          <div className="bg-[#ee4d2d] rounded-2xl p-6 text-white shadow-sm">
            <span className="text-xs uppercase tracking-wider font-semibold bg-white/20 px-3 py-1 rounded-full text-white inline-block mb-3">
              Doanh thu khả dụng
            </span>
            <div className="text-4xl font-extrabold tracking-tight mb-2">
              {formatVND(availableBalance)}
            </div>
            <p className="text-white/90 text-sm">
              Tiền sẽ tự động cập nhật vào ví khi đơn hàng hoàn tất
            </p>
          </div>

          {/* Connected Bank Account Card */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h4 className="font-bold text-gray-800 text-base">Tài Khoản Ngân Hàng Nhận Tiền</h4>
              {!seller?.withdrawMethod && (
                <button
                  onClick={() => {
                    setPaymentMethod(true);
                    setOpen(true);
                  }}
                  className="text-xs font-semibold text-[#ee4d2d] hover:underline cursor-pointer"
                >
                  + Thêm tài khoản
                </button>
              )}
            </div>

            {seller?.withdrawMethod ? (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h5 className="font-bold text-gray-800 text-sm">{seller.withdrawMethod.bankName}</h5>
                  <p className="text-xs text-gray-600">
                    Chủ TK: <span className="font-semibold text-gray-800">{seller.withdrawMethod.bankHolderName}</span>
                  </p>
                  <p className="text-xs text-gray-500 font-mono">
                    Số TK: {"*".repeat(Math.max(0, String(seller.withdrawMethod.bankAccountNumber || "").length - 4)) +
                      String(seller.withdrawMethod.bankAccountNumber || "").slice(-4)}
                  </p>
                </div>
                <button
                  onClick={deleteHandler}
                  title="Xóa tài khoản này"
                  className="text-gray-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors self-end sm:self-center cursor-pointer"
                >
                  <AiOutlineDelete size={20} />
                </button>
              </div>
            ) : (
              <div className="text-center py-6 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
                <p className="text-sm font-medium text-gray-600">Chưa liên kết tài khoản ngân hàng</p>
                <p className="text-xs text-gray-400 mt-1 mb-3">Vui lòng liên kết tài khoản để rút tiền</p>
                <button
                  onClick={() => {
                    setPaymentMethod(true);
                    setOpen(true);
                  }}
                  className="bg-[#ee4d2d] text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-[#d73211] transition-colors cursor-pointer"
                >
                  Liên kết ngay
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Side Guidance Card */}
        <div>
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-5 space-y-3">
            <h4 className="font-bold text-gray-800 text-sm border-b border-gray-100 pb-2">
              Quy định rút tiền
            </h4>
            <ul className="space-y-2 text-xs text-gray-600 leading-relaxed">
              <li>• Miễn phí rút tiền 1 lần/ngày.</li>
              <li>• Số tiền tối thiểu mỗi lần rút: <strong>50.000 ₫</strong>.</li>
              <li>• Tiền được xử lý về tài khoản ngân hàng trong 24h làm việc.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-xl shadow-xs border border-gray-100 p-5">
        <h4 className="font-bold text-gray-800 text-base mb-4">
          Lịch sử rút tiền
        </h4>
        {withdraws.length === 0 ? (
          <p className="text-sm text-gray-500">Chưa có yêu cầu rút tiền nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 border-b">
                <tr>
                  <th className="py-2 pr-4">Ngày yêu cầu</th>
                  <th className="py-2 pr-4">Số tiền</th>
                  <th className="py-2">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {withdraws.map((withdraw) => (
                  <tr key={withdraw._id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      {new Date(withdraw.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="py-3 pr-4">{formatVND(withdraw.amount)}</td>
                    <td className="py-3">{withdraw.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Withdraw Modal */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-lg font-bold text-gray-800">
                {paymentMethod ? "Thêm Ngân Hàng Nhận Tiền" : "Yêu Cầu Rút Tiền"}
              </h3>
              <button
                onClick={() => {
                  setOpen(false);
                  setPaymentMethod(false);
                }}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <RxCross1 size={20} />
              </button>
            </div>

            {paymentMethod ? (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tên ngân hàng <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Vietcombank, Techcombank, MB Bank..."
                    value={bankInfo.bankName}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Số tài khoản <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nhập chính xác số tài khoản"
                    value={bankInfo.bankAccountNumber}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankAccountNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tên chủ tài khoản <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: NGUYEN VAN A"
                    value={bankInfo.bankHolderName}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankHolderName: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod(false)}
                    className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded-lg transition-colors cursor-pointer"
                  >
                    Lưu Tài Khoản
                  </button>
                </div>
              </form>
            ) : (
              <div>
                {!seller?.withdrawMethod ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-600 mb-4">Bạn chưa thêm tài khoản ngân hàng để nhận tiền.</p>
                    <button
                      onClick={() => setPaymentMethod(true)}
                      className="bg-[#ee4d2d] text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-[#d73211] transition-colors cursor-pointer"
                    >
                      + Thêm Tài Khoản Ngân Hàng
                    </button>
                  </div>
                ) : (
                  <form onSubmit={withdrawHandler} className="space-y-4">
                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-xs text-gray-700">
                      <p>
                        Ngân hàng nhận: <strong>{seller.withdrawMethod.bankName}</strong> ({seller.withdrawMethod.bankHolderName})
                      </p>
                      <p className="text-gray-500 font-mono mt-0.5">
                        Số TK: {"*".repeat(Math.max(0, String(seller.withdrawMethod.bankAccountNumber || "").length - 4)) +
                          String(seller.withdrawMethod.bankAccountNumber || "").slice(-4)}
                      </p>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-semibold text-gray-700">Số tiền muốn rút (₫)</label>
                        <button
                          type="button"
                          onClick={() => setWithdrawAmount(availableBalance)}
                          className="text-[11px] text-[#ee4d2d] font-semibold hover:underline cursor-pointer"
                        >
                          Rút toàn bộ ({formatVND(availableBalance)})
                        </button>
                      </div>
                      <input
                        type="number"
                        required
                        min="50000"
                        placeholder="Nhập số tiền (tối thiểu 50.000 ₫)"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                      >
                        Đóng
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 text-xs font-semibold text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded-lg transition-colors cursor-pointer"
                      >
                        Xác Nhận Rút
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WithdrawMoney;
