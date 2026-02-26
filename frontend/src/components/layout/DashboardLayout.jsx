import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import useAuthStore from "@/store/useAuthStore";
import useSubscriptionStore from "@/store/useSubscriptionStore";
import TrialBanner from "@/components/common/TrialBanner";
import {
    LayoutDashboard, Package, ShoppingCart, BarChart3,
    Users, ShoppingBag, Building2, Cpu, FileText,
    Settings, LogOut, Menu, X, Store, CreditCard, Search, Bell, ChevronDown, ChevronRight
} from "lucide-react";
import { clsx } from "clsx";

const navItems = [
    {
        title: "Menu", items: [
            { title: "Dashboard", path: "/app", icon: <LayoutDashboard size={18} strokeWidth={1.5} /> },
            { title: "Inventory", path: "/app/inventory", icon: <Package size={18} strokeWidth={1.5} /> },
            { title: "Sales", path: "/app/sales", icon: <ShoppingCart size={18} strokeWidth={1.5} /> },
            { title: "Suppliers", path: "/app/purchases/suppliers", icon: <Users size={18} strokeWidth={1.5} /> },
            { title: "Reports", path: "/app/reports", icon: <BarChart3 size={18} strokeWidth={1.5} /> },
        ]
    },
    {
        title: "Operations", items: [
            { title: "POS Terminal", path: "/app/pos", icon: <Cpu size={18} strokeWidth={1.5} /> },
            { title: "Finance", path: "/app/finance", icon: <Building2 size={18} strokeWidth={1.5} /> },
            { title: "HRM & Payroll", path: "/app/hrm", icon: <Users size={18} strokeWidth={1.5} /> },
            // { title: "Documents", path: "/documents", icon: <FileText size={18} strokeWidth={1.5} /> },
        ]
    },
    {
        title: "System", items: [
            { title: "Settings", path: "/app/settings", icon: <Settings size={18} strokeWidth={1.5} /> },
            // { title: "Organization", path: "/org", icon: <Building2 size={18} strokeWidth={1.5} /> },
            { title: "Subscription", path: "/app/settings/billing", icon: <CreditCard size={18} strokeWidth={1.5} /> },
        ]
    }
];

export default function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user, logout } = useAuthStore();
    const { fetchAll, hasModule } = useSubscriptionStore();
    const navigate = useNavigate();

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
            <TrialBanner />

            <div className="flex flex-1 overflow-hidden">
                {/* ── Sidebar ────────────────────────────────────────── */}
                <aside
                    className={clsx(
                        "flex flex-col bg-white border-r border-slate-200 transition-all duration-500 ease-in-out z-20 shadow-soft",
                        sidebarOpen ? "w-72" : "w-24"
                    )}
                >
                    {/* Logo Section */}
                    <div className="flex items-center justify-between px-6 py-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary flex items-center justify-center font-bold text-white shadow-lg shadow-primary/20">
                                SK
                            </div>
                            {sidebarOpen && (
                                <span className="font-bold text-lg tracking-tight text-slate-900">DualKhata ERP</span>
                            )}
                        </div>
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 hover:bg-slate-50 transition-colors text-slate-400"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto py-2 custom-scrollbar">
                        {navItems.map((section, idx) => (
                            <div key={idx} className="mb-6 px-4">
                                {sidebarOpen && (
                                    <h3 className="px-4 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        {section.title}
                                    </h3>
                                )}
                                <div className="space-y-1">
                                    {section.items.map(({ path, icon, title, module: mod }) => {
                                        const inactive = mod && !hasModule(mod);
                                        return (
                                            <NavLink
                                                key={path}
                                                to={path}
                                                className={({ isActive }) =>
                                                    clsx(
                                                        "sidebar-link group",
                                                        isActive
                                                            ? "bg-brand-50 text-brand-600 shadow-sm shadow-brand-500/5"
                                                            : inactive
                                                                ? "text-slate-300 pointer-events-none"
                                                                : "text-slate-500 hover:bg-slate-50 hover:text-brand-600"
                                                    )
                                                }
                                            >
                                                {icon}
                                                {sidebarOpen && (
                                                    <span className="flex-1 font-semibold">{title}</span>
                                                )}
                                                {sidebarOpen && inactive && (
                                                    <div className="h-1.5 w-1.5 bg-slate-200" />
                                                )}
                                            </NavLink>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="p-4 border-t border-slate-100 mt-auto">
                        <div className="p-4 bg-slate-50 border border-slate-100 flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white shadow-soft flex items-center justify-center text-sm font-bold border border-slate-100">
                                    {user?.first_name?.[0] ?? user?.username?.[0] ?? "U"}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-slate-900 truncate">
                                        {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}
                                    </p>
                                    <p className="text-[10px] text-slate-500 truncate font-light">
                                        {user?.email}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full py-2 bg-white text-rose-500 text-[11px] font-bold shadow-soft border border-rose-50 hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <LogOut size={14} strokeWidth={1.5} />
                                Sign Out
                            </button>
                        </div>
                    </div>
                </aside>

                {/* ── Main content ─────────────────────────────────── */}
                <div className="flex-1 flex flex-col overflow-hidden relative">
                    {/* Header */}
                    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-8 flex items-center justify-between z-10 sticky top-0">
                        <div className="max-w-md w-full relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={16} strokeWidth={1.5} />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className="w-full bg-slate-100 border-none px-12 py-2 text-sm focus:bg-white focus:ring-0 transition-all placeholder:text-slate-400 font-light"
                            />
                        </div>

                        <div className="flex items-center gap-6">
                            <button className="relative p-2 rounded-xl text-slate-400 hover:bg-slate-50 transition-colors">
                                <Bell size={20} />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-brand-500 border-2 border-white shadow-sm" />
                            </button>

                            <div className="h-8 w-px bg-slate-200" />

                            <button className="flex items-center gap-3 p-1.5 hover:bg-slate-50 transition-colors group">
                                <div className="w-9 h-9 bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-sm">
                                    {user?.first_name?.[0] ?? "A"}
                                </div>
                                <div className="text-left hidden sm:block">
                                    <p className="text-xs font-bold text-slate-900 leading-tight">DualKhata ERP</p>
                                    <p className="text-[10px] font-medium text-slate-400 leading-tight">Premium Plan</p>
                                </div>
                                <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600 transition-colors ml-1" />
                            </button>
                        </div>
                    </header >

                    {/* Main scrollable area */}
                    < main className="flex-1 overflow-y-auto p-8 bg-slate-50/50" >
                        <div className="max-w-[1440px] mx-auto">
                            <Outlet />
                        </div>
                    </main >
                </div >
            </div >
        </div >
    );
}
