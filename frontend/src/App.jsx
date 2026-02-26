import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "@/store/useAuthStore";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LandingLayout from "@/components/layout/LandingLayout";
import ModuleGuard from "@/components/common/ModuleGuard";

// Auth
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import EmailVerificationPage from "@/pages/auth/EmailVerificationPage";

// Core
import LandingPage from "@/pages/LandingPage";
import FeaturesPage from "@/pages/FeaturesPage";
import ModulesPage from "@/pages/ModulesPage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import PricingPage from "@/pages/PricingPage";
import BlogPage from "@/pages/BlogPage";
import Dashboard from "@/pages/dashboard/Dashboard";
import NotFoundPage from "@/pages/NotFoundPage";

// ERP Modules
import InventoryPage from "@/pages/inventory/InventoryPage";
import POSPage from "@/pages/pos/POSPage";
import SalesPage from "@/pages/sales/SalesPage";
import PurchasesPage from "@/pages/purchases/PurchasesPage";
import CRMPage from "@/pages/crm/CRMPage";
import HRMPage from "@/pages/hrm/HRMPage";
import FinancePage from "@/pages/finance/FinancePage";
import ManufacturingPage from "@/pages/manufacturing/ManufacturingPage";
import ReportsPage from "@/pages/reports/ReportsPage";
import reportsApi from "@/api/reportsApi";

// Settings
import SettingsPage from "@/pages/settings/SettingsPage";
import BillingPage from "@/pages/settings/BillingPage";
import UserManagementPage from "@/pages/settings/UserManagementPage";

// Subscription / Marketplace
import MarketplacePage from "@/pages/marketplace/MarketplacePage";

import CustomersPage from "@/pages/sales/CustomersPage";
import SalesOrdersPage from "@/pages/sales/SalesOrdersPage";
import SalesInvoicesPage from "@/pages/sales/SalesInvoicesPage";
import SuppliersPage from "@/pages/purchases/SuppliersPage";
import PurchaseOrdersPage from "@/pages/purchases/PurchaseOrdersPage";

import AccountsManagement from "@/pages/finance/AccountsManagement";
import JournalEntriesPage from "@/pages/finance/JournalEntriesPage";
import FinancialReports from "@/pages/finance/FinancialReports";

import EmployeeManagement from "@/pages/hrm/EmployeeManagement";
import AttendanceDashboard from "@/pages/hrm/AttendanceDashboard";
import LeaveManagement from "@/pages/hrm/LeaveManagement";
import PayrollWizard from "@/pages/hrm/PayrollWizard";
import HRSettings from "@/pages/hrm/HRSettings";

/** Redirects unauthenticated users to /login. */
function ProtectedRoute({ children }) {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    return isAuthenticated ? children : <Navigate to="/login" replace />;
}

/** Redirects authenticated users away from guest-only routes. */
function GuestRoute({ children }) {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    return !isAuthenticated ? children : <Navigate to="/app" replace />;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* ── Guest Routes ─────────────────────────────────── */}
                <Route
                    path="/login"
                    element={<GuestRoute><LoginPage /></GuestRoute>}
                />
                <Route
                    path="/register"
                    element={<GuestRoute><RegisterPage /></GuestRoute>}
                />
                <Route
                    path="/forgot-password"
                    element={<GuestRoute><ForgotPasswordPage /></GuestRoute>}
                />
                <Route
                    path="/reset-password"
                    element={<GuestRoute><ResetPasswordPage /></GuestRoute>}
                />
                <Route
                    path="/verify-email"
                    element={<GuestRoute><EmailVerificationPage /></GuestRoute>}
                />

                {/* ── Public Landing Pages ────────────────────────── */}
                <Route element={<LandingLayout />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/features" element={<FeaturesPage />} />
                    <Route path="/modules" element={<ModulesPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/blog" element={<BlogPage />} />
                </Route>

                {/* ── Protected App Routes ──────────────────────────── */}
                <Route
                    path="/app"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >
                    {/* Dashboard (no module guard) */}
                    <Route index element={<Dashboard />} />

                    {/* Module-gated routes ─────────────────────────────── */}
                    <Route
                        path="inventory/*"
                        element={<ModuleGuard module="inventory"><InventoryPage /></ModuleGuard>}
                    />
                    <Route
                        path="pos/*"
                        element={<ModuleGuard module="pos"><POSPage /></ModuleGuard>}
                    />

                    {/* Sales with Sub-routes */}
                    <Route
                        path="sales"
                        element={<ModuleGuard module="sales"><SalesPage /></ModuleGuard>}
                    >
                        <Route index element={<Navigate to="customers" replace />} />
                        <Route path="customers" element={<CustomersPage />} />
                        <Route path="orders" element={<SalesOrdersPage />} />
                        <Route path="invoices" element={<SalesInvoicesPage />} />
                        <Route path="analytics" element={<div>Sales Analytics Coming Soon</div>} />
                    </Route>

                    {/* Purchases with Sub-routes */}
                    <Route
                        path="purchases"
                        element={<ModuleGuard module="purchases"><PurchasesPage /></ModuleGuard>}
                    >
                        <Route index element={<Navigate to="suppliers" replace />} />
                        <Route path="suppliers" element={<SuppliersPage />} />
                        <Route path="orders" element={<PurchaseOrdersPage />} />
                        <Route path="receipts" element={<div>Receipts Management Coming Soon</div>} />
                        <Route path="invoices" element={<div>Purchase Invoices Coming Soon</div>} />
                    </Route>

                    <Route
                        path="crm/*"
                        element={<ModuleGuard module="crm"><CRMPage /></ModuleGuard>}
                    />
                    <Route
                        path="hrm"
                        element={<ModuleGuard module="hrm"><HRMPage /></ModuleGuard>}
                    >
                        <Route index element={<Navigate to="employees" replace />} />
                        <Route path="employees" element={<EmployeeManagement />} />
                        <Route path="attendance" element={<AttendanceDashboard />} />
                        <Route path="leaves" element={<LeaveManagement />} />
                        <Route path="payroll" element={<PayrollWizard />} />
                        <Route path="settings" element={<HRSettings />} />
                    </Route>
                    <Route
                        path="finance"
                        element={<ModuleGuard module="finance"><FinancePage /></ModuleGuard>}
                    >
                        <Route index element={<Navigate to="accounts" replace />} />
                        <Route path="accounts" element={<AccountsManagement />} />
                        <Route path="entries" element={<JournalEntriesPage />} />
                        <Route path="reports" element={<FinancialReports />} />
                        <Route path="banking" element={
                            <div className="flex flex-col items-center justify-center py-40 text-gray-400">
                                <h3 className="text-xl font-bold text-gray-900">Banking Dashboard</h3>
                                <p className="mt-2 text-gray-500">Coming Soon</p>
                            </div>
                        } />
                        <Route path="expenses" element={
                            <div className="flex flex-col items-center justify-center py-40 text-gray-400">
                                <h3 className="text-xl font-bold text-gray-900">Expense Management</h3>
                                <p className="mt-2 text-gray-500">Coming Soon</p>
                            </div>
                        } />
                    </Route>
                    <Route
                        path="manufacturing/*"
                        element={<ModuleGuard module="manufacturing"><ManufacturingPage /></ModuleGuard>}
                    />
                    <Route
                        path="reports/*"
                        element={<ModuleGuard module="reports"><ReportsPage /></ModuleGuard>}
                    />

                    {/* Subscription / Marketplace ──────────────────────── */}
                    <Route path="marketplace" element={<MarketplacePage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="settings/billing" element={<BillingPage />} />
                    <Route path="settings/users" element={<UserManagementPage />} />
                </Route>

                {/* ── 404 ─────────────────────────────────────────────── */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </BrowserRouter>
    );
}
