import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import "../../assets/style/ViewLoan.css";
import axios from "axios";

function ViewLoan() {
  const [loanDetails, setLoanDetails] = useState([]);
  const [, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserLoanDetails = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user || !user.id) {
          throw new Error("User not authenticated");
        }

        const response = await axios.get(
          `http://localhost:8000/api/loans/user/${user.id}/details`
        );

        const formattedLoans = response.data.map((loan) => ({
          ...loan,
          repayment_frequency:
            loan.repayment_frequency === "weekly"
              ? "Weekly"
              : loan.repayment_frequency === "bi-weekly"
              ? "Bi-weekly"
              : loan.repayment_frequency === "monthly"
              ? "Monthly"
              : loan.repayment_frequency,
        }));

        setLoanDetails(formattedLoans);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching user loan details:", error);
        setLoading(false);
      }
    };

    fetchUserLoanDetails();
  }, []);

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
            <h1 className="glass-title">Loan Details</h1>
            <p className="glass-subtitle">View your loan calculations</p>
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
                  <th className="fixed-col">Loan ID</th>
                  <th className="fixed-col">Loan Value</th>
                  <th>Loan Term</th>
                  <th>Rate (%)</th>
                  <th>Rate Type</th>
                  <th>Pay Schedule</th>
                  <th>Interest Total</th>
                  <th>Total Payable</th>
                  <th>Pay/Term</th>
                </tr>
              </thead>
              <tbody>
                {loanDetails.length > 0 ? (
                  loanDetails.map((loan) => (
                    <tr key={loan.id}>
                      <td>APP-{loan.id.toString().padStart(3, "0")}</td>
                      <td>
                        <span className="colored-value loan-value">
                          ₱{formatNumber(loan.amount)}
                        </span>
                      </td>
                      <td>{loan.term}</td>
                      <td>
                        <span className="colored-value interest-rate">
                          {loan.interest_rate}%
                        </span>
                      </td>
                      <td>
                        <span
                          className={`glass-purpose ${loan.interest_type.toLowerCase()}`}
                        >
                          {loan.interest_type}
                        </span>
                      </td>
                      <td>{loan.repayment_frequency}</td>

                      <td>
                        <span className="colored-value interest-total">
                          ₱{formatNumber(loan.total_interest)}
                        </span>
                      </td>
                      <td>
                        <span>₱{formatNumber(loan.total_payable)}</span>
                      </td>
                      <td>
                        <span className="colored-value pay-term">
                          ₱{formatNumber(loan.payment_per_period)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <td colSpan="8" className="text-center py-4">
                    <center>No Loan Available</center>
                  </td>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewLoan;
