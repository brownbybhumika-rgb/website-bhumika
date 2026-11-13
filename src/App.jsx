import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './dashboard/context/AuthContext';
import { SalonProvider } from './dashboard/context/SalonContext';

// Public Experience
import HomePage from './pages/HomePage';

// Management Suite
import ProtectedRoute from './dashboard/components/ProtectedRoute';
import DashboardLayout from './dashboard/components/DashboardLayout';
import LoginPage from './dashboard/pages/LoginPage';
import DashboardHome from './dashboard/pages/DashboardHome';
import SchedulerPage from './dashboard/pages/SchedulerPage';
import BillingPage from './dashboard/pages/BillingPage';
import CashRegisterPage from './dashboard/pages/CashRegisterPage';
import PackagesPage from './dashboard/pages/PackagesPage';
import LeadsPage from './dashboard/pages/LeadsPage';
import InventoryPage from './dashboard/pages/InventoryPage';
import ReportsPage from './dashboard/pages/ReportsPage';
import MarketingPage from './dashboard/pages/MarketingPage';
import ClientsPage from './dashboard/pages/ClientsPage';
import StaffPage from './dashboard/pages/StaffPage';
import SettingsPage from './dashboard/pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SalonProvider>
          <Routes>
            {/* 1. Public Facing Brand Site */}
            <Route path="/" element={<HomePage />} />

            {/* 2. Staff & Admin Login Gate */}
            <Route path="/dashboard/login" element={<LoginPage />} />

            {/* 3. Protected Enterprise Management Suite (/dashboard/*) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Executive Overview */}
              <Route index element={<DashboardHome />} />

              {/* Enterprise Appointment Scheduler */}
              <Route path="appointments" element={<SchedulerPage />} />

              {/* Rate Card & POS Billing Station */}
              <Route path="billing" element={<BillingPage />} />

              {/* Day-End Cash Register & Reconciliation (Z-Report) */}
              <Route path="cash-register" element={<CashRegisterPage />} />

              {/* Memberships, Prepaid Packages & Wallet Passes */}
              <Route path="packages" element={<PackagesPage />} />

              {/* Inbound Leads & Bridal Pipeline */}
              <Route path="leads" element={<LeadsPage />} />

              {/* Inventory, Backbar & Chemical BOM Recipes */}
              <Route path="inventory" element={<InventoryPage />} />

              {/* Salon Analytics, Indian GST & Commission Statements */}
              <Route path="reports" element={<ReportsPage />} />

              {/* WhatsApp Notification Hub & Marketing CRM */}
              <Route path="marketing" element={<MarketingPage />} />

              {/* Guest 360° Phonebook Directory */}
              <Route path="clients" element={<ClientsPage />} />

              {/* Staff Management & Artist Roster */}
              <Route path="staff" element={<StaffPage />} />

              {/* Settings & Supabase Configuration */}
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Catch-all redirect to public site */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SalonProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
