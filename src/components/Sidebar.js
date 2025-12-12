import React from 'react';
import { FiPieChart, FiFileText, FiRefreshCw, FiCalendar, FiCreditCard, FiHome } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import '../assets/style/Sidebar.css';
import UserLogo from "../../src/assets/logo/user2.png";

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="user-brand">
          <img src={UserLogo} alt="User Logo" className="user-logo" />
        </div>
        <div className="header-divider"></div>
      </div>

      <nav className="sidebar-nav">
        <Link to="/borrow-dashboard" className="nav-item">
          <FiHome className="icon" />
          <span>Home</span>
        </Link>

        <Link to="/view-loan" className="nav-item">
          <FiPieChart className="icon" />
          <span>My Loan</span>
        </Link>

        <Link to="/apply-loan" className="nav-item">
          <FiFileText className="icon" />
          <span>Apply Loan</span>
        </Link>

        <Link to="/loan-status" className="nav-item">
          <FiRefreshCw className="icon" />
          <span>Loan Status</span>
        </Link>

        <Link to="/repayment-schedule" className="nav-item">
          <FiCalendar className="icon" />
          <span>Repayment Schedule</span>
        </Link>

        <Link to="/repayment" className="nav-item">
          <FiCreditCard className="icon" />
          <span>Repayments</span>
        </Link>

      </nav>
    </div>
  );
};

export default Sidebar;
