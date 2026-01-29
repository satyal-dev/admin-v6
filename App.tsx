
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import SettingsPage from './pages/Settings';
import Customers from './pages/Customers';
import CustomerDetails from './pages/CustomerDetails';
import NewCustomer from './pages/NewCustomer';
import Bookings from './pages/Bookings';
import NewBooking from './pages/NewBooking';
import BookingDetails from './pages/BookingDetails';
import AgreementViewer from './pages/AgreementViewer';
import Invoices from './pages/Invoices';
import NewInvoice from './pages/NewInvoice';
import InvoiceDetails from './pages/InvoiceDetails';
import Messages from './pages/Messages';
import Vehicles from './pages/Vehicles';
import NewVehicle from './pages/NewVehicle';
import VehicleDetails from './pages/VehicleDetails';
import Transactions from './pages/Transactions';
import TransactionDetails from './pages/TransactionDetails';
import LogManualPayment from './pages/LogManualPayment';
import IncidentReports from './pages/IncidentReports';
import NewIncidentReport from './pages/NewIncidentReport';
import IncidentReportDetails from './pages/IncidentReportDetails';
import Notifications from './pages/Notifications';

// Redesigned Auth Pages
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyOTP from './pages/auth/VerifyOTP';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    localStorage.getItem('driveadmin_auth') === 'true'
  );

  const handleLogin = () => {
    localStorage.setItem('driveadmin_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('driveadmin_auth');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <HashRouter>
        <Routes>
          <Route path="/auth/sign-in" element={<SignIn onLogin={handleLogin} />} />
          <Route path="/auth/sign-up" element={<SignUp onLogin={handleLogin} />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/verify-otp" element={<VerifyOTP onVerify={handleLogin} />} />
          <Route path="*" element={<Navigate to="/auth/sign-in" replace />} />
        </Routes>
      </HashRouter>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/agreements/:id/pdf" element={<AgreementViewer />} />
        <Route path="*" element={
          <AppShell onLogout={handleLogout}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/vehicles/new" element={<NewVehicle />} />
              <Route path="/vehicles/:id" element={<VehicleDetails />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/customers/new" element={<NewCustomer />} />
              <Route path="/customers/:id" element={<CustomerDetails />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/bookings/new" element={<NewBooking />} />
              <Route path="/bookings/:id" element={<BookingDetails />} />
              <Route path="/incident-reports" element={<IncidentReports />} />
              <Route path="/incident-reports/new" element={<NewIncidentReport />} />
              <Route path="/incident-reports/:id" element={<IncidentReportDetails />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/invoices/new" element={<NewInvoice />} />
              <Route path="/invoices/:id" element={<InvoiceDetails />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/transactions/manual/new" element={<LogManualPayment />} />
              <Route path="/transactions/:id" element={<TransactionDetails />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;
