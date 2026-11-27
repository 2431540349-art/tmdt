import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CardNumberElement,
    CardCvcElement,
    CardExpiryElement,
    useStripe,
    useElements,
} from "@stripe/react-stripe-js";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { useSelector } from "react-redux";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { RxCross1 } from "../../Assests/phosphorIcons";
import { FiCreditCard, FiTruck, FiCheckCircle } from "../../Assests/phosphorIcons";
import { FaPaypal } from "react-icons/fa";
import { safeGetItem } from "../../utils/storageHelper";

const Payment = () => {
    const [orderData, setOrderData] = useState([]);
    const [open, setOpen] = useState(false);
    const { user } = useSelector((state) => state.user);
    const navigate = useNavigate();
    const stripe = useStripe();
    const elements = useElements();

    useEffect(() => {
        const savedOrder = safeGetItem("latestOrder");
        const orderData = savedOrder ? JSON.parse(savedOrder) : null;
        setOrderData(orderData);
    }, []);

    // PayPal handlers
    const createOrder = (data, actions) => {
        return actions.order
            .create({
                purchase_units: [
                    {
                        description: "Đơn hàng Shopee",
                        amount: {
                            currency_code: "USD",
                            value: (orderData?.totalPrice ? (orderData.totalPrice / 24000).toFixed(2) : "10.00"),
                        },
                    },
                ],
                application_context: {
                    shipping_preference: "NO_SHIPPING",
                },
            })
            .then((orderID) => {
                return orderID;
            });
    };

    const order = {
        cart: orderData?.cart,
        shippingAddress: orderData?.shippingAddress,
        user: user && user,
        totalPrice: orderData?.totalPrice,
        shippingPrice: orderData?.shippingPrice ?? orderData?.shipping ?? 0,
        couponDiscount: orderData?.couponDiscount ?? 0,
        coinDiscount: orderData?.coinDiscount ?? 0,
        couponCode: orderData?.couponCode || "",
    };

    const onApprove = async (data, actions) => {
        return actions.order.capture().then(function (details) {
            const { payer } = details;
            let paymentInfo = payer;
            if (paymentInfo !== undefined) {
                paypalPaymentHandler(paymentInfo);
            }
        });
    };

    const paypalPaymentHandler = async (paymentInfo) => {
        const config = {
            headers: {
                "Content-Type": "application/json",
            },
            withCredentials: true,
        };
        order.paymentInfo = {
            id: paymentInfo.payer_id,
            status: "succeeded",
            type: "Paypal",
        };

        await axios
            .post(`${server}/order/create-order`, order, config)
            .then((res) => {
                setOpen(false);
                navigate("/order/success");
                toast.success("Đặt hàng thành công!");
                localStorage.removeItem("selectedCartItems");
                localStorage.setItem("latestOrder", JSON.stringify([]));
                window.location.reload();
            });
    };

    // Stripe Handler
    const paymentData = {
        amount: Math.round(orderData?.totalPrice * 100),
    };

    const paymentHandler = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    "Content-Type": "application/json",
                },
                withCredentials: true,
            };

            const { data } = await axios.post(
                `${server}/payment/process`,
                paymentData,
                config
            );

            const client_secret = data.client_secret;

            if (!stripe || !elements) return;
            const result = await stripe.confirmCardPayment(client_secret, {
                payment_method: {
                    card: elements.getElement(CardNumberElement),
                },
            });

            if (result.error) {
                toast.error(result.error.message);
            } else {
                if (result.paymentIntent.status === "succeeded") {
                    order.paymentInfo = {
                        id: result.paymentIntent.id,
                        status: result.paymentIntent.status,
                        type: "Credit Card",
                    };

                    await axios
                        .post(`${server}/order/create-order`, order, config)
                        .then((res) => {
                            setOpen(false);
                            navigate("/order/success");
                            toast.success("Đặt hàng thành công!");
                            localStorage.removeItem("selectedCartItems");
                            localStorage.setItem("latestOrder", JSON.stringify([]));
                            window.location.reload();
                        });
                }
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Thanh toán thất bại!");
        }
    };

    // VNPay Handler
    const vnpayPaymentHandler = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    "Content-Type": "application/json",
                },
                withCredentials: true,
            };

            const bodyData = {
                amount: orderData?.totalPrice,
                orderInfo: `Thanh toan don hang Shopee`,
            };

            const { data } = await axios.post(
                `${server}/payment/create_payment_url`,
                bodyData,
                config
            );

            if (data.success && data.paymentUrl) {
                window.location.href = data.paymentUrl;
            } else {
                toast.error("Không thể khởi tạo thanh toán VNPay!");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Lỗi kết nối VNPay!");
        }
    };

    // MoMo Handler
    const momoPaymentHandler = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    "Content-Type": "application/json",
                },
                withCredentials: true,
            };

            const bodyData = {
                amount: orderData?.totalPrice,
                orderInfo: `Thanh toán đơn hàng Shopee qua MoMo`,
            };

            const { data } = await axios.post(
                `${server}/payment/create_momo_payment`,
                bodyData,
                config
            );

            if (data.success && data.payUrl) {
                window.location.href = data.payUrl;
            } else {
                toast.error(data.message || "Không thể khởi tạo thanh toán MoMo!");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Lỗi kết nối MoMo!");
        }
    };

    // Cash on Delivery Handler (COD)
    const cashOnDeliveryHandler = async (e) => {
        e.preventDefault();

        const config = {
            headers: {
                "Content-Type": "application/json",
            },
        };

        order.paymentInfo = {
            type: "Cash On Delivery",
        };

        await axios
            .post(`${server}/order/create-order`, order, config)
            .then((res) => {
                setOpen(false);
                navigate("/order/success");
                toast.success("Đặt hàng thành công!");
                localStorage.removeItem("selectedCartItems");
                localStorage.setItem("latestOrder", JSON.stringify([]));
                window.location.reload();
            });
    };

    const formatVND = (amount) => {
        return Number(amount || 0).toLocaleString("vi-VN") + " ₫";
    };

    return (
        <div className="w-full flex flex-col items-center py-6 bg-[#f5f5f5] min-h-[85vh]">
            <div className="w-[92%] 1000px:w-[80%] block 800px:flex gap-6">
                <div className="w-full 800px:w-[65%]">
                    <PaymentInfo
                        user={user}
                        open={open}
                        setOpen={setOpen}
                        onApprove={onApprove}
                        createOrder={createOrder}
                        paymentHandler={paymentHandler}
                        vnpayPaymentHandler={vnpayPaymentHandler}
                        momoPaymentHandler={momoPaymentHandler}
                        cashOnDeliveryHandler={cashOnDeliveryHandler}
                        orderData={orderData}
                    />
                </div>
                <div className="w-full 800px:w-[35%] 800px:mt-0 mt-6">
                    <CartData orderData={orderData} formatVND={formatVND} />
                </div>
            </div>
        </div>
    );
};

const PaymentInfo = ({
    user,
    open,
    setOpen,
    onApprove,
    createOrder,
    paymentHandler,
    vnpayPaymentHandler,
    momoPaymentHandler,
    cashOnDeliveryHandler,
    orderData,
}) => {
    const [select, setSelect] = useState(1);

    useEffect(() => {
        if (orderData?.paymentMethod) {
            if (orderData.paymentMethod === "CARD") setSelect(1);
            else if (orderData.paymentMethod === "PAYPAL") setSelect(2);
            else if (orderData.paymentMethod === "VNPAY") setSelect(3);
            else if (orderData.paymentMethod === "COD") setSelect(4);
            else if (orderData.paymentMethod === "MOMO") setSelect(5);
        }
    }, [orderData]);

    return (
        <div className="w-full bg-white rounded-lg p-6 shadow-sm border border-gray-100 mb-6 space-y-4">
            <h5 className="text-[17px] font-bold text-gray-800 border-b border-gray-100 pb-3">
                Phương thức thanh toán
            </h5>

            {/* Option 1: Credit Card (Stripe) */}
            <div className={`border rounded-lg transition-all ${select === 1 ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"}`}>
                <div
                    className="p-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setSelect(1)}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${select === 1 ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                            {select === 1 && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                            <FiCreditCard className="text-gray-700" size={20} />
                            <span className="text-sm font-semibold text-gray-800">
                                Thẻ Tín dụng / Thẻ Ghi nợ (Stripe)
                            </span>
                        </div>
                    </div>
                </div>

                {select === 1 && (
                    <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                        <form className="space-y-4 pt-3" onSubmit={paymentHandler}>
                            <div className="grid grid-cols-1 800px:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Tên chủ thẻ
                                    </label>
                                    <input
                                        required
                                        value={user && user.name}
                                        readOnly
                                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 outline-none focus:border-[#ee4d2d] transition bg-gray-50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Ngày hết hạn
                                    </label>
                                    <div className="px-3 py-2 border border-gray-300 rounded text-sm bg-white focus-within:border-[#ee4d2d]">
                                        <CardExpiryElement
                                            options={{
                                                style: {
                                                    base: {
                                                        fontSize: "14px",
                                                        color: "#333",
                                                        "::placeholder": { color: "#aab7c4" },
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 800px:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Số thẻ
                                    </label>
                                    <div className="px-3 py-2 border border-gray-300 rounded text-sm bg-white focus-within:border-[#ee4d2d]">
                                        <CardNumberElement
                                            options={{
                                                style: {
                                                    base: {
                                                        fontSize: "14px",
                                                        color: "#333",
                                                        "::placeholder": { color: "#aab7c4" },
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Mã CVV / CVC
                                    </label>
                                    <div className="px-3 py-2 border border-gray-300 rounded text-sm bg-white focus-within:border-[#ee4d2d]">
                                        <CardCvcElement
                                            options={{
                                                style: {
                                                    base: {
                                                        fontSize: "14px",
                                                        color: "#333",
                                                        "::placeholder": { color: "#aab7c4" },
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold text-sm uppercase tracking-wider rounded shadow-md transition duration-200 mt-2 flex items-center justify-center gap-2"
                            >
                                <FiCheckCircle size={18} />
                                Xác nhận thanh toán qua thẻ
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Option 2: PayPal */}
            <div className={`border rounded-lg transition-all ${select === 2 ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"}`}>
                <div
                    className="p-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setSelect(2)}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${select === 2 ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                            {select === 2 && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                            <FaPaypal className="text-[#003087]" size={20} />
                            <span className="text-sm font-semibold text-gray-800">
                                Ví điện tử PayPal
                            </span>
                        </div>
                    </div>
                </div>

                {select === 2 && (
                    <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                        <p className="text-xs text-gray-600 my-3">
                            Thanh toán an toàn thông qua tài khoản PayPal hoặc thẻ quốc tế kết nối PayPal.
                        </p>
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            className="w-full py-3 bg-[#0070ba] hover:bg-[#005ea6] text-white font-bold text-sm uppercase tracking-wider rounded shadow-md transition duration-200 flex items-center justify-center gap-2"
                        >
                            <FaPaypal size={18} />
                            Mở cổng thanh toán PayPal
                        </button>

                        {open && (
                            <div className="fixed inset-0 bg-black/50 z-[99999] flex items-center justify-center p-4">
                                <div className="bg-white rounded-lg w-full max-w-lg p-6 relative shadow-2xl">
                                    <button
                                        type="button"
                                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
                                        onClick={() => setOpen(false)}
                                    >
                                        <RxCross1 size={24} />
                                    </button>
                                    <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">
                                        Thanh toán với PayPal
                                    </h3>
                                    <PayPalScriptProvider
                                        options={{
                                            "client-id":
                                                "AXRhO4eNGo3L8MUFazEFnW9hNwBP2rTwUWNqMMRcFtjpbCrDVt6vS8HoWa7hyLlfO0fxG3OU_9zit7KN",
                                        }}
                                    >
                                        <PayPalButtons
                                            style={{ layout: "vertical" }}
                                            onApprove={onApprove}
                                            createOrder={createOrder}
                                        />
                                    </PayPalScriptProvider>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Option 3: VNPay */}
            <div className={`border rounded-lg transition-all ${select === 3 ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"}`}>
                <div
                    className="p-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setSelect(3)}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${select === 3 ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                            {select === 3 && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="bg-[#005baa] text-white font-extrabold text-[11px] px-2 py-0.5 rounded italic tracking-wider">
                                VNPAY
                            </span>
                            <span className="text-sm font-semibold text-gray-800">
                                Cổng thanh toán VNPay (ATM / QR Code)
                            </span>
                        </div>
                    </div>
                </div>

                {select === 3 && (
                    <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                        <p className="text-xs text-gray-600 my-3">
                            Thanh toán an toàn qua VNPAY-QR, Thẻ ATM nội địa hoặc Thẻ quốc tế Visa/Master.
                        </p>
                        <form onSubmit={vnpayPaymentHandler}>
                            <button
                                type="submit"
                                className="w-full py-3 bg-[#005baa] hover:bg-[#004785] text-white font-bold text-sm uppercase tracking-wider rounded shadow-md transition duration-200 flex items-center justify-center gap-2"
                            >
                                <FiCheckCircle size={18} />
                                Thanh toán ngay qua VNPay
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Option 4: Cash on Delivery (COD) */}
            <div className={`border rounded-lg transition-all ${select === 4 ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"}`}>
                <div
                    className="p-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setSelect(4)}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${select === 4 ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                            {select === 4 && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                            <FiTruck className="text-[#ee4d2d]" size={20} />
                            <span className="text-sm font-semibold text-gray-800">
                                Thanh toán khi nhận hàng (COD)
                            </span>
                        </div>
                    </div>
                </div>

                {select === 4 && (
                    <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                        <p className="text-xs text-gray-600 my-3">
                            Bạn sẽ thanh toán tiền mặt cho shipper trực tiếp khi nhận được hàng.
                        </p>
                        <form onSubmit={cashOnDeliveryHandler}>
                            <button
                                type="submit"
                                className="w-full py-3 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold text-sm uppercase tracking-wider rounded shadow-md transition duration-200 flex items-center justify-center gap-2"
                            >
                                <FiCheckCircle size={18} />
                                Xác nhận đặt hàng (COD)
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Option 5: MoMo Wallet */}
            <div className={`border rounded-lg transition-all ${select === 5 ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"}`}>
                <div
                    className="p-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setSelect(5)}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${select === 5 ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                            {select === 5 && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="bg-[#a50064] text-white font-black text-[11px] px-2 py-0.5 rounded tracking-wider uppercase">
                                MoMo
                            </span>
                            <span className="text-sm font-semibold text-gray-800">
                                Ví điện tử MoMo (MoMo Wallet)
                            </span>
                        </div>
                    </div>
                </div>

                {select === 5 && (
                    <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                        <p className="text-xs text-gray-600 my-3">
                            Thanh toán siêu tốc quét mã QR MoMo hoặc qua Ứng dụng MoMo trên điện thoại.
                        </p>
                        <form onSubmit={momoPaymentHandler}>
                            <button
                                type="submit"
                                className="w-full py-3 bg-[#a50064] hover:bg-[#850050] text-white font-bold text-sm uppercase tracking-wider rounded shadow-md transition duration-200 flex items-center justify-center gap-2"
                            >
                                <FiCheckCircle size={18} />
                                Thanh toán ngay qua Ví MoMo
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

const CartData = ({ orderData, formatVND }) => {
    return (
        <div className="w-full bg-white rounded-lg p-6 shadow-sm border border-gray-100 space-y-4">
            <h5 className="text-[16px] font-bold text-gray-800 border-b border-gray-100 pb-3">
                Chi tiết đơn hàng
            </h5>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                    <span>Tạm tính:</span>
                    <span className="font-semibold text-gray-800">{formatVND(orderData?.subTotalPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển:</span>
                    <span className="font-semibold text-gray-800">{formatVND(orderData?.shipping)}</span>
                </div>
                {orderData?.discountPrice > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                        <span>Giảm giá Voucher:</span>
                        <span>- {formatVND(orderData?.discountPrice)}</span>
                    </div>
                )}
                <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
                    <span>Tổng số tiền:</span>
                    <span className="text-[#ee4d2d] text-lg">{formatVND(orderData?.totalPrice)}</span>
                </div>
            </div>
        </div>
    );
};

export default Payment;