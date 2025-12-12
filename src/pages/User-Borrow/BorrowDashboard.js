import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  FiTrendingUp,
  FiCreditCard,
  FiClock,
  FiChevronRight,
  FiLogOut,
  FiUser,
  FiSettings,
} from "react-icons/fi";
import Sidebar from "../../components/Sidebar";
import "../../assets/style/BorrowDashboard.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiAlertTriangle, FiX, FiCheck } from "react-icons/fi";

function BorrowDashboard() {
  const [user, setUser] = useState(null);
  const [activeLoan, setActiveLoan] = useState(null);
  const [unpaidBalance, setUnpaidBalance] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Helper function to format currency with commas
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
      .format(amount)
      .replace("₱", "₱");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchActiveLoan = useCallback(async (userId) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/loans/user/${userId}/details`
      );
      if (response.data.length > 0) {
        const active =
          response.data.find((loan) => loan.status === "Approved") ||
          response.data[0];
        setActiveLoan(active);

        // Fetch unpaid balance if there's an active loan
        if (active) {
          const balanceResponse = await axios.get(
            `http://localhost:8000/api/loans/${active.id}/unpaid-balance`
          );
          setUnpaidBalance(balanceResponse.data.unpaid_balance);
        }
      }
    } catch (error) {
      console.error("Error fetching active loan:", error);
    }
  }, []);

  const fetchRecentTransactions = useCallback(async (userId) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/loans/user/${userId}/details`
      );
      if (response.data.length > 0) {
        const loanIds = response.data.map((loan) => loan.id);

        // Fetch all payments for these loans
        const paymentsResponse = await Promise.all(
          loanIds.map((loanId) =>
            axios.get(`http://localhost:8000/api/loans/${loanId}/payments`)
          )
        );

        // Flatten and sort payments by date (newest first)
        const allPayments = paymentsResponse
          .flatMap((res) => res.data)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 3); // Get only the 3 most recent

        // Format the payments for display
        const formattedTransactions = allPayments.map((payment) => {
          const paymentDate = new Date(payment.created_at);
          const monthNames = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];

          return {
            id: payment.id,
            name: `${monthNames[paymentDate.getMonth()]} Payment`,
            amount: formatCurrency(payment.amount),
            date: `${
              monthNames[paymentDate.getMonth()]
            } ${paymentDate.getDate()}, ${paymentDate.getFullYear()}`,
            status: payment.status === "Completed" ? "Completed" : "Pending",
          };
        });

        setRecentTransactions(formattedTransactions);
      }
    } catch (error) {
      console.error("Error fetching recent transactions:", error);
    }
  }, []);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (userData) {
      setUser(userData);
      fetchActiveLoan(userData.id);
      fetchRecentTransactions(userData.id);
    }
  }, [fetchActiveLoan, fetchRecentTransactions]);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const dashboardMetrics = [
    {
      title: "Active Loan",
      value: activeLoan ? formatCurrency(activeLoan.amount) : "0.00",
      change: activeLoan ? `${activeLoan.interest_rate}%` : "0%",
      icon: <FiCreditCard size={24} />,
      color: "#6366f1",
    },
    {
      title: "Remaining Balance",
      value: activeLoan ? formatCurrency(unpaidBalance) : "₱0.00",
      change: "-15%",
      icon: <FiTrendingUp size={24} />,
      color: "#10b981",
    },
    {
      title: "Upcoming Payment",
      value: activeLoan
        ? formatCurrency(activeLoan.payment_per_period)
        : "₱0.00",
      date: activeLoan ? "Next Payment" : "No Payment",
      icon: <FiClock size={24} />,
      color: "#f59e0b",
    },
  ];

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="borrow-dashboard">
      <Sidebar />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-content"></div>

          <div className="user-profile-container" ref={dropdownRef}>
            <span className="user-name" onClick={toggleDropdown}>
              {user.firstName} {user.lastName}
            </span>

            <div className="profile-avatar" onClick={toggleDropdown}>
              <span className="avatar-initials">
                {user.firstName.charAt(0)}
                {user.lastName.charAt(0)}
              </span>
              <span className="profile-badge"></span>
            </div>

            {isDropdownOpen && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    <span className="avatar-initials">
                      {user.firstName.charAt(0)}
                      {user.lastName.charAt(0)}
                    </span>
                  </div>
                  <div className="dropdown-user-info">
                    <h4>
                      {user.firstName} {user.lastName}
                    </h4>
                    <p>{user.email}</p>
                  </div>
                </div>
                <div className="dropdown-menu">
                  <button className="dropdown-item">
                    <FiUser className="dropdown-icon" />
                    Profile
                  </button>
                  <button className="dropdown-item">
                    <FiSettings className="dropdown-icon" />
                    Settings
                  </button>
                  <button className="dropdown-item" onClick={handleLogout}>
                    <FiLogOut className="dropdown-icon" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="metrics-grid">
          {dashboardMetrics.map((metric, index) => (
            <div
              key={index}
              className="metric-card"
              style={{ "--card-accent": metric.color }}
            >
              <div
                className="metric-icon"
                style={{ backgroundColor: `${metric.color}20` }}
              >
                {metric.icon}
              </div>
              <div className="metric-info">
                <h3>{metric.title}</h3>
                <p className="metric-value">{metric.value}</p>
                {metric.change && (
                  <span
                    className={`metric-change ${
                      metric.change.startsWith("+") ? "positive" : "negative"
                    }`}
                  >
                    {metric.change}
                  </span>
                )}
                {metric.date && (
                  <span className="metric-date">{metric.date}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Transactions</h2>
            <button className="view-all">
              View All <FiChevronRight />
            </button>
          </div>
          <div className="transactions-list">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction) => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-info">
                    <h3>{transaction.name}</h3>
                    <p>{transaction.date}</p>
                  </div>
                  <div className="transaction-amount">
                    <span>{transaction.amount}</span>
                    <span
                      className={`transaction-status ${transaction.status.toLowerCase()}`}
                    >
                      {transaction.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-transactions">
                <p>No recent transactions found</p>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showLogoutModal && (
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
                    onClick={cancelLogout}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FiX size={18} /> Cancel
                  </motion.button>
                  <motion.button
                    className="logout-confirm"
                    onClick={confirmLogout}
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
      </main>
    </div>
  );
}

export default BorrowDashboard;
