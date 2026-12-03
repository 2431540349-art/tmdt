import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, getErrorMessage, server } from "../server";
import { getAllOrdersOfUser } from "../redux/actions/order";
import { getAllProducts } from "../redux/actions/product";
import { getAllEvents } from "../redux/actions/event";
import { useDispatch, useSelector } from "react-redux";
import {
  getOrderItemOriginalPrice,
  getOrderItemPrice,
} from "../utils/orderPrice";
import {
  AiFillStar,
  AiOutlineStar,
  AiOutlineArrowLeft,
  AiOutlineShop,
  AiOutlineMessage,
  AiOutlineEnvironment,
} from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import { FiPackage, FiCheckCircle } from "react-icons/fi";

const UserOrderDetails = () => {
  const { orders } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [rating, setRating] = useState(5);

  const { id } = useParams();

  useEffect(() => {
    if (user?._id) {
      dispatch(getAllOrdersOfUser(user._id));
    }
  }, [dispatch, user?._id]);

  const data = orders && orders.find((item) => item._id === id);

  const reviewHandler = async (type) => {
    try {
      const endpoint =
        type === "product"
          ? "/product/create-new-review"
          : "/event/create-new-review-event";

      const res = await axios.put(
        `${server}${endpoint}`,
        {
          user,
          rating,
          comment,
          productId: selectedItem?._id,
          orderId: id,
        },
        { withCredentials: true }
      );

      toast.success(res.data.message || "Đánh giá sản phẩm thành công!");
      dispatch(getAllOrdersOfUser(user._id));
      dispatch(getAllProducts());
      dispatch(getAllEvents());
      setComment("");
      setRating(5);
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(getErrorMessage(error, "Gửi đánh giá thất bại."));
    }
  };

  const combinedHandler = async () => {
    if (rating >= 1) {
      await reviewHandler(selectedItem?.type === "event" ? "event" : "product");
    }
  };

  // Refund
  const refundHandler = async () => {
    await axios
      .put(`${server}/order/order-refund/${id}`, {
        status: "Processing refund",
      })
      .then((res) => {
        toast.success(res.data.message || "Đã gửi yêu cầu hoàn tiền!");
        dispatch(getAllOrdersOfUser(user._id));
      })
      .catch((error) => {
        toast.error(getErrorMessage(error));
      });
  };

  // Helper status stepper steps
  const getStepStatus = (orderStatus) => {
    const statusMap = {
      Processing: 1,
      "Transferred to delivery partner": 2,
      Shipping: 3,
      Delivered: 4,
      "Processing refund": 4,
      RefundSuccess: 4,
    };
    return statusMap[orderStatus] || 1;
  };

  const currentStep = getStepStatus(data?.status);

  const getStatusBadge = (status) => {
    switch (status) {
      case "Delivered":
        return { text: "HOÀN THÀNH", color: "bg-green-100 text-green-700 border-green-300" };
      case "Processing":
        return { text: "CHỜ XỬ LÝ", color: "bg-amber-100 text-amber-700 border-amber-300" };
      case "Shipping":
      case "Transferred to delivery partner":
        return { text: "ĐANG GIAO HÀNG", color: "bg-blue-100 text-blue-700 border-blue-300" };
      case "Processing refund":
        return { text: "ĐANG XỬ LÝ HOÀN TIỀN", color: "bg-purple-100 text-purple-700 border-purple-300" };
      case "RefundSuccess":
        return { text: "ĐÃ HOÀN TIỀN", color: "bg-gray-100 text-gray-700 border-gray-300" };
      default:
        return { text: status || "ĐANG XỬ LÝ", color: "bg-orange-100 text-orange-700 border-orange-300" };
    }
  };

  const badge = getStatusBadge(data?.status);

  return (
    <div className="bg-[#f5f5f5] min-h-screen py-6 font-sans text-gray-800">
      <div className="max-w-[1100px] mx-auto px-4">
        {/* Navigation / Header bar */}
        <div className="flex items-center justify-between bg-white px-6 py-4 rounded-t-lg border-b border-gray-200 shadow-xs mb-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-sm font-medium text-gray-600 hover:text-[#ee4d2d] transition-colors"
          >
            <AiOutlineArrowLeft className="mr-2 text-base" />
            <span>TRỞ LẠI</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500 uppercase tracking-wider">
              MÃ ĐƠN HÀNG: <strong className="text-gray-800 font-semibold">#{data?._id?.toUpperCase()}</strong>
            </span>
            <span className="text-gray-300">|</span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${badge.color}`}>
              {badge.text}
            </span>
          </div>
        </div>

        {/* Stepper Progress Timeline */}
        <div className="bg-white p-6 rounded-lg shadow-xs mb-4">
          <div className="relative flex items-center justify-between max-w-4xl mx-auto px-4">
            {/* Connecting line */}
            <div className="absolute top-5 left-8 right-8 h-1 bg-gray-200 -z-0">
              <div
                className="h-full bg-[#ee4d2d] transition-all duration-500"
                style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
              ></div>
            </div>

            {/* Steps */}
            {[
              { step: 1, title: "Đơn Hàng Đã Đặt", desc: data?.createdAt?.slice(0, 10) },
              { step: 2, title: "Đã Xác Nhận", desc: "Người bán đã chuẩn bị" },
              { step: 3, title: "Đang Giao Hàng", desc: "Đang vận chuyển" },
              { step: 4, title: "Đã Giao Hàng", desc: data?.deliveredAt ? data?.deliveredAt?.slice(0, 10) : "Thành công" },
            ].map((st) => {
              const isPassed = currentStep >= st.step;
              return (
                <div key={st.step} className="relative z-10 flex flex-col items-center text-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                      isPassed
                        ? "bg-[#ee4d2d] text-white ring-4 ring-orange-100"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {isPassed ? <FiCheckCircle className="text-lg" /> : st.step}
                  </div>
                  <span className={`text-xs font-semibold mt-2 ${isPassed ? "text-[#ee4d2d]" : "text-gray-500"}`}>
                    {st.title}
                  </span>
                  <span className="text-[11px] text-gray-400 mt-0.5">{st.desc}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Header Message */}
        {data?.status === "Delivered" && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex items-center justify-between mb-4">
            <div className="flex items-center text-emerald-800 text-sm font-medium">
              <FiCheckCircle className="text-xl text-emerald-600 mr-2.5" />
              <span>Đơn hàng đã được giao thành công. Cảm ơn bạn đã mua sắm tại Shopee!</span>
            </div>
            {data?.status === "Delivered" && (
              <button
                onClick={refundHandler}
                className="text-xs px-3.5 py-1.5 bg-white border border-emerald-300 text-emerald-700 font-semibold rounded hover:bg-emerald-100 transition-colors"
              >
                Yêu cầu Hoàn tiền / Trả hàng
              </button>
            )}
          </div>
        )}

        {/* Shipping Address Card */}
        <div className="bg-white rounded-lg shadow-xs p-6 mb-4">
          <div className="flex items-center text-[#ee4d2d] font-bold text-sm tracking-wide uppercase mb-4 border-b border-gray-100 pb-3">
            <AiOutlineEnvironment className="text-lg mr-2" />
            <span>Địa Chỉ Nhận Hàng</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 border-r border-gray-100 pr-6">
              <div className="font-semibold text-gray-900 text-base mb-1">
                {data?.user?.name || "Người nhận"}
              </div>
              <div className="text-sm text-gray-600 mb-2 font-mono">
                (+84) {data?.user?.phoneNumber || data?.shippingAddress?.phone || "Chưa có SĐT"}
              </div>
              <div className="text-sm text-gray-700 leading-relaxed">
                {data?.shippingAddress?.address || [data?.shippingAddress?.address1, data?.shippingAddress?.address2, data?.shippingAddress?.city, data?.shippingAddress?.country].filter(Boolean).join(", ")}
                <br />
                {data?.shippingAddress?.city}, {data?.shippingAddress?.country}
              </div>
            </div>

            {/* Shipping status info */}
            <div className="flex flex-col justify-center text-sm text-gray-600 space-y-2">
              <div className="flex items-center text-gray-700">
                <FiPackage className="text-orange-500 mr-2 text-base" />
                <span>Đơn vị vận chuyển: <strong className="text-gray-900">SPX Express</strong></span>
              </div>
              <div className="text-xs text-gray-500 pl-6">
                Thời gian đặt: {data?.createdAt?.slice(0, 10)} {data?.createdAt?.slice(11, 16)}
              </div>
            </div>
          </div>
        </div>

        {/* Order Products List Card */}
        <div className="bg-white rounded-lg shadow-xs overflow-hidden mb-4">
          {/* Shop Header Bar */}
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AiOutlineShop className="text-lg text-[#ee4d2d]" />
              <span className="font-bold text-sm text-gray-800">
                {data?.cart?.[0]?.shop?.name || "Gian hàng chính hãng"}
              </span>
              <button
                onClick={() => navigate(`/inbox`)}
                className="ml-3 flex items-center gap-1 px-2.5 py-1 text-xs border border-gray-300 text-gray-700 bg-white rounded hover:border-[#ee4d2d] hover:text-[#ee4d2d] transition-colors"
              >
                <AiOutlineMessage className="text-xs" />
                <span>Chat ngay</span>
              </button>
            </div>
            <span className="text-xs text-[#ee4d2d] font-semibold bg-orange-50 px-2.5 py-1 rounded">
              Shopee Mall
            </span>
          </div>

          {/* Product Items */}
          <div className="divide-y divide-gray-100">
            {data &&
              data?.cart?.map((item, index) => {
                const imgUrl = item.images?.[0]?.startsWith("http")
                  ? item.images[0]
                  : `${backend_url}/${item.images?.[0]}`;

                return (
                  <div key={index} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-start gap-4 flex-1">
                      <img
                        src={imgUrl}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded border border-gray-200 flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <Link to={`/product/${item._id}`} className="font-medium text-sm text-gray-900 hover:text-[#ee4d2d] line-clamp-2 transition-colors">
                          {item.name}
                        </Link>
                        <div className="text-xs text-gray-500">
                          {Object.keys(item.selectedAttributes || {}).length > 0
                            ? Object.entries(item.selectedAttributes)
                                .map(([name, value]) => `${name}: ${value}`)
                                .join(" • ")
                            : `Phân loại hàng: ${item.category || "Tiêu chuẩn"}`}
                        </div>
                        <div className="text-xs text-gray-600 font-semibold">
                          x{item.qty}
                        </div>
                      </div>
                    </div>

                    {/* Price & Item Actions */}
                    <div className="flex flex-col items-end justify-between self-stretch md:self-auto">
                      <div className="text-right">
                        {getOrderItemOriginalPrice(item) > getOrderItemPrice(item) && (
                          <span className="text-xs text-gray-400 line-through mr-2">
                            {getOrderItemOriginalPrice(item).toLocaleString("vi-VN")} ₫
                          </span>
                        )}
                        <span className="text-base font-semibold text-[#ee4d2d]">
                          {getOrderItemPrice(item).toLocaleString("vi-VN")} ₫
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        {!item.isReviewed && data?.status === "Delivered" && (
                          <button
                            onClick={() => {
                              setSelectedItem(item);
                              setOpen(true);
                            }}
                            className="px-3 py-1.5 bg-[#ee4d2d] text-white text-xs font-semibold rounded shadow-xs hover:bg-[#d73211] transition-colors"
                          >
                            Đánh giá
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/product/${item._id}`)}
                          className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded hover:border-[#ee4d2d] hover:text-[#ee4d2d] transition-colors"
                        >
                          Mua lại
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Financial & Payment Summary Card */}
        <div className="bg-white rounded-lg shadow-xs p-6 border-t-2 border-[#ee4d2d]">
          <div className="space-y-3 max-w-md ml-auto text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Tổng tiền hàng:</span>
              <span className="font-medium text-gray-800">
                {Number(data?.totalPrice || 0).toLocaleString("vi-VN")} ₫
              </span>
            </div>

            <div className="flex justify-between">
              <span>Phí vận chuyển:</span>
              <span className="text-emerald-600 font-semibold">Miễn phí</span>
            </div>

            <div className="flex justify-between">
              <span>Giảm giá Voucher Shopee:</span>
              <span className="text-gray-800">-0 ₫</span>
            </div>

            <div className="flex justify-between">
              <span>Phương thức thanh toán:</span>
              <span className="font-medium text-gray-900">
                {data?.paymentInfo?.type === "COD" || !data?.paymentInfo?.type
                  ? "Thanh toán khi nhận hàng (COD)"
                  : data?.paymentInfo?.type}
              </span>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-gray-200">
              <span className="text-base font-bold text-gray-900">Thành tiền:</span>
              <span className="text-2xl font-bold text-[#ee4d2d]">
                {Number(data?.totalPrice || 0).toLocaleString("vi-VN")} ₫
              </span>
            </div>
            <div className="text-right text-xs text-gray-400">
              (Đã bao gồm VAT nếu có)
            </div>
          </div>
        </div>
      </div>

      {/* Shopee Review Popup Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden animate-fade-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-bold text-gray-800 text-lg">Đánh Giá Sản Phẩm</h3>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <RxCross1 className="text-xl" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Product preview */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <img
                  src={
                    selectedItem?.images?.[0]?.startsWith("http")
                      ? selectedItem.images[0]
                      : `${backend_url}/${selectedItem?.images?.[0]}`
                  }
                  alt={selectedItem?.name}
                  className="w-14 h-14 object-cover rounded border border-gray-200"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-gray-900 truncate">
                    {selectedItem?.name}
                  </h4>
                  <div className="text-xs text-[#ee4d2d] font-semibold mt-0.5">
                    {getOrderItemPrice(selectedItem).toLocaleString("vi-VN")} ₫
                  </div>
                </div>
              </div>

              {/* Star Rating Select */}
              <div className="text-center space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Chất lượng sản phẩm
                </label>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRating(i)}
                      className="p-1 focus:outline-none transform hover:scale-110 transition-transform"
                    >
                      {rating >= i ? (
                        <AiFillStar className="text-3xl text-amber-400" />
                      ) : (
                        <AiOutlineStar className="text-3xl text-gray-300" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="text-xs font-semibold text-amber-600">
                  {rating === 5 && "Tuyệt vời ⭐⭐⭐⭐⭐"}
                  {rating === 4 && "Hài lòng ⭐⭐⭐⭐"}
                  {rating === 3 && "Bình thường ⭐⭐⭐"}
                  {rating === 2 && "Không hài lòng ⭐⭐"}
                  {rating === 1 && "Tệ ⭐"}
                </div>
              </div>

              {/* Comment Textarea */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Nhận xét chi tiết
                </label>
                <textarea
                  rows="4"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Hãy chia sẻ trải nghiệm về chất lượng sản phẩm, đóng gói và thời gian giao hàng nhé..."
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] outline-none"
                ></textarea>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={combinedHandler}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#ee4d2d] rounded-md shadow-xs hover:bg-[#d73211] transition-colors"
              >
                Hoàn Thành
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserOrderDetails;
