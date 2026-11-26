import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { getErrorMessage, server } from "../server";
import axios from 'axios';


const SellerActivationPage = () => {
    const { activation_token } = useParams();
    const [error, setError] = useState(false);
    const [message, setMessage] = useState("Đang xác thực hồ sơ cửa hàng...");

    useEffect(() => {
        if (activation_token) {
            const activationEmail = async () => {
                try {
                    const res = await axios
                        .post(`${server}/shop/activation`, {
                            activation_token
                        })
                    setMessage(res.data.message);
                } catch (err) {
                    setMessage(getErrorMessage(err));
                    setError(true);
                }
            }
            activationEmail();
        }

    }, [activation_token]);

    return (
        <div
            style={{
                width: "100%",
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
            }}>
            {
                <p className={error ? 'text-red-800' : 'text-green-800'}>
                    {message}
                </p>
            }

        </div>
    )
}

export default SellerActivationPage




