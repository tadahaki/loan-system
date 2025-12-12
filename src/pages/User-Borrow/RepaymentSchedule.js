import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import "../../assets/style/LoanApplication.css";
import axios from "axios";

function RepaymentSchedule() {
  const [repaymentSchedule, setRepaymentSchedule] = useState([]);
  const [loans, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (userData) {
      setUserId(userData.id);
      fetchRepaymentSchedule(userData.id);
    }
  }, []);

  const fetchRepaymentSchedule = async (userId) => {
    try {
      const loanResponse = await axios.get(
        `http://localhost:8000/api/loans/user/${userId}/details`
      );

      if (loanResponse.data.length > 0) {
        const activeLoan = loanResponse.data[0];

        const scheduleResponse = await axios.get(
          `http://localhost:8000/api/loans/${activeLoan.id}/schedule`
        );

        setRepaymentSchedule(scheduleResponse.data);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching repayment schedule:", error);
      setLoading(false);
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
      <Sidebar />
      <div className="glass-loan-container">
        <div className="glass-header">
          <div>
            <h1 className="glass-title">Repayment Schedule</h1>
            <p className="glass-subtitle">Upcoming and completed payments</p>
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
                  <th className="fixed-col">Period</th>
                  <th>Due Date</th>
                  <th>Amount Due</th>
                  <th>Interest Rate</th>
                  <th>Status</th>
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
                        <p>All approved loans have been configured</p>
                      </div>
                    </td>
                  </tr>
                ) : repaymentSchedule.length > 0 ? (
                  repaymentSchedule.map((payment, index) => (
                    <tr key={index}>
                      <td className="glass-accent">{payment.installment}</td>
                      <td className="glass-date">
                        {new Date(payment.dueDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="amount-due">
                        ₱{formatNumber(payment.amountDue)}
                      </td>
                      <td>{payment.interestRate}</td>
                      <td>
                        <div
                          className={`glass-status ${
                            payment.status.toLowerCase() === "paid"
                              ? "approved"
                              : "pending"
                          }`}
                        >
                          <span>{payment.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="">
                      <center>No Paymen Schedule</center>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RepaymentSchedule;
