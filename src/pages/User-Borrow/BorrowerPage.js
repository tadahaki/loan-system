import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerBorrower, loginBorrower } from "../../api/BorrowPageApi";
import "../../assets/style/BorrowerPage.css";

function BorrowerPage() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    gender: "",
    age: "",
    email: "",
    address: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const toggleLogin = () => {
    setIsLoginOpen(!isLoginOpen);
    if (isRegisterOpen) setIsRegisterOpen(false);
    setErrors({});
  };

  const toggleRegister = () => {
    setIsRegisterOpen(!isRegisterOpen);
    if (isLoginOpen) setIsLoginOpen(false);
    setCurrentStep(1);
    setErrors({});
  };

  const handleRegisterChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleLoginChange = (e) => {
    const { id, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const validateRegister = () => {
    const newErrors = {};
    if (currentStep === 1) {
      if (!formData.firstName) newErrors.firstName = "";
      if (!formData.lastName) newErrors.lastName = "";
      if (!formData.gender) newErrors.gender = "";
    } else if (currentStep === 2) {
      if (!formData.age) newErrors.age = "";
      if (!formData.email) newErrors.email = "";
      else if (!/\S+@\S+\.\S+/.test(formData.email))
        newErrors.email = "Email invalid";
      if (!formData.address) newErrors.address = "";
    } else if (currentStep === 3) {
      if (!formData.username) newErrors.username = "";
      if (!formData.password) newErrors.password = "";
      else if (formData.password.length < 6)
        newErrors.password = "Password must be at least 6 characters";
      if (formData.password !== formData.confirmPassword)
        newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!validateRegister()) return;

    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
      return;
    }

    try {
      await registerBorrower(formData);
      // Instead of navigating to dashboard, show success and open login
      setIsRegisterOpen(false);
      setIsLoginOpen(true);
      setFormData({
        // Reset form data
        firstName: "",
        lastName: "",
        gender: "",
        age: "",
        email: "",
        address: "",
        username: "",
        password: "",
        confirmPassword: "",
      });
      setCurrentStep(1); // Reset steps
    } catch (error) {
      setErrors({ api: error.message });
    }
  };

  const handleLoginSubmit = async (e) => {
  e.preventDefault();
  try {
    const data = await loginBorrower(loginData);
    // Store the entire user object in localStorage
    localStorage.setItem("user", JSON.stringify(data.user));
    // Also store userId separately for easy access
    localStorage.setItem("userId", data.user.id);
    navigate("/borrow-dashboard");
  } catch (error) {
    setErrors({ api: error.message });
  }
};

  return (
    <div className="borrower-app">
      {/* Glassmorphism Header */}
      <header className="app-header">
        <div className="logo-container">
          <span className="logo-icon">💸</span>
          <h1 className="logo-text">Touchbase</h1>
        </div>

        <nav className="auth-nav">
          <button className="nav-btn login-btn" onClick={toggleLogin}>
            Sign In
          </button>
          <button className="nav-btn register-btn" onClick={toggleRegister}>
            Get Started
          </button>
        </nav>
      </header>

      {/* Hero Section with Gradient */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-tag">SMART BANKING</div>
          <h2 className="hero-title">
            Financial Freedom <br />
            <span className="highlight">Simplified</span>
          </h2>
          <p className="hero-description">
            Experience next-gen loan management with instant approvals,
            competitive rates, and flexible repayment options.
          </p>
          <div className="hero-cta">
            <button className="cta-primary" onClick={toggleRegister}>
              Apply Now
            </button>
            <button className="cta-secondary" onClick={toggleLogin}>
              Learn More →
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="card-visual">
            <div className="hero-visual">
              <img
                src={require("../../assets/logo/loan.webp")}
                alt="Digital payments illustration"
                className="hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="features-section">
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon lightning">⚡</div>
            <h4>Quick Approval</h4>
            <p>
              Our automated system processes applications faster than
              traditional banks.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon rates">📉</div>
            <h4>Competitive Rates</h4>
            <p>
              Choose from flexible interest options that suit your repayment
              capability
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon security">🛡️</div>
            <h4>Secure Platform</h4>
            <p>Your data is protected with bank-level security measures.</p>
          </div>
        </div>
      </section>

      {isLoginOpen && (
        <div className="modal-container">
          <div className="auth-modal">
            <button className="modal-close" onClick={toggleLogin}>
              &times;
            </button>
            <div className="modal-header">
              <h3>Welcome Back</h3>
              <p className="modal-subtitle">Sign in to your account!</p>
            </div>
            <form className="auth-form" onSubmit={handleLoginSubmit}>
              <div className="input-group floating">
                <input
                  type="text"
                  id="username"
                  className="modern-input"
                  placeholder=" "
                  autoComplete="username"
                  value={loginData.username}
                  onChange={handleLoginChange}
                />
                <label htmlFor="username" className="floating-label">
                  Username
                </label>
              </div>

              <div className="input-group floating">
                <input
                  type="password"
                  id="password"
                  className="modern-input"
                  placeholder=" "
                  autoComplete="current-password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                />
                <label htmlFor="password" className="floating-label">
                  Password
                </label>
              </div>

              {errors.api && <div className="error-message">{errors.api}</div>}

              <button type="submit" className="auth-submit">
                <span>Sign In</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12H19M19 12L12 5M19 12L12 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className="auth-footer">
                Don't have an account?{" "}
                <span onClick={toggleRegister}>Sign up</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {isRegisterOpen && (
        <div className="modal-container">
          <div className="auth-modal">
            <button className="modal-close" onClick={toggleRegister}>
              &times;
            </button>
            <div className="modal-header">
              <h3>Join Touchbase</h3>
              <p className="modal-subtitle">Create your account in seconds</p>
              <div className="progress-steps">
                <div className={`step ${currentStep === 1 ? "active" : ""}`}>
                  1
                </div>
                <div className={`step ${currentStep === 2 ? "active" : ""}`}>
                  2
                </div>
                <div className={`step ${currentStep === 3 ? "active" : ""}`}>
                  3
                </div>
              </div>
            </div>

            <form className="auth-form" onSubmit={handleRegisterSubmit}>
              {/* Step 1: Personal Info */}
              {currentStep === 1 && (
                <div className="form-step">
                  <div className="form-row">
                    <div className="input-group floating half-width">
                      <input
                        type="text"
                        id="firstName"
                        className="modern-input"
                        placeholder=" "
                        autoComplete="given-name"
                        value={formData.firstName}
                        onChange={handleRegisterChange}
                      />
                      <label htmlFor="firstName" className="floating-label">
                        First Name
                      </label>
                      {errors.firstName && (
                        <span className="error-text">{errors.firstName}</span>
                      )}
                    </div>

                    <div className="input-group floating half-width">
                      <input
                        type="text"
                        id="lastName"
                        className="modern-input"
                        placeholder=" "
                        autoComplete="family-name"
                        value={formData.lastName}
                        onChange={handleRegisterChange}
                      />
                      <label htmlFor="lastName" className="floating-label">
                        Last Name
                      </label>
                      {errors.lastName && (
                        <span className="error-text">{errors.lastName}</span>
                      )}
                    </div>
                  </div>

                  <div className="input-group floating">
                    <input
                      type="text"
                      id="gender"
                      className="modern-input"
                      placeholder=" "
                      autoComplete="gender"
                      list="genderOptions"
                      value={formData.gender}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="gender" className="floating-label">
                      Gender
                    </label>
                    <datalist id="genderOptions">
                      <option value="Male" />
                      <option value="Female" />
                    </datalist>
                    {errors.gender && (
                      <span className="error-text">{errors.gender}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Contact Info */}
              {currentStep === 2 && (
                <div className="form-step">
                  <div className="input-group floating half-width">
                    <input
                      type="number"
                      id="age"
                      className="modern-input"
                      placeholder=" "
                      min="18"
                      max="100"
                      value={formData.age}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="age" className="floating-label">
                      Age
                    </label>
                    {errors.age && (
                      <span className="error-text">{errors.age}</span>
                    )}
                  </div>

                  <div className="input-group floating">
                    <input
                      type="email"
                      id="email"
                      className="modern-input"
                      placeholder=" "
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="email" className="floating-label">
                      Email Address
                    </label>
                    {errors.email && (
                      <span className="error-text">{errors.email}</span>
                    )}
                  </div>

                  <div className="input-group floating">
                    <input
                      type="text"
                      id="address"
                      className="modern-input"
                      placeholder=" "
                      autoComplete="street-address"
                      value={formData.address}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="address" className="floating-label">
                      Address
                    </label>
                    {errors.address && (
                      <span className="error-text">{errors.address}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Account Credentials */}
              {currentStep === 3 && (
                <div className="form-step">
                  <div className="input-group floating">
                    <input
                      type="text"
                      id="username"
                      className="modern-input"
                      placeholder=" "
                      autoComplete="username"
                      value={formData.username}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="username" className="floating-label">
                      Username
                    </label>
                    {errors.username && (
                      <span className="error-text">{errors.username}</span>
                    )}
                  </div>

                  <div className="input-group floating">
                    <input
                      type="password"
                      id="password"
                      className="modern-input"
                      placeholder=" "
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="password" className="floating-label">
                      Password
                    </label>
                    {errors.password && (
                      <span className="error-text">{errors.password}</span>
                    )}
                  </div>

                  <div className="input-group floating">
                    <input
                      type="password"
                      id="confirmPassword"
                      className="modern-input"
                      placeholder=" "
                      autoComplete="new-password"
                      value={formData.confirmPassword}
                      onChange={handleRegisterChange}
                    />
                    <label htmlFor="confirmPassword" className="floating-label">
                      Confirm Password
                    </label>
                    {errors.confirmPassword && (
                      <span className="error-text">
                        {errors.confirmPassword}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {errors.api && <div className="error-message">{errors.api}</div>}

              <div className="form-navigation">
                {currentStep > 1 && (
                  <button
                    type="button"
                    className="nav-btn prev-btn"
                    onClick={() => setCurrentStep(currentStep - 1)}
                  >
                    Back
                  </button>
                )}

                {currentStep < 3 ? (
                  <button
                    type="button"
                    className="nav-btn next-btn"
                    onClick={() => {
                      if (validateRegister()) {
                        setCurrentStep(currentStep + 1);
                      }
                    }}
                  >
                    Continue
                  </button>
                ) : (
                  <button type="submit" className="auth-submit">
                    <span>Create Account</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 12H19M19 12L12 5M19 12L12 19"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
              </div>

              <div className="auth-footer">
                Already have an account?{" "}
                <span onClick={toggleLogin}>Sign in</span>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BorrowerPage;
