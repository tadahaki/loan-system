import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "../../components/Sidebar";
import "../../assets/style/Repayment.css";
import axios from "axios";
import gcashLogo from "../../assets/logo/gcash2.png";
import cashLogo from "../../assets/logo/cash1.png";
import cardLogo from "../../assets/logo/card1.png";
import qrcode from "../../assets/logo/qrcode.png";

import { FiXCircle, FiCheckCircle } from "react-icons/fi";

function Repayment() {
  const [repaymentSchedule, setRepaymentSchedule] = useState([]);
  const [, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [loanId, setLoanId] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [, setSelectedPayment] = useState(null);
  const [currentInstallment, setCurrentInstallment] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [showCashPaymentForm, setShowCashPaymentForm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [, setSuccessMessage] = useState("");
  const [showGcashModal, setShowGcashModal] = useState(false);
  const [screenshot, setScreenshot] = useState(null);
  const [, setScreenshotPreview] = useState(null);

  const findNextUnpaidInstallment = () => {
    const unpaidInstallments = repaymentSchedule.filter(
      (payment) => payment.status !== "Paid"
    );
    return unpaidInstallments.length > 0
      ? unpaidInstallments[0].installment
      : null;
  };

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  const fetchRepaymentSchedule = useCallback(async (loanId) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/loans/${loanId}/schedule`
      );
      setRepaymentSchedule(response.data);
    } catch (error) {
      console.error("Error fetching repayment schedule:", error);
    }
  }, []);

  const fetchActiveLoan = useCallback(
    async (userId) => {
      try {
        const response = await axios.get(
          `http://localhost:8000/api/loans/user/${userId}/details`
        );
        if (response.data.length > 0) {
          const activeLoan = response.data[0];
          setLoanId(activeLoan.id);
          fetchRepaymentSchedule(activeLoan.id);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching active loan:", error);
        setLoading(false);
      }
    },
    [fetchRepaymentSchedule]
  );

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (userData) {
      setUserId(userData.id);
      fetchActiveLoan(userData.id);
    }
  }, [fetchActiveLoan]);

  const formatCurrency = (value) => {
    const number =
      typeof value === "string"
        ? parseFloat(value.replace(/[^0-9.-]+/g, ""))
        : Number(value);

    return `₱${
      isNaN(number)
        ? "0.00"
        : number.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
    }`;
  };

  const handlePayClick = (installment) => {
    const payment = repaymentSchedule.find(
      (p) => p.installment === installment
    );
    if (payment && payment.status === "Paid") {
      const nextUnpaid = findNextUnpaidInstallment();
      if (nextUnpaid) {
        setCurrentInstallment(nextUnpaid);
        setShowPaymentModal(true);
        return;
      }
    }
    setCurrentInstallment(installment);
    setShowPaymentModal(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handlePaymentMethodSelect = (method) => {
    setSelectedPayment(method);
    if (method === "Cash") {
      setShowCashPaymentForm(true);
    } else if (method === "GCash") {
      setShowGcashModal(true);
      setErrorMessage("");
      setSuccessMessage("");
    } else {
      setErrorMessage("Only GCash and cash payments are currently supported");
      setTimeout(() => setErrorMessage(""), 5000);
      setShowPaymentModal(false);
      setSelectedPayment(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGcashPaymentSubmit = async () => {
    if (!screenshot) {
      setNotification({
        show: true,
        message: "Please upload a payment screenshot",
        type: "error",
      });
      setTimeout(() => setNotification({ ...notification, show: false }), 5000);
      return;
    }

    const formData = new FormData();
    formData.append("loan_id", loanId);
    formData.append("user_id", userId);
    formData.append("installment_number", currentInstallment);
    formData.append(
      "amount",
      repaymentSchedule.find((p) => p.installment === currentInstallment)
        .amountDue
    );
    formData.append("payment_method", "GCash");
    formData.append("screenshot", screenshot);

    try {
      const response = await axios.post(
        "http://localhost:8000/api/payments/process",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        setNotification({
          show: true,
          message: "Payment Verification!",
          type: "success",
        });
        setTimeout(
          () => setNotification({ ...notification, show: false }),
          5000
        );

        fetchRepaymentSchedule(loanId);
        setShowGcashModal(false);
        setShowPaymentModal(false);
        setSelectedPayment(null);
        setScreenshot(null);
        setScreenshotPreview(null);
      }
    } catch (error) {
      console.error("Payment error:", error);
      setNotification({
        show: true,
        message: error.response?.data?.message || "Payment processing failed",
        type: "error",
      });
      setTimeout(() => setNotification({ ...notification, show: false }), 5000);
    }
  };

  const handleCashPaymentSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const installmentData = repaymentSchedule.find(
      (p) => p.installment === currentInstallment
    );

    if (!installmentData) {
      setNotification({
        show: true,
        message: "Installment not found",
        type: "error",
      });
      setTimeout(() => setNotification({ ...notification, show: false }), 5000);
      return;
    }

    const requiredAmount = parseFloat(installmentData.totalOverdue);
    const paidAmount = parseFloat(paymentAmount);

    if (paidAmount < requiredAmount) {
      setNotification({
        show: true,
        message: `Please pay at least ${formatCurrency(requiredAmount)}`,
        type: "error",
      });
      setTimeout(() => setNotification({ ...notification, show: false }), 5000);
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8000/api/payments/process",
        {
          loan_id: loanId,
          user_id: userId,
          installment_number: currentInstallment,
          amount: paidAmount,
          payment_method: "Cash",
        }
      );

      if (response.data.success) {
        setNotification({
          show: true,
          message: "Payment completed successfully!",
          type: "success",
        });
        setTimeout(
          () => setNotification({ ...notification, show: false }),
          5000
        );

        fetchRepaymentSchedule(loanId);
        setShowCashPaymentForm(false);
        setShowPaymentModal(false);
        setSelectedPayment(null);
        setPaymentAmount("");
      }
    } catch (error) {
      console.error("Payment error:", error);
      setNotification({
        show: true,
        message: error.response?.data?.message || "Payment processing failed",
        type: "error",
      });
      setTimeout(() => setNotification({ ...notification, show: false }), 5000);
    }
  };

  const getPaymentAmount = () => {
    const payment = repaymentSchedule.find(
      (p) => p.installment === currentInstallment
    );
    if (!payment) return "₱0.00";

    const { totalOverdue } = calculateOverdueAmounts(payment);

    return payment.status === "Overdue"
      ? formatCurrency(totalOverdue)
      : formatCurrency(payment.amountDue);
  };

  const calculateOverdueAmounts = (payment) => {
    const overduePenalty = payment.amountDue * 0.03;
    const totalOverdue = payment.amountDue + overduePenalty;

    return {
      overduePenalty,
      totalOverdue,
    };
  };

  const calculateDisplayValues = (payment) => {
    const amountDue =
      typeof payment.amountDue === "string"
        ? parseFloat(payment.amountDue.replace(/[^0-9.-]+/g, ""))
        : payment.amountDue;

    const overduePenalty = amountDue * 0.03;
    const totalOverdue = amountDue + overduePenalty;

    return {
      overduePenalty,
      totalOverdue,
    };
  };
  return (
    <div className="borrow-dashboard-ll">
      <Sidebar />

      <div
        className={`notification-container ${notification.show ? "show" : ""}`}
      >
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
      </div>

      <div className="glass-loan-container">
        <div className="glass-header">
          <div>
            <h1 className="glass-title">Repayment</h1>
            <p className="glass-subtitle">
              Make payments and view overdue amounts
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="alert alert-error">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="stroke-current shrink-0 h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="glass-table-wrapper">
          <div className="glass-table-responsive">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Due Date</th>
                  <th>Amount Due</th>
                  <th>Interest Rate</th>
                  <th>Status</th>
                  <th>Overdue Penalty (3%)</th>
                  <th>Total Overdue</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {repaymentSchedule.length > 0 ? (
                  repaymentSchedule.map((payment, index) => {
                    const { overduePenalty, totalOverdue } =
                      calculateDisplayValues(payment);

                    const nextUnpaidIndex = repaymentSchedule.findIndex(
                      (p) => p.status !== "Paid"
                    );
                    const isNextUnpaid =
                      nextUnpaidIndex === index && payment.status !== "Paid";

                    return (
                      <tr
                        key={index}
                        className={`${
                          payment.status === "Paid" ? "paid-row" : ""
                        } ${isNextUnpaid ? "next-unpaid" : ""}`}
                      >
                        <td className="glass-accent">
                          {payment.installment}
                          {payment.status === "Paid" && (
                            <span className="paid-badge"></span>
                          )}
                        </td>
                        <td className="glass-date">
                          {new Date(payment.dueDate).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </td>
                        <td className="amount-due">
                          {formatCurrency(payment.amountDue)}
                        </td>
                        <td>{payment.interestRate}</td>
                        <td>
                          <div
                            className={`glass-status ${
                              payment.status.toLowerCase() === "paid"
                                ? "approved"
                                : payment.status.toLowerCase() === "overdue"
                                ? "rejected"
                                : "pending"
                            }`}
                          >
                            <span>{payment.status}</span>
                          </div>
                        </td>

                        <td>{formatCurrency(overduePenalty)}</td>
                        <td>{formatCurrency(totalOverdue)}</td>

                        <td>
                          <div className="glass-actions">
                            {payment.status === "Paid" ? (
                              <button
                                className="glass-action-btn check"
                                title="Paid"
                                disabled
                              >
                                <svg className="glass-icon" viewBox="0 0 24 24">
                                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                                </svg>
                              </button>
                            ) : (
                              <button
                                className={`glass-action-btn pay ${
                                  isNextUnpaid ? "next-pay" : ""
                                }`}
                                title={isNextUnpaid ? "Pay Now" : "Pay Later"}
                                disabled={!isNextUnpaid}
                                onClick={() =>
                                  handlePayClick(payment.installment)
                                }
                              >
                                <svg className="glass-icon" viewBox="0 0 24 24">
                                  <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <center>No repayment schedule available</center>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">
            {!showCashPaymentForm ? (
              <>
                <div className="payment-modal-header">
                  <h3>Payment Details</h3>
                  <button
                    className="payment-modal-close"
                    onClick={() => setShowPaymentModal(false)}
                  >
                    &times;
                  </button>
                </div>
                <div className="payment-modal-body">
                  <div className="payment-info-card">
                    <div className="payment-info-row">
                      <span className="payment-info-label">Due Date:</span>
                      <span className="payment-info-value">
                        {new Date(
                          repaymentSchedule.find(
                            (p) => p.installment === currentInstallment
                          )?.dueDate || new Date()
                        ).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="payment-info-row">
                      <span className="payment-info-label">Amount:</span>
                      <span className="payment-info-value amount">
                        {getPaymentAmount()}
                      </span>
                    </div>
                  </div>

                  <div className="payment-method-selection">
                    <h4 className="payment-method-title">
                      Select Payment Method
                    </h4>
                    <div className="payment-methods">
                      <button
                        className="payment-method gcash"
                        onClick={() => handlePaymentMethodSelect("GCash")}
                      >
                        <div className="payment-method-content">
                          <img
                            src={gcashLogo}
                            alt="GCash"
                            className="payment-method-logo"
                          />
                          <span>GCash</span>
                        </div>
                        <div className="payment-method-checkmark">✓</div>
                      </button>

                      <button
                        className="payment-method cash"
                        onClick={() => handlePaymentMethodSelect("Cash")}
                      >
                        <div className="payment-method-content">
                          <img
                            src={cashLogo}
                            alt="Cash"
                            className="payment-method-logo"
                          />
                          <span>Cash Payment</span>
                        </div>
                        <div className="payment-method-checkmark">✓</div>
                      </button>

                      <button
                        className="payment-method credit-card"
                        onClick={() => handlePaymentMethodSelect("Credit Card")}
                      >
                        <div className="payment-method-content">
                          <img
                            src={cardLogo}
                            alt="Credit Card"
                            className="payment-method-logo"
                          />
                          <span>Credit/Debit Card</span>
                        </div>
                        <div className="payment-method-checkmark">✓</div>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="payment-modal-header">
                  <h3>Cash Payment</h3>
                  <button
                    className="payment-modal-close"
                    onClick={() => {
                      setShowCashPaymentForm(false);
                      setSelectedPayment(null);
                    }}
                  >
                    &times;
                  </button>
                </div>
                <div className="payment-modal-body">
                  <div className="payment-info-card">
                    <div className="payment-info-row">
                      <span className="payment-info-label">Due Date:</span>
                      <span className="payment-info-value">
                        {new Date(
                          repaymentSchedule.find(
                            (p) => p.installment === currentInstallment
                          )?.dueDate || new Date()
                        ).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="payment-info-row">
                      <span className="payment-info-label">Amount Due:</span>
                      <span className="payment-info-value amount">
                        {getPaymentAmount()}
                      </span>
                    </div>
                  </div>

                  <form
                    onSubmit={handleCashPaymentSubmit}
                    className="cash-payment-form"
                  >
                    <div className="form-group">
                      <label htmlFor="paymentAmount">Enter Amount:</label>
                      <input
                        type="number"
                        id="paymentAmount"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        placeholder={getPaymentAmount().replace("₱", "")}
                        step="0.01"
                        min="0"
                        required
                      />
                    </div>
                    <button type="submit" className="pay-now-button">
                      Pay Now
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showGcashModal && (
        <div className="gcash-modal-overlay">
          <div className="gcash-modal">
            <div className="gcash-modal-header">
              <h3>GCash Payment</h3>
              <button
                className="gcash-modal-close"
                onClick={() => {
                  setShowGcashModal(false);
                  setShowPaymentModal(false);
                  setSelectedPayment(null);
                }}
              >
                &times;
              </button>
            </div>
            <div className="gcash-modal-body">
              <div className="gcash-qr-container">
                <p className="gcash-instructions">
                  Scan this QR code to pay with GCash
                </p>
                <img
                  src={qrcode}
                  alt="GCash QR Code"
                  className="gcash-qr-code"
                />
                <p className="gcash-number">09217736931</p>
              </div>

              <div className="gcash-upload-section">
                <label
                  htmlFor="screenshot-upload"
                  className="gcash-upload-label"
                >
                  Upload Payment Screenshot
                </label>
                <input
                  type="file"
                  id="screenshot-upload"
                  accept="image/*"
                  className="gcash-upload-input"
                  onChange={handleFileChange}
                />
                <button
                  className="gcash-submit-btn"
                  onClick={handleGcashPaymentSubmit}
                >
                  Submit Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Repayment;
