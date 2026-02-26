import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Users, ShoppingBag, FileText, BarChart3 } from 'lucide-react';

const SalesPage = () => {
    const location = useLocation();

    const tabs = [
        { name: 'Customers', path: '/sales/customers', icon: Users },
        { name: 'Sales Orders', path: '/sales/orders', icon: ShoppingBag },
        { name: 'Invoices', path: '/sales/invoices', icon: FileText },
        { name: 'Analytics', path: '/sales/analytics', icon: BarChart3 },
    ];

    return (
        <div className="flex flex-col h-full bg-gray-50/30">
            {/* Secondary Header / Tab Bar */}
            <div className="bg-white border-b border-gray-100 px-6 pt-4 sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-6">
                    {tabs.map((tab) => (
                        <NavLink
                            key={tab.path}
                            to={tab.path}
                            className={({ isActive }) => `
                                flex items-center gap-2 pb-4 text-sm font-medium transition-all relative
                                ${isActive
                                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                                    : 'text-gray-500 hover:text-gray-700'}
                            `}
                        >
                            <tab.icon size={18} />
                            {tab.name}
                        </NavLink>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto">
                <Outlet />
            </div>
        </div>
    );
};

export default SalesPage;
