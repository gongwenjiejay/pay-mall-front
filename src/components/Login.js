// src/components/Login.js
import React, { useState, useEffect } from 'react';
import { getWeixinQrCodeTicket, checkLogin } from '../services/api';
import './Login.css'; // 保持原来的精美样式

const Login = () => {
    const [ticket, setTicket] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTicketAndStartPolling();

        // 组件卸载时清理轮询定时器
        return () => clearPolling();
    }, []);

    const fetchTicketAndStartPolling = async () => {
        try {
            setLoading(true);
            setError(null);
            const newTicket = await getWeixinQrCodeTicket();
            setTicket(newTicket);
            startPolling(newTicket);
        } catch (err) {
            setError('获取登录二维码失败，请刷新页面重试');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    let pollingTimer = null;

    const startPolling = (ticket) => {
        pollingTimer = setInterval(async () => {
            try {
                const token = await checkLogin(ticket);
                if (token) {
                    clearPolling();
                    // 登录成功：保存到 cookie（和你原来 html 完全一致）
                    setCookie('loginToken', token, 30);
                    // 跳转到商品支付页
                    window.location.href = '/';
                }
            } catch (err) {
                // 还在等待扫码，什么都不做（正常情况）
                console.log('等待用户扫码登录...');
            }
        }, 3000); // 每3秒轮询一次
    };

    const clearPolling = () => {
        if (pollingTimer) {
            clearInterval(pollingTimer);
            pollingTimer = null;
        }
    };

    // 设置 cookie 函数（和你原来 login.html 一模一样）
    const setCookie = (name, value, days) => {
        const date = new Date();
        date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
        const expires = `expires=${date.toUTCString()}`;
        document.cookie = `${name}=${value};${expires};path=/`;
    };

    return (
        <div className="login-page">
            <div className="login-box">
                <h1>S Pay Mall 商城登录</h1>

                {error && <p className="error">{error}</p>}

                {loading ? (
                    <p>正在生成二维码，请稍等...</p>
                ) : ticket ? (
                    <>
                        <div className="qr-container">
                            {/* 关键修改：直接用微信官方接口显示二维码图片 */}
                            <img
                                src={`https://mp.weixin.qq.com/cgi-bin/showqrcode?ticket=${encodeURIComponent(ticket)}`}
                                alt="微信登录二维码"
                                style={{ width: '220px', height: '220px', borderRadius: '12px' }}
                            />
                        </div>
                        <p className="tip">请使用微信扫描上方二维码登录</p>
                        <p className="small-tip">扫码后将自动完成登录，无需输入账号密码</p>
                    </>
                ) : (
                    <button onClick={fetchTicketAndStartPolling} className="retry-btn">
                        重新获取二维码
                    </button>
                )}
            </div>
        </div>
    );
};

export default Login;