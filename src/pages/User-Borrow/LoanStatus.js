import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import "../../assets/style/LoanStatus.css";
import axios from "axios";

function LoanStatus() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    const fetchUserLoans = async () => {
      try {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem("user"));

        if (!user || !user.id) {
          console.error("User not found in localStorage");
          return;
        }

        console.log(`Fetching loans for user ID: ${user.id}`);

        const response = await axios.get(
          `http://localhost:8000/api/loans/user/${user.id}`
        );

        console.log("API Response:", response.data);
        setLoans(response.data);
      } catch (error) {
        console.error("Error fetching user loans:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserLoans();
  }, [refresh]);

  const handleCancelLoan = async (loanId) => {
    try {
      await axios.patch(`http://localhost:8000/api/loans/${loanId}/status`, {
        status: "Cancelled",
      });

      setRefresh((prev) => !prev);
      alert("Loan cancelled successfully!");
    } catch (error) {
      console.error("Error cancelling loan:", error);
      alert("Failed to cancel loan. Please try again.");
    }
  };

  // Format numbers with commas and 2 decimal places
  const formatNumber = (num) => {
    const number = parseFloat(num) || 0;
    return number.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="borrow-dashboard-2">
      <Sidebar />

      <div className="glass-loan-container">
        <div className="glass-header">
          <div>
            <h1 className="glass-title">Loan Status</h1>
            <p className="glass-subtitle">Track your loan applications</p>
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
          </div>
        </div>

        <div className="glass-table-wrapper">
          <div className="glass-table-responsive">
            <table className="glass-table">
              <thead>
                <tr>
                  <th className="fixed-col">ID</th>
                  <th>Loan Amount</th>
                  <th>Purpose</th>
                  <th>Term (months)</th>
                  <th>Date Applied</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      <div className="loading-spinner"></div>
                      Loading table...
                    </td>
                  </tr>
                ) : loans.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4 no-records">
                      <div className="no-records-container">
                        <p>All approved loans have been configured</p>
                      </div>
                    </td>
                  </tr>
                ) : loans.map((loan) => (
                  <tr key={loan.id}>
                    <td>APP-{loan.id.toString().padStart(3, "0")}</td>
                    <td>
                      <span className="colored-value loan-amount">
                        ₱{formatNumber(loan.amount)}
                      </span>
                    </td>
                    <td>
                      <span className={`glass-purpose ${loan.purpose.toLowerCase()}`}>
                        {loan.purpose}
                      </span>
                    </td>
                    <td>{loan.term}</td>
                    <td>
                      <span className="colored-value date-applied">
                        {new Date(loan.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <div className={`glass-status ${loan.status.toLowerCase()}`}>
                        <span>{loan.status}</span>
                      </div>
                    </td>
                    <td>
                      <div className="glass-actions">
                        {loan.status === "Pending" && (
                          <button
                            className="glass-action-btn cancel"
                            title="Cancel"
                            onClick={() => handleCancelLoan(loan.id)}
                          >
                            <svg className="glass-icon" viewBox="0 0 24 24">
                              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoanStatus;
