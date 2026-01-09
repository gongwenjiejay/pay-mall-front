// src/App.js  （全部替换成这个！！！）
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './components/Login';
import ProductPayPage from './components/ProductPayPage';

// 工具函数：读取 cookie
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

// 一个小型组件，用于强制在路由变化时重新读取 cookie
const ProtectedRoute = ({ children }) => {
    const location = useLocation();
    const isLoggedIn = !!getCookie("loginToken");

    // 如果未登录，且当前不是登录页，就跳转到登录页
    if (!isLoggedIn && location.pathname !== '/login') {
        return <Navigate to="/login" replace />;
    }

    // 如果已登录，但还在登录页，就自动跳转到首页（支付页）
    if (isLoggedIn && location.pathname === '/login') {
        return <Navigate to="/" replace />;
    }

    return children;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={
                    <ProtectedRoute>
                        <Login />
                    </ProtectedRoute>
                } />

                <Route path="/" element={
                    <ProtectedRoute>
                        <ProductPayPage />
                    </ProtectedRoute>
                } />

                {/* 其他任意路径都跳转到首页 */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;