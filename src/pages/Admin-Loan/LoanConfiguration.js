import React, { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import "../../assets/style/LoanApplication.css";
import "../../assets/style/LoanConfiguration.css";
import { FiCheckCircle } from "react-icons/fi";
import axios from "axios";

function LoanConfiguration() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [interestRate, setInterestRate] = useState({});
  const [interestTypes, setInterestTypes] = useState({});
  const [, setUserId] = useState(null);
  const [showNotification, setShowNotification] = useState(false);

  const handleInterestTypeChange = (loanId, type) => {
    setInterestTypes((prev) => ({
      ...prev,
      [loanId]: type,
    }));
  };

  useEffect(() => {
    const fetchApprovedLoans = async () => {
      try {
        const storedUserId = localStorage.getItem("userId");
        setUserId(storedUserId);

        const response = await axios.get(
          "http://localhost:8000/api/loans/approved"
        );
        setLoans(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching approved loans:", error);
        setLoading(false);
      }
    };

    fetchApprovedLoans();
  }, []);

  const handleInterestRateChange = (loanId, rate) => {
    const validatedRate = Math.min(Math.max(parseFloat(rate || 0), 0), 100);
    setInterestRate((prev) => ({
      ...prev,
      [loanId]: validatedRate,
    }));
  };

  const handleSave = async (loanId) => {
    try {
      const rate = interestRate[loanId];
      const type = interestTypes[loanId];

      if (!rate || !type) {
        alert("Please set both interest rate and type before saving");
        return;
      }

      await axios.put(`http://localhost:8000/api/loans/${loanId}/details`, {
        interest_rate: rate,
        interest_type: type,
      });


      setLoans(loans.filter((loan) => loan.id !== loanId));


      setInterestRate((prev) => {
        const newRates = { ...prev };
        delete newRates[loanId];
        return newRates;
      });

      setInterestTypes((prev) => {
        const newTypes = { ...prev };
        delete newTypes[loanId];
        return newTypes;
      });


      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } catch (error) {
      console.error("Error saving loan details:", error);
      alert("Failed to save loan details");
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

      {showNotification && (
        <div className="application-notification">
          <FiCheckCircle className="notification-icon" />
          <span>Loan Configuration Saved</span>
        </div>
      )}

      <div className="glass-loan-container">
        <div className="glass-header">
          <div>
            <h1 className="glass-title">Loan Configurations</h1>
            <p className="glass-subtitle">Manage approved loan terms</p>
          </div>
        </div>

        <div className="glass-table-wrapper">
          <div className="glass-table-responsive">
            <table className="glass-table">
              <thead>
                <tr>
                  <th className="fixed-col">Full Name</th>
                  <th>Loan Type</th>
                  <th>Loan Amount</th>
                  <th>Interest Rate (%)</th>
                  <th>Interest Type</th>
                  <th>Term (months)</th>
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
                        <p>All approved loans have been configured</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  loans.map((loan) => (
                    <tr key={loan.id}>
                      <td className="fixed-col">
                        <div className="vertical-text">
                          {loan.user
                            ? `${loan.user.firstName} ${loan.user.lastName}`
                            : "N/A"}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`glass-purpose ${loan.purpose.toLowerCase()}`}
                        >
                          {loan.purpose}
                        </span>
                      </td>

                      <td className="amount-due">
                        ₱{formatNumber(loan.amount)}
                      </td>
                      <td>
                        <div className="interest-rate-input-container">
                          <input
                            type="number"
                            className="glass-interest-input"
                            value={interestRate[loan.id] || ""}
                            onChange={(e) =>
                              handleInterestRateChange(loan.id, e.target.value)
                            }
                            placeholder="0.00"
                            min="0"
                            max="100"
                            step="0.1"
                          />
                          <span className="input-percent-sign">%</span>
                        </div>
                      </td>
                      <td>
                        <div className="interest-type-select-container">
                          <select
                            className="glass-interest-type-select"
                            value={interestTypes[loan.id] || ""}
                            onChange={(e) =>
                              handleInterestTypeChange(loan.id, e.target.value)
                            }
                          >
                            <option value="" disabled>
                              Select type
                            </option>
                            <option value="Annual">Annual</option>
                            <option value="Monthly">Monthly</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Daily">Daily</option>
                          </select>
                          <div className="select-arrow"></div>
                        </div>
                      </td>
                      <td>{loan.term}</td>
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
                            className="glass-action-btn save"
                            title="Save"
                            onClick={() => handleSave(loan.id)}
                            disabled={
                              !interestRate[loan.id] || !interestTypes[loan.id]
                            }
                          >
                            <svg className="glass-icon" viewBox="0 0 24 24">
                              <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" />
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

export default LoanConfiguration;
