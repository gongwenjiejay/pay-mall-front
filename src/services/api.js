import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8080';  // 改成你的后端地址或 natapp 地址

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

export const getWeixinQrCodeTicket = async () => {
    const res = await api.get('/api/v1/login/weixin_qrcode_ticket');
    return res.data.data;
};

export const checkLogin = async (ticket) => {
    const res = await api.get(`/api/v1/login/check_login?ticket=${ticket}`);
    return res.data.code === '0000' ? res.data.data : null;  // 根据你的 Constants 调整
};

export const createPayOrder = async (userId, productId) => {
    const res = await api.post('/api/v1/alipay/create_pay_order', { userId, productId });
    if (res.data.code === '0000') return res.data.data;
    throw new Error(res.data.info || '下单失败');
};

export const fetchProductList = async () => {
    const res = await api.get('/api/v1/product/list');
    if (res.data.code === '0000') return res.data.data;
    throw new Error(res.data.info || '获取商品列表失败');
};

