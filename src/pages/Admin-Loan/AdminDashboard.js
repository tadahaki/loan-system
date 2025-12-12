import React, { useState, useRef, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import {
  FiUsers,
  FiTrendingUp,
  FiActivity,
  FiPieChart,
  FiBarChart2,
  FiLogOut,
  FiSettings,
  FiChevronRight,
} from "react-icons/fi";
import "../../assets/style/AdminDashboard.css";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiAlertTriangle, FiX, FiCheck } from "react-icons/fi";

function AdminDashboard() {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/admin");
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const barChartData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    values: [12, 19, 8, 15, 12, 18],
  };

  const pieChartData = [
    { name: "Personal Loans", value: 35, color: "#6366f1" },
    { name: "Business Loans", value: 25, color: "#10b981" },
    { name: "Education Loans", value: 20, color: "#f59e0b" },
    { name: "Emergency Loans", value: 15, color: "#ef4444" },
    { name: "Other", value: 5, color: "#8b5cf6" },
  ];

  return (
    <div className="borrow-dashboard-lx">
      <AdminSidebar />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-content"></div>

          <div
            className="user-profile-container"
            onClick={toggleDropdown}
            ref={dropdownRef}
          >
            <span className="user-name">Admin User</span>
            <div className="profile-avatar">
              <span className="avatar-initials">AU</span>
              <span className="profile-badge"></span>
            </div>

            {showDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    <span className="avatar-initials">AU</span>
                  </div>
                  <div className="dropdown-user-info">
                    <span className="dropdown-user-name">Admin User</span>
                    <span className="dropdown-user-email">
                      Jerald@example.com
                    </span>
                  </div>
                </div>
                <div className="dropdown-menu">
                  <button className="dropdown-item">
                    <FiSettings className="dropdown-icon" />
                    Settings
                  </button>
                  <button className="dropdown-item" onClick={handleLogoutClick}>
                    <FiLogOut className="dropdown-icon" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="metrics-grid">
          <div className="metric-card" style={{ "--card-accent": "#6366f1" }}>
            <div
              className="metric-icon"
              style={{ backgroundColor: "#6366f120" }}
            >
              <FiUsers size={24} />
            </div>
            <div className="metric-info">
              <h3>Users</h3>
              <p className="metric-value">5</p>
              <span className="metric-change positive">+12%</span>
            </div>
            <div className="metric-chart">
              <div className="mini-bar-chart">
                {barChartData.values.map((value, index) => (
                  <div
                    key={index}
                    className="chart-bar"
                    style={{
                      height: `${(value / 20) * 100}%`,
                      backgroundColor: "#6366f1",
                    }}
                  ></div>
                ))}
              </div>
            </div>
          </div>

          <div className="metric-card" style={{ "--card-accent": "#10b981" }}>
            <div
              className="metric-icon"
              style={{ backgroundColor: "#10b98120" }}
            >
              <FiTrendingUp size={24} />
            </div>

            <div className="metric-info">
              <h3>Loans</h3>
              <p className="metric-value">5,726</p>
              <span className="metric-change positive">+8%</span>
            </div>
            <div className="metric-chart">
              <div className="mini-bar-chart">
                {barChartData.values.map((value, index) => (
                  <div
                    key={index}
                    className="chart-bar"
                    style={{
                      height: `${(value / 20) * 100}%`,
                      backgroundColor: "#10b981",
                    }}
                  ></div>
                ))}
              </div>
            </div>
          </div>

          <div className="metric-card" style={{ "--card-accent": "#f59e0b" }}>
            <div
              className="metric-icon"
              style={{ backgroundColor: "#f59e0b20" }}
            >
              <FiActivity size={24} />
            </div>
            <div className="metric-info">
              <h3>Ongoing</h3>
              <p className="metric-value">100,298</p>
              <span className="metric-change negative">-5%</span>
            </div>
            <div className="metric-chart">
              <div className="mini-bar-chart">
                {barChartData.values.map((value, index) => (
                  <div
                    key={index}
                    className="chart-bar"
                    style={{
                      height: `${(value / 20) * 100}%`,
                      backgroundColor: "#f59e0b",
                    }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="charts-section">
          <div className="chart-card">
            <div className="chart-header">
              <FiPieChart className="chart-icon" />
              <h3>Loan Distribution</h3>
              <button className="view-all">
                View Details <FiChevronRight />
              </button>
            </div>

            <div className="pie-chart-container">
              <div
                className="pie-chart"
                style={{
                  background: `conic-gradient(
        ${pieChartData[0].color} 0% ${pieChartData[0].value}%,
        ${pieChartData[1].color} 0% ${
                    pieChartData[0].value + pieChartData[1].value
                  }%,
        ${pieChartData[2].color} 0% ${
                    pieChartData[0].value +
                    pieChartData[1].value +
                    pieChartData[2].value
                  }%,
        ${pieChartData[3].color} 0% ${
                    pieChartData[0].value +
                    pieChartData[1].value +
                    pieChartData[2].value +
                    pieChartData[3].value
                  }%,
        ${pieChartData[4].color} 0% 100%
      )`,
                }}
              ></div>
              <div className="pie-legend">
                {pieChartData.map((item, index) => (
                  <div key={index} className="legend-item">
                    <div
                      className="legend-color"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span>
                      {item.name} ({item.value}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <FiBarChart2 className="chart-icon" />
              <h3>Monthly Loan Applications</h3>
              <button className="view-all">
                View Details <FiChevronRight />
              </button>
            </div>
            <div className="bar-chart-container">
              <div className="bar-chart">
                {barChartData.values.map((value, index) => (
                  <div key={index} className="bar-chart-group">
                    <div className="bar-label">
                      {barChartData.labels[index]}
                    </div>
                    <div
                      className="bar"
                      style={{
                        height: `${(value / 20) * 100}%`,
                        background: "linear-gradient(to top, #6366f1, #8b5cf6)",
                      }}
                    ></div>
                    <div className="bar-value">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            className="logout-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="logout-modal"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 500 }}
            >
              <div className="logout-modal-icon">
                <FiAlertTriangle size={48} />
              </div>
              <h3>Confirm Logout</h3>
              <p>Are you sure you want to sign out of your account?</p>

              <div className="logout-modal-buttons">
                <motion.button
                  className="logout-cancel"
                  onClick={() => setShowLogoutConfirm(false)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <FiX size={18} /> Cancel
                </motion.button>
                <motion.button
                  className="logout-confirm"
                  onClick={handleLogout}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <FiCheck size={18} /> Yes, Logout
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminDashboard;
