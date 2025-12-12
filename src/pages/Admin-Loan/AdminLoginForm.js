import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/style/AdminLogin.css";

function AdminLoginForm() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
        const response = await fetch("http://localhost:8000/api/admin/login", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }


        navigate("/admin-dashboard");
        } catch (err) {
        setError(err.message);
        }
    };

    return (
        <div className="admin-login-container">
        <div className="admin-login-glass">
            <div className="admin-login-header">
            <div className="admin-login-logo">
                <span>Admin Portal</span>
            </div>
            </div>

            {error && (
            <div className="admin-error-message">
                {error}
            </div>
            )}

            <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="admin-input-group">
                <label htmlFor="username" className="admin-input-label">
                <svg viewBox="0 0 24 24" className="admin-input-icon">
                    <path d="M12 4a4 4 0 014 4 4 4 0 01-4 4 4 4 0 01-4-4 4 4 0 014-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4z"/>
                </svg>
                <span>Username</span>
                </label>
                <input
                type="text"
                id="username"
                className="admin-input"
                placeholder="Admin Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                />
            </div>

            <div className="admin-input-group">
                <label htmlFor="password" className="admin-input-label">
                <svg viewBox="0 0 24 24" className="admin-input-icon">
                    <path d="M12 3a4 4 0 014 4c0 .73-.19 1.41-.54 2H18c.95 0 1.75.67 1.95 1.56C21.96 18.57 22 18.78 22 19a2 2 0 01-2 2H4a2 2 0 01-2-2c0-.22.04-.43 2.05-8.44C4.25 9.67 5.05 9 6 9h2.54A3.89 3.89 0 018 7a4 4 0 014-4m0 2a2 2 0 00-2 2 2 2 0 002 2 2 2 0 002-2 2 2 0 00-2-2z"/>
                </svg>
                <span>Password</span>
                </label>
                <input
                type="password"
                id="password"
                className="admin-input"
                placeholder="Admin Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                />
            </div>

            <div className="admin-remember-forgot">
                <label className="admin-remember-me">
                <input type="checkbox" className="admin-checkbox" />
                <span className="admin-checkmark"></span>
                Remember me
                </label>
                <a href="#forgot" className="admin-forgot-password">Forgot password?</a>
            </div>

            <button type="submit" className="admin-login-button">
                Login
                <svg viewBox="0 0 24 24" className="admin-button-icon">
                <path d="M4 11v2h12l-5.5 5.5 1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5 16 11H4z"/>
                </svg>
            </button>
            </form>

            <div className="admin-security-notice">
            <svg viewBox="0 0 24 24" className="admin-security-icon">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11V11.99z"/>
            </svg>
            <span>All access is monitored and logged</span>
            </div>
        </div>
        </div>
    );
}

export default AdminLoginForm;
