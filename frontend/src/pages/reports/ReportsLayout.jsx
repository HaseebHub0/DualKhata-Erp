import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    BarChart3, PieChart, TrendingUp,
    ShoppingCart, Package, Users,
    DollarSign, ClipboardList, Briefcase
} from 'lucide-react';

const ReportsLayout = () => {
    const categories = [
        {
            title: 'Sales & Revenue',
            icon: ShoppingCart,
            links: [
                { name: 'Sales Summary', path: 'sales/summary' },
                { name: 'Product Sales', path: 'sales/products' },
                { name: 'Customer Sales', path: 'sales/customers' },
            ]
        },
        {
            title: 'Inventory & Stock',
            icon: Package,
            links: [
                { name: 'Stock Valuation', path: 'inventory/valuation' },
                { name: 'Stock Movement', path: 'inventory/movement' },
                { name: 'Low Stock Report', path: 'inventory/low-stock' },
            ]
        },
        {
            title: 'Finance & Accounts',
            icon: DollarSign,
            links: [
                { name: 'Profit & Loss', path: 'finance/pl' },
                { name: 'Cash Flow', path: 'finance/cashflow' },
                { name: 'Tax Report (GST)', path: 'finance/tax' },
            ]
        },
        {
            title: 'HRM & Payroll',
            icon: Briefcase,
            links: [
                { name: 'Attendance Sheet', path: 'hrm/attendance' },
                { name: 'Payroll Summary', path: 'hrm/payroll' },
            ]
        }
    ];

    return (
        <div className="flex bg-gray-50/30 min-h-screen -m-8">
            {/* Sidebar */}
            <div className="w-80 bg-white border-r border-gray-100 p-8 space-y-10 overflow-y-auto h-[calc(100vh-64px)] sticky top-0">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-2">Reports</h2>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Analytics & Insights</p>
                </div>

                <div className="space-y-8">
                    {categories.map((cat, i) => (
                        <div key={i} className="space-y-3">
                            <div className="flex items-center gap-2 px-2">
                                {React.createElement(cat.icon, { size: 16, className: 'text-indigo-600' })}
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{cat.title}</span>
                            </div>
                            <div className="space-y-1">
                                {cat.links.map((link, j) => (
                                    <NavLink
                                        key={j}
                                        to={link.path}
                                        className={({ isActive }) => `
                                            block px-4 py-2.5 rounded-xl font-bold text-sm transition-all
                                            ${isActive
                                                ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200'
                                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                                        `}
                                    >
                                        {link.name}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 p-10 overflow-x-hidden">
                <Outlet />
            </div>
        </div>
    );
};

export default ReportsLayout;
