import React from 'react';
import { FiFileText, FiHome, FiClipboard, FiSettings, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import '../assets/style/AdminSidebar.css';
import AdminLogo from "../../src/assets/logo/adminicon.png";

function AdminSidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="admin-brand">
          <img src={AdminLogo} alt="Admin Logo" className="admin-logo" />
        </div>
        <div className="header-divider"></div>
      </div>

      <nav className="sidebar-nav">
        <Link to="/admin-dashboard" className="nav-item">
          <FiHome className="icon" />
          <span>Home</span>
        </Link>

        <Link to="/view-all" className="nav-item">
          <FiFileText className="icon" />
          <span>View All Loan</span>
        </Link>

        <Link to="/loan-application" className="nav-item">
          <FiClipboard className="icon" />
          <span>Loan Applications</span>
        </Link>

        <Link to="/loan-configuration" className="nav-item">
          <FiSettings className="icon" />
          <span>Loan Configurations</span>
        </Link>

        <Link to="/repayment-admin" className="nav-item">
          <FiCheckCircle className="icon" />
          <span>Payment Monitoring</span>
        </Link>
      </nav>
    </div>
  );
};

export default AdminSidebar;
