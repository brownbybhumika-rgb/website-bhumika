import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './dashboard/context/AuthContext';
import { SalonProvider } from './dashboard/context/SalonContext';

// Public Experience (loaded eagerly - this is what every visitor sees)
import HomePage from './pages/HomePage';
import LoginPage from './dashboard/pages/LoginPage';

// Management Suite (code-split - only fetched when someone visits /dashboard/*,
// so public site visitors never download the admin bundle)
const ProtectedRoute = lazy(() => import('./dashboard/components/ProtectedRoute'));
const DashboardLayout = lazy(() => import('./dashboard/components/DashboardLayout'));
const DashboardHome = lazy(() => import('./dashboard/pages/DashboardHome'));
const SchedulerPage = lazy(() => import('./dashboard/pages/SchedulerPage'));
const BillingPage = lazy(() => import('./dashboard/pages/BillingPage'));
const CashRegisterPage = lazy(() => import('./dashboard/pages/CashRegisterPage'));
const PackagesPage = lazy(() => import('./dashboard/pages/PackagesPage'));
const LeadsPage = lazy(() => import('./dashboard/pages/LeadsPage'));
const InventoryPage = lazy(() => import('./dashboard/pages/InventoryPage'));
const ReportsPage = lazy(() => import('./dashboard/pages/ReportsPage'));
const MarketingPage = lazy(() => import('./dashboard/pages/MarketingPage'));
const ClientsPage = lazy(() => import('./dashboard/pages/ClientsPage'));
const StaffPage = lazy(() => import('./dashboard/pages/StaffPage'));
const SettingsPage = lazy(() => import('./dashboard/pages/SettingsPage'));

function DashboardLoading() {
  return (
    <div className="min-h-screen bg-espresso-950 flex items-center justify-center text-champagne-300">
      <div className="w-10 h-10 border-2 border-champagne-500/20 border-t-champagne-400 rounded-full animate-spin" />
    </div>
  );
}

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
                <Suspense fallback={<DashboardLoading />}>
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                </Suspense>
              }
            >
              {/* Executive Overview */}
              <Route index element={<Suspense fallback={<DashboardLoading />}><DashboardHome /></Suspense>} />

              {/* Enterprise Appointment Scheduler */}
              <Route path="appointments" element={<Suspense fallback={<DashboardLoading />}><SchedulerPage /></Suspense>} />

              {/* Rate Card & POS Billing Station */}
              <Route path="billing" element={<Suspense fallback={<DashboardLoading />}><BillingPage /></Suspense>} />

              {/* Day-End Cash Register & Reconciliation (Z-Report) */}
              <Route path="cash-register" element={<Suspense fallback={<DashboardLoading />}><CashRegisterPage /></Suspense>} />

              {/* Memberships, Prepaid Packages & Wallet Passes */}
              <Route path="packages" element={<Suspense fallback={<DashboardLoading />}><PackagesPage /></Suspense>} />

              {/* Inbound Leads & Bridal Pipeline */}
              <Route path="leads" element={<Suspense fallback={<DashboardLoading />}><LeadsPage /></Suspense>} />

              {/* Inventory, Backbar & Chemical BOM Recipes */}
              <Route path="inventory" element={<Suspense fallback={<DashboardLoading />}><InventoryPage /></Suspense>} />

              {/* Salon Analytics, Indian GST & Commission Statements */}
              <Route path="reports" element={<Suspense fallback={<DashboardLoading />}><ReportsPage /></Suspense>} />

              {/* WhatsApp Notification Hub & Marketing CRM */}
              <Route path="marketing" element={<Suspense fallback={<DashboardLoading />}><MarketingPage /></Suspense>} />

              {/* Guest 360° Phonebook Directory */}
              <Route path="clients" element={<Suspense fallback={<DashboardLoading />}><ClientsPage /></Suspense>} />

              {/* Staff Management & Artist Roster */}
              <Route path="staff" element={<Suspense fallback={<DashboardLoading />}><StaffPage /></Suspense>} />

              {/* Settings & Supabase Configuration */}
              <Route path="settings" element={<Suspense fallback={<DashboardLoading />}><SettingsPage /></Suspense>} />
            </Route>

            {/* Catch-all redirect to public site */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SalonProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
