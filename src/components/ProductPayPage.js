import React, { useState, useEffect } from 'react';
import { createPayOrder, fetchProductList } from '../services/api';
import './ProductPayPage.css';

const ProductPayPage = () => {
    const [products, setProducts] = useState([]);
    const [loadingId, setLoadingId] = useState(null);
    const [error, setError] = useState(null);

    // 读取 cookie 获取 userId（登录token）
    const getCookie = (name) => {
        const cookieArr = document.cookie.split(";");
        for (let i = 0; i < cookieArr.length; i++) {
            const cookiePair = cookieArr[i].split("=");
            if (name === cookiePair[0].trim()) {
                return decodeURIComponent(cookiePair[1]);
            }
        }
        return null;
    };

    const userId = getCookie("loginToken");

    // 页面加载时获取商品列表
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await fetchProductList();
                setProducts(data);
            } catch (err) {
                setError('加载商品失败：' + (err.message || '请重试'));
            }
        };
        loadProducts();
    }, []);

    const handleOrder = async (productId) => {
        if (!userId) {
            window.location.href = '/login';
            return;
        }

        setLoadingId(productId);
        setError(null);
        try {
            const formHtml = await createPayOrder(userId, productId);

            // 动态插入支付宝返回的 form 并自动提交
            const div = document.createElement('div');
            div.innerHTML = formHtml;
            document.body.appendChild(div);
            document.forms[0].submit();
        } catch (err) {
            setError('下单失败：' + (err.message || '请重试'));
        } finally {
            setLoadingId(null);
        }
    };

    return (
        <div className="mall-page">
            <h1 className="mall-title">💖 S Pay 可爱周边商城 💖</h1>

            {error && <p className="global-error">{error}</p>}

            <div className="products-grid">
                {products.map(product => (
                    <div key={product.productId} className="product-card">
                        <img src={product.img} alt={product.productName} className="product-img" />
                        <h3 className="product-name">{product.productName}</h3>
                        <p className="product-price">¥{product.price}</p>
                        <button
                            className="buy-btn"
                            onClick={() => handleOrder(product.productId)}
                            disabled={loadingId === product.productId}
                        >
                            {loadingId === product.productId ? '下单中...' : '立即购买'}
                        </button>
                    </div>
                ))}
            </div>

            <div className="sandbox-tip">
                <strong>沙箱测试账号：</strong><br/>
                kvhmoj3832@sandbox.com　密码：111111　支付密码：111111
            </div>
        </div>
    );
};

export default ProductPayPage;
