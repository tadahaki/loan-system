import React, { useState } from "react";
import Sidebar from "../../components/Sidebar";
import "../../assets/style/ApplyLoan.css";
import {
  FiDollarSign,
  FiCalendar,
  FiClock,
  FiFileText,
  FiCheckCircle,
} from "react-icons/fi";
import axios from "axios";

function ApplyLoan() {
  const [formData, setFormData] = useState({
    loanAmount: "",
    loanPurpose: "",
    loanTerm: "",
    repaymentFrequency: "",
  });

  const [showNotification, setShowNotification] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      await axios.post("http://localhost:8000/api/loans", {
        amount: formData.loanAmount,
        purpose: formData.loanPurpose,
        term: formData.loanTerm,
        repayment_frequency: formData.repaymentFrequency,
        user_id: user.id,
      });

      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);

      setFormData({
        loanAmount: "",
        loanPurpose: "",
        loanTerm: "",
        repaymentFrequency: "",
      });
    } catch (error) {
      console.error("Error submitting loan application:", error);
      alert("Failed to submit loan application. Please try again.");
    }
  };

  return (
    <div className="borrow-dashboard-2">
      <Sidebar />

      {showNotification && (
        <div className="application-notification">
          <FiCheckCircle className="notification-icon" />
          <span>Application Submitted</span>
        </div>
      )}

      <main className="dashboard-content">
        <div className="loan-application-container">
          <div className="loan-header">
            <h1>Loan Application</h1>
            <p>Fill out the form below to apply for a loan</p>
          </div>

          <form className="loan-application-form" onSubmit={handleSubmit}>
            {/* Loan Amount */}
            <div className="form-group">
              <label htmlFor="loanAmount">
                <FiDollarSign className="input-icon" />
                Loan Amount (₱)
              </label>
              <div className="input-with-suffix">
                <input
                  type="number"
                  id="loanAmount"
                  name="loanAmount"
                  placeholder="10,000 - 100,000"
                  min="1000"
                  max="100000"
                  value={formData.loanAmount}
                  onChange={handleChange}
                  required
                />
                <span className="input-suffix"></span>
              </div>
              <div className="input-hint">
                Minimum: ₱1,000 - Maximum: ₱100,000
              </div>
            </div>

            {/* Loan Purpose */}
            <div className="form-group">
              <label htmlFor="loanPurpose">
                <FiFileText className="input-icon" />
                Purpose of Loan
              </label>
              <select
                id="loanPurpose"
                name="loanPurpose"
                value={formData.loanPurpose}
                onChange={handleChange}
                required
              >
                <option value="">Select purpose</option>
                <option value="Personal">Personal</option>
                <option value="Medical">Medical</option>
                <option value="Education">Education</option>
                <option value="Business">Business</option>
                <option value="Emergency">Emergency</option>
                <option value="Others">Others</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group half-width">
                <label htmlFor="loanTerm">
                  <FiCalendar className="input-icon" />
                  Loan Term
                </label>
                <select
                  id="loanTerm"
                  name="loanTerm"
                  value={formData.loanTerm}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select term</option>
                  <option value="3">3 months</option>
                  <option value="6">6 months</option>
                  <option value="12">12 months</option>
                </select>
              </div>

              <div className="form-group half-width">
                <label htmlFor="repaymentFrequency">
                  <FiClock className="input-icon" />
                  Repayment Schedule
                </label>
                <select
                  id="repaymentFrequency"
                  name="repaymentFrequency"
                  value={formData.repaymentFrequency}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select frequency</option>
                  <option value="weekly">Weekly</option>
                  <option value="bi-weekly">Bi-weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-button">
                Submit Application
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default ApplyLoan;
