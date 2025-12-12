import React, { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import "../../assets/style/RepaymentAdmin.css";
import axios from "axios";
import { FiXCircle, FiCheckCircle } from "react-icons/fi";

function RepaymentAdmin() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [repaymentHistory, setRepaymentHistory] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationPayment, setVerificationPayment] = useState(null);

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  useEffect(() => {
    const fetchConfiguredLoans = async () => {
      try {
        const response = await axios.get("http://localhost:8000/api/loans", {
          params: {
            configured: true,
          },
        });
        setLoans(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching configured loans:", error);
        setLoading(false);
      }
    };

    fetchConfiguredLoans();
  }, []);

  const handleViewDetails = async (loan) => {
    try {
      setSelectedLoan(loan);
      const historyResponse = await axios.get(
        `http://localhost:8000/api/loans/${loan.id}/payments`
      );
      setRepaymentHistory(historyResponse.data);
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching repayment history:", error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const generateRepaymentSchedule = (loan) => {
    if (!loan) return [];

    try {
      const getDaysBetweenPayments = (frequency) => {
        switch (frequency) {
          case "weekly":
            return 7;
          case "bi-weekly":
            return 14;
          case "monthly":
            return 30;
          default:
            return 30;
        }
      };

      const daysBetweenPayments = getDaysBetweenPayments(
        loan.repayment_frequency
      );
      const term = loan.term || 12;
      const amount = loan.amount || 0;
      const interestRate = loan.interest_rate || 0;

      const monthlyInterest = (amount * (interestRate / 100)) / 12;
      const monthlyPayment = amount / term + monthlyInterest;

      let paymentAmount;
      let numberOfPayments;

      switch (loan.repayment_frequency) {
        case "weekly":
          numberOfPayments = Math.ceil(term * 4.33);
          paymentAmount =
            (amount + amount * (interestRate / 100) * (term / 12)) /
            numberOfPayments;
          break;
        case "bi-weekly":
          numberOfPayments = Math.ceil(term * 2.17);
          paymentAmount =
            (amount + amount * (interestRate / 100) * (term / 12)) /
            numberOfPayments;
          break;
        case "monthly":
        default:
          numberOfPayments = term;
          paymentAmount = monthlyPayment;
      }

      const schedule = [];


      for (let i = 1; i <= numberOfPayments; i++) {
        const dueDate = new Date(loan.created_at || new Date());
        dueDate.setDate(dueDate.getDate() + i * daysBetweenPayments);

        const payment = repaymentHistory.find(
          (p) => p.installment_number === i
        );

        let durationLabel;
        switch (loan.repayment_frequency) {
          case "weekly":
            durationLabel = `Week ${i}`;
            break;
          case "bi-weekly":
            durationLabel = `Bi-Week ${i}`;
            break;
          case "monthly":
          default:
            durationLabel = `Month ${i}`;
        }

        schedule.push({
          duration: durationLabel,
          dueDate: dueDate.toISOString().split("T")[0],
          amountDue: paymentAmount.toFixed(2),
          status: payment
            ? payment.status === "Completed"
              ? "Paid"
              : payment.status === "Rejected"
              ? "Rejected"
              : "Verification"
            : "Unpaid",
          paymentDate: payment ? payment.created_at : null,
          paymentMethod: payment?.payment_method || null,
          paymentId: payment?.id || null,
          screenshot: payment?.screenshot || null,
        });
      }

      return schedule;
    } catch (error) {
      console.error("Error generating repayment schedule:", error);
      return [];
    }
  };

  const handleViewPayment = (payment) => {
    setVerificationPayment(payment);
    setShowVerificationModal(true);
  };

  const handleVerifyPayment = async (status) => {
    try {
      const response = await axios.put(
        `http://localhost:8000/api/payments/${verificationPayment.paymentId}/status`,
        { status: status === "Completed" ? "Completed" : "Rejected" }
      );

      if (response.data.success) {
        const historyResponse = await axios.get(
          `http://localhost:8000/api/loans/${selectedLoan.id}/payments`
        );
        setRepaymentHistory(historyResponse.data);

        showNotification(
          `Payment ${
            status === "Completed" ? "approved" : "rejected"
          } successfully!`,
          "success"
        );

        setShowVerificationModal(false);
        setVerificationPayment(null);
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
      showNotification("Failed to update payment status", "error");
    }
  };

  const updatePaymentStatus = async (status) => {
    try {
      const response = await axios.put(
        `http://localhost:8000/api/payments/${selectedPayment.id}/status`,
        { status }
      );

      if (response.data.success) {
        const historyResponse = await axios.get(
          `http://localhost:8000/api/loans/${selectedLoan.id}/payments`
        );
        setRepaymentHistory(historyResponse.data);
        setSelectedPayment(null);

        showNotification(
          `Payment ${
            status === "Completed" ? "approved" : "rejected"
          } successfully!`,
          "success"
        );
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
      showNotification("Failed to update payment status", "error");
    }
  };

  const formatNumber = (num) => {
    const number = parseFloat(num) || 0;
    return number.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const showNotification = (message, type) => {
    setNotification({
      show: true,
      message,
      type,
    });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, show: false }));
    }, 3000);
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
            <h1 className="glass-title">Repayment Monitoring Management</h1>
            <p className="glass-subtitle">View and manage user repayments</p>
          </div>
          <div className="glass-controls">
            <div className="glass-search-container">
              <svg className="glass-search-icon" viewBox="0 0 24 24">
                <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input
                type="text"
                placeholder="Search users..."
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
                  <th className="fixed-col" style={{ minWidth: "180px" }}>
                    Full Name
                  </th>
                  <th>Loan Amount</th>
                  <th>Interest Rate</th>
                  <th>Term (months)</th>
                  <th>Repayment Schedule</th>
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
                ) : loans.length > 0 ? (
                  loans.map((loan) => (
                    <tr key={loan.id}>
                      <td
                        className="glass-accent fixed-col"
                        style={{ whiteSpace: "nowrap" }}
                      >
                        <div className="name-container">
                          {loan.user
                            ? `${loan.user.firstName} ${loan.user.lastName}`
                            : "N/A"}
                        </div>
                      </td>
                      <td className="amount-due">
                        ₱{formatNumber(loan.amount)}
                      </td>
                      <td>
                        <span className="glass-interest-rate">
                          {loan.interest_rate || "0"}%
                        </span>
                      </td>
                      <td className="glass-term">{loan.term || "N/A"}</td>
                      <td className="glass-schedule">
                        {loan.repayment_frequency === "weekly"
                          ? "Weekly"
                          : loan.repayment_frequency === "bi-weekly"
                          ? "Bi-weekly"
                          : loan.repayment_frequency === "monthly"
                          ? "Monthly"
                          : loan.repayment_frequency}
                      </td>
                      <td>
                        <div className="glass-actions">
                          <button
                            className="glass-action-btn view"
                            title="View Repayment Details"
                            onClick={() => handleViewDetails(loan)}
                          >
                            <svg className="glass-icon" viewBox="0 0 24 24">
                              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-4">
                      No configured loans found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>


        {showModal && (
          <div className="repayment-admin-modal-overlay">
            <div className="repayment-admin-modal">
              <div className="repayment-admin-modal-header">
                <h3>Repayment Summary</h3>
                <button
                  className="repayment-admin-modal-close-btn"
                  onClick={() => setShowModal(false)}
                >
                  &times;
                </button>
              </div>

              <div className="repayment-admin-modal-body">
                <div className="repayment-admin-loan-summary">
                  <div className="repayment-admin-summary-item">
                    <span>Borrower:</span>
                    <strong>
                      {selectedLoan?.user?.firstName}{" "}
                      {selectedLoan?.user?.lastName}
                    </strong>
                  </div>
                  <div className="repayment-admin-summary-item">
                    <span>Loan Amount:</span>
                    <strong>
                      ₱{selectedLoan?.amount?.toLocaleString() || "0.00"}
                    </strong>
                  </div>
                  <div className="repayment-admin-summary-item">
                    <span>Interest Rate:</span>
                    <strong>{selectedLoan?.interest_rate || "0"}%</strong>
                  </div>
                  <div className="repayment-admin-summary-item">
                    <span>Term:</span>
                    <strong>{selectedLoan?.term || "0"} months</strong>
                  </div>
                </div>

                <div
                  className="glass-table-wrapper"
                  style={{ marginTop: "1.5rem" }}
                >
                  <div className="glass-table-responsive">
                    <table className="glass-table">
                      <thead>
                        <tr>
                          <th>Period</th>
                          <th>Due Date</th>
                          <th>Amount Due</th>
                          <th>Status</th>
                          <th>Payment Date</th>
                          <th>Payment Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generateRepaymentSchedule(selectedLoan).map(
                          (payment, index) => (
                            <tr key={index}>
                              <td className="glass-accent">
                                {payment.duration}
                              </td>
                              <td className="glass-date">
                                {formatDate(payment.dueDate)}
                              </td>

                              <td className="amount-due">
                                ₱{formatNumber(payment.amountDue)}
                              </td>
                              <td>
                                <div
                                  className={`repayment-status ${
                                    payment.status === "Paid"
                                      ? "paid"
                                      : payment.status === "Unpaid"
                                      ? "unpaid"
                                      : "verification"
                                  }`}
                                >
                                  <span className="status-text">
                                    {payment.status}
                                  </span>
                                  {payment.status === "Paid" && (
                                    <span className="status-icon">✓</span>
                                  )}
                                  {payment.status === "Verification" && (
                                    <span className="status-icon">!</span>
                                  )}
                                </div>
                              </td>
                              <td className="glass-date">
                                {formatDate(payment.paymentDate)}
                              </td>

                              <td>
                                {payment.paymentMethod === "GCash" ? (
                                  payment.status === "Verification" ? (
                                    <button
                                      className="verify-button"
                                      onClick={() => handleViewPayment(payment)}
                                    >
                                      <span className="verify-icon">🔍</span>
                                    </button>
                                  ) : (
                                    "GCash"
                                  )
                                ) : payment.paymentMethod ? (
                                  payment.paymentMethod
                                ) : (
                                  "-"
                                )}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedPayment && (
        <div className="payment-verification-modal">
          <div className="payment-verification-content">
            <h3>Payment Verification</h3>
            {selectedPayment.screenshot_path && (
              <div className="screenshot-container">
                <img
                  src={`http://localhost:8000/storage/${selectedPayment.screenshot_path}`}
                  alt="Payment Screenshot"
                />
              </div>
            )}
            <div className="payment-details">
              <p>
                <strong>Amount:</strong> ₱{selectedPayment.amount}
              </p>
              <p>
                <strong>Method:</strong> {selectedPayment.paymentMethod}
              </p>
              <p>
                <strong>Status:</strong> {selectedPayment.status}
              </p>
            </div>
            <div className="verification-actions">
              <button
                className="btn btn-success"
                onClick={() => updatePaymentStatus("Paid")}
              >
                Approve
              </button>
              <button
                className="btn btn-danger"
                onClick={() => updatePaymentStatus("Rejected")}
              >
                Reject
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedPayment(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showVerificationModal && verificationPayment && (
        <div className="verification-modal-overlay">
          <div className="verification-modal-container">
            <div className="verification-modal">
              <div className="verification-modal-header">
                <div className="verification-title-container">
                  <div className="verification-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z"
                        fill="#4F46E5"
                      />
                      <path
                        d="M12 7C11.45 7 11 7.45 11 8V12C11 12.55 11.45 13 12 13C12.55 13 13 12.55 13 12V8C13 7.45 12.55 7 12 7ZM11 15C11 14.45 11.45 14 12 14C12.55 14 13 14.45 13 15C13 15.55 12.55 16 12 16C11.45 16 11 15.55 11 15Z"
                        fill="#4F46E5"
                      />
                    </svg>
                  </div>
                  <h3>Payment Verification Required</h3>
                </div>
                <button
                  className="verification-modal-close"
                  onClick={() => {
                    setShowVerificationModal(false);
                    setVerificationPayment(null);
                  }}
                >
                  &times;
                </button>
              </div>

              <div className="verification-modal-body">
                <div className="verification-details-card">
                  <div className="verification-detail-item">
                    <span className="detail-label">Payment Amount:</span>
                    <span className="detail-value">
                      ₱{verificationPayment.amountDue}
                    </span>
                  </div>
                  <div className="verification-detail-item">
                    <span className="detail-label">Payment Method:</span>
                    <span className="detail-value">GCash</span>
                  </div>
                  <div className="verification-detail-item">
                    <span className="detail-label">Installment:</span>
                    <span className="detail-value">
                      {verificationPayment.duration}
                    </span>
                  </div>
                </div>

                {verificationPayment.screenshot && (
                  <div className="screenshot-verification-container">
                    <div className="screenshot-header">
                      <span>Payment Proof</span>
                      <button
                        className="zoom-button"
                        onClick={() =>
                          window.open(
                            `http://localhost:8000/storage/${verificationPayment.screenshot}`,
                            "_blank"
                          )
                        }
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M15 3H21V9"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9 21H3V15"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M21 3L14 10"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M3 21L10 14"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Zoom
                      </button>
                    </div>
                    <div className="screenshot-wrapper">
                      <img
                        src={`http://localhost:8000/storage/${verificationPayment.screenshot}`}
                        alt="Payment Screenshot"
                        className="verification-screenshot"
                      />
                    </div>
                  </div>
                )}

                <div className="verification-instructions">
                  <h4>Verification Instructions</h4>
                  <ol>
                    <li>Check the payment proof matches the amount due</li>
                    <li>Verify the payment details with the GCash reference</li>
                    <li>Confirm the payment date is within the due period</li>
                  </ol>
                </div>
              </div>

              <div className="verification-modal-footer">
                <div className="verification-actions">
                  <button
                    className="verification-reject-btn"
                    onClick={() => handleVerifyPayment("Rejected")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M18 6L6 18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M6 6L18 18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Reject Payment
                  </button>
                  <button
                    className="verification-confirm-btn"
                    onClick={() => handleVerifyPayment("Completed")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M20 6L9 17L4 12"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Confirm Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RepaymentAdmin;
