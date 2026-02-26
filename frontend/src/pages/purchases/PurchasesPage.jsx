import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Building2, ShoppingCart, Package, FileText } from 'lucide-react';

const PurchasesPage = () => {
    const tabs = [
        { name: 'Suppliers', path: '/purchases/suppliers', icon: Building2 },
        { name: 'Purchase Orders', path: '/purchases/orders', icon: ShoppingCart },
        { name: 'Receipts (GRN)', path: '/purchases/receipts', icon: Package },
        { name: 'Invoices', path: '/purchases/invoices', icon: FileText },
    ];

    return (
        <div className="flex flex-col h-full bg-gray-50/30">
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

            <div className="flex-1 overflow-auto">
                <Outlet />
            </div>
        </div>
    );
};

export default PurchasesPage;
