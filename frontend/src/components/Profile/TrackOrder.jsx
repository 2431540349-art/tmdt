import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { getAllOrdersOfUser } from "../../redux/actions/order";


const TrackOrder = () => {

    const { orders } = useSelector((state) => state.order);
    const { user } = useSelector((state) => state.user);
    const dispatch = useDispatch();

    const { id } = useParams();

    useEffect(() => {
        dispatch(getAllOrdersOfUser(user._id));
    }, [dispatch]);

    const data = orders && orders.find((item) => item._id === id);

    return (
        <div className="w-full h-[80vh] flex justify-center items-center">
            {" "}
            <>
                {data && data?.status === "Processing" ? (
                    <h1 className="text-[20px]">Đơn hàng của bạn đang được cửa hàng xử lý.</h1>
                ) : data?.status === "Transferred to delivery partner" ? (
                    <h1 className="text-[20px]">
                        Đơn hàng của bạn đã được chuyển cho đối tác giao hàng.
                    </h1>
                ) : data?.status === "Shipping" ? (
                    <h1 className="text-[20px]">
                        Đơn hàng của bạn đang được giao bởi đối tác vận chuyển.
                    </h1>
                ) : data?.status === "Received" ? (
                    <h1 className="text-[20px]">
                        Đơn hàng của bạn đã đến thành phố của bạn. Người giao hàng sẽ giao đến bạn sớm.
                    </h1>
                ) : data?.status === "On the way" ? (
                    <h1 className="text-[20px]">
                        Người giao hàng đang trên đường giao đơn hàng cho bạn.
                    </h1>
                ) : data?.status === "Delivered" ? (
                    <h1 className="text-[20px]">Đơn hàng của bạn đã được giao thành công!</h1>
                ) : data?.status === "Processing refund" ? (
                    <h1 className="text-[20px]">Yêu cầu hoàn tiền của bạn đang được xử lý!</h1>
                ) : data?.status === "Refund Success" ? (
                    <h1 className="text-[20px]">Yêu cầu hoàn tiền của bạn đã thành công!</h1>
                ) : null}
            </>

        </div>
    )
}

export default TrackOrder