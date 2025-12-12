import React, { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import { FiXCircle, FiCheckCircle } from "react-icons/fi";
import "../../assets/style/LoanApplication.css";
import axios from "axios";

function LoanApplication() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  const showNotification = (message, type) => {
    setNotification({
      show: true,
      message,
      type,
    });
    setTimeout(() => {
      setNotification({ ...notification, show: false });
    }, 3000);
  };

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await axios.get("http://localhost:8000/api/loans");
        // Filter to only show pending loans
        setLoans(response.data.filter((loan) => loan.status === "Pending"));
        setLoading(false);
      } catch (error) {
        console.error("Error fetching loans:", error);
        setLoading(false);
      }
    };

    fetchLoans();
  }, []);

  const handleApprove = async (loanId) => {
    try {
      await axios.patch(`http://localhost:8000/api/loans/${loanId}/status`, {
        status: "Approved",
      });

      setLoans(loans.filter((loan) => loan.id !== loanId));
      showNotification("Loan approved successfully!", "success");
    } catch (error) {
      console.error("Error approving loan:", error);
      showNotification("Failed to approve loan. Please try again.", "error");
    }
  };

  const handleReject = async (loanId) => {
    try {
      await axios.patch(`http://localhost:8000/api/loans/${loanId}/status`, {
        status: "Rejected",
      });

      setLoans(loans.filter((loan) => loan.id !== loanId));
      showNotification("Loan rejected successfully!", "success");
    } catch (error) {
      console.error("Error rejecting loan:", error);
      showNotification("Failed to reject loan. Please try again.", "error");
    }
  };

  const formatNumber = (num) => {
    const number = parseFloat(num) || 0;
    return number.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="borrow-dashboard-ll">
      <AdminSidebar />

      {notification.show && (
        <div className={`admin-notification ${notification.type}`}>
          {notification.type === "success" ? (
            <FiCheckCircle className="notification-icon" />
          ) : (
            <FiXCircle className="notification-icon" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="glass-loan-container">
        <div className="glass-header">
          <div>
            <h1 className="glass-title">Loan Applications</h1>
            <p className="glass-subtitle">Recent loan requests</p>
          </div>
          <div className="glass-controls">
            <div className="glass-search-container">
              <svg className="glass-search-icon" viewBox="0 0 24 24">
                <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input
                type="text"
                placeholder="Search..."
                className="glass-search"
              />
            </div>
            <button className="glass-filter-btn">
              <svg className="glass-filter-icon" viewBox="0 0 24 24">
                <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" />
              </svg>
              Filters
            </button>
          </div>
        </div>

        <div className="glass-table-wrapper">
          <div className="glass-table-responsive">
            <table className="glass-table">
              <thead>
                <tr>
                  <th className="fixed-col">ID</th>
                  <th className="fixed-col">Full Name</th>
                  <th>Loan Amount</th>
                  <th>Loan Purpose</th>
                  <th>Term (months)</th>
                  <th>Repayment Schedule</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="11" className="text-center py-4">
                      <div className="loading-spinner"></div>
                      Loading table...
                    </td>
                  </tr>
                ) : loans.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="text-center py-4 no-records">
                      <div className="no-records-container">
                        <p>No Incoming Applications Found.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  loans.map((loan) => (
                    <tr key={loan.id}>
                      <td className="glass-accent">
                        APP-{loan.id.toString().padStart(3, "0")}
                      </td>
                      <td>
                        {loan.user
                          ? `${loan.user.firstName} ${loan.user.lastName}`
                          : "N/A"}
                      </td>
                      <td className="amount-due">
                        ₱{formatNumber(loan.amount)}
                      </td>
                      <td>
                        <span
                          className={`glass-purpose ${loan.purpose.toLowerCase()}`}
                        >
                          {loan.purpose}
                        </span>
                      </td>
                      <td>{loan.term}</td>
                      <td>{loan.repayment_frequency}</td>
                      <td>
                        <div
                          className={`glass-status ${loan.status.toLowerCase()}`}
                        >
                          <span>{loan.status}</span>
                        </div>
                      </td>
                      <td className="glass-date">
                        {new Date(loan.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="glass-actions">
                          <button
                            className="glass-action-btn approve"
                            title="Approve"
                            onClick={() => handleApprove(loan.id)}
                          >
                            <svg className="glass-icon" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                            </svg>
                          </button>

                          <button
                            className="glass-action-btn reject"
                            title="Reject"
                            onClick={() => handleReject(loan.id)}
                          >
                            <svg className="glass-icon" viewBox="0 0 24 24">
                              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoanApplication;
