import React, { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import "../../assets/style/LoanApplication.css";
import "../../assets/style/LoanConfiguration.css";
import axios from "axios";

function ViewAllLoan() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchAllLoans = async () => {
      try {
        const response = await axios.get("http://localhost:8000/api/loans/all");
        setLoans(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching all loans:", error);
        setLoading(false);
      }
    };

    fetchAllLoans();
  }, []);

  const filteredLoans = loans.filter((loan) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      loan.id.toString().includes(searchLower) ||
      (loan.user &&
        (`${loan.user.firstName} ${loan.user.lastName}`
          .toLowerCase()
          .includes(searchLower) ||
          loan.user.email.toLowerCase().includes(searchLower))) ||
      loan.amount.toString().includes(searchLower) ||
      loan.purpose.toLowerCase().includes(searchLower) ||
      loan.status.toLowerCase().includes(searchLower)
    );
  });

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

      <div className="glass-loan-container">
        <div className="glass-header">
          <div>
            <h1 className="glass-title">All Loans</h1>
            <p className="glass-subtitle">View all loan applications</p>
          </div>
          <div className="glass-controls">
            <div className="glass-search-container">
              <svg className="glass-search-icon" viewBox="0 0 24 24">
                <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input
                type="text"
                placeholder="Search loans..."
                className="glass-search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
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
                  <th className="fixed-col">Full Name</th>
                  <th>Loan Amount</th>
                  <th>Loan Purpose</th>
                  <th>Term (months)</th>
                  <th>Repayment Schedule</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      <div className="loading-spinner"></div>
                      Loading loans...
                    </td>
                  </tr>
                ) : filteredLoans.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4 no-records">
                      <div className="no-records-container">
                        <p>No loan applications found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLoans.map((loan) => (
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
                          className={`glass-purpose ${loan.purpose
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {loan.purpose}
                        </span>
                      </td>
                      <td>{loan.term}</td>
                      <td>{loan.repayment_frequency || "Monthly"}</td>
                      <td>
                        <div
                          className={`glass-status ${
                            loan.status ? loan.status.toLowerCase() : "active"
                          }`}
                        >
                          <span>{loan.status || "Active"}</span>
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

export default ViewAllLoan;
