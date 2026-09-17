const crypto = require("crypto");
const https = require("https");

/**
 * Tạo yêu cầu thanh toán qua MoMo API v2 (captureWallet)
 * @param {Object} param0 
 * @param {number|string} param0.amount - Số tiền thanh toán (VND)
 * @param {string} param0.orderId - Mã đơn hàng duy nhất
 * @param {string} param0.orderInfo - Thông tin mô tả đơn hàng
 * @param {string} param0.redirectUrl - URL điều hướng khi hoàn tất thanh toán
 * @param {string} param0.ipnUrl - URL nhận thông báo kết quả ngầm (IPN)
 */
const createMomoPayment = async ({ amount, orderId, orderInfo, redirectUrl, ipnUrl }) => {
    const partnerCode = process.env.MOMO_PARTNER_CODE || 'MOMOXNHE20260620_TEST';
    const accessKey = process.env.MOMO_ACCESS_KEY || 'DwFkCppqX4SfZkxa';
    const secretKey = process.env.MOMO_SECRET_KEY || 'BoMtXY8ZLB87pR2RsAuCKsuAviEL8cu2';
    const requestType = 'captureWallet';

    const extraData = '';
    const reqOrderId = orderId || (partnerCode + new Date().getTime());
    const requestId = reqOrderId;
    const reqAmount = String(Math.round(Number(amount) || 0));
    const reqOrderInfo = orderInfo || 'Thanh toan don hang bang MoMo';
    const reqRedirectUrl = redirectUrl || process.env.MOMO_RETURNURL || 'http://localhost:3000/order/success';
    const reqIpnUrl = ipnUrl || process.env.MOMO_IPNURL || 'http://localhost:3000/order/success';

    // Tạo chuỗi chữ ký thô theo chuẩn MoMo v2 (sắp xếp alphabet tên tham số)
    const rawSignature = `accessKey=${accessKey}&amount=${reqAmount}&extraData=${extraData}&ipnUrl=${reqIpnUrl}&orderId=${reqOrderId}&orderInfo=${reqOrderInfo}&partnerCode=${partnerCode}&redirectUrl=${reqRedirectUrl}&requestId=${requestId}&requestType=${requestType}`;

    // Tạo chữ ký HMAC SHA256 với secretKey
    const signature = crypto
        .createHmac('sha256', secretKey)
        .update(rawSignature)
        .digest('hex');

    // Cấu hình Request Body gửi tới MoMo Gateway
    const requestBody = JSON.stringify({
        partnerCode,
        partnerName: 'Shopee Clone Store',
        storeId: 'MomoTestStore',
        requestId,
        amount: reqAmount,
        orderId: reqOrderId,
        orderInfo: reqOrderInfo,
        redirectUrl: reqRedirectUrl,
        ipnUrl: reqIpnUrl,
        lang: 'vi',
        requestType,
        autoCapture: true,
        extraData,
        signature,
    });

    const options = {
        hostname: 'test-payment.momo.vn',
        port: 443,
        path: '/v2/gateway/api/create',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(requestBody),
        },
    };

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            let body = '';
            res.setEncoding('utf8');
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                try {
                    const responseData = JSON.parse(body);
                    resolve(responseData);
                } catch (err) {
                    reject(err);
                }
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        req.write(requestBody);
        req.end();
    });
};

module.exports = {
    createMomoPayment,
};
