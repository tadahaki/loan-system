import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BorrowerPage from "./pages/User-Borrow/BorrowerPage";
import BorrowDashboard from "./pages/User-Borrow/BorrowDashboard";
import ViewLoan from "./pages/User-Borrow/ViewLoan";
import ApplyLoan from "./pages/User-Borrow/ApplyLoan";
import LoanStatus from "./pages/User-Borrow/LoanStatus";
import AdminDashboard from "./pages/Admin-Loan/AdminDashboard";
import LoanApplication from "./pages/Admin-Loan/LoanApplication";
import AdminLoginForm from "./pages/Admin-Loan/AdminLoginForm";
import LoanConfiguration from "./pages/Admin-Loan/LoanConfiguration";
import RepaymentSchedule from "./pages/User-Borrow/RepaymentSchedule";
import Repayment from "./pages/User-Borrow/Repayment";
import RepaymentAdmin from "./pages/Admin-Loan/RepaymentAdmin";
import ViewAllLoan from "./pages/Admin-Loan/ViewAllLoan";


function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<BorrowerPage />} />
          <Route path="/borrow-dashboard" element={<BorrowDashboard />} />
          <Route path="/view-loan" element={< ViewLoan/>} />
          <Route path="/apply-loan" element={< ApplyLoan  />} />
          <Route path="/loan-status" element={<LoanStatus />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/loan-application" element={<LoanApplication />} />
          <Route path="/Admin" element={< AdminLoginForm/>} />
          <Route path="/loan-configuration" element={< LoanConfiguration/>} />
          <Route path="/repayment-schedule" element={< RepaymentSchedule />} />
          <Route path="/repayment" element={< Repayment/>} />
          <Route path="/repayment-admin" element={< RepaymentAdmin />} />
          <Route path="/view-all" element={< ViewAllLoan />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
