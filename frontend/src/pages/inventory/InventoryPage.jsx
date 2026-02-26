import React from 'react';
import { NavLink, Routes, Route, Navigate } from 'react-router-dom';
import { Package, LayoutDashboard, Settings2, ArrowRightLeft } from 'lucide-react';
import ProductsPage from './ProductsPage';
import StockOverviewPage from './StockOverviewPage';
import StockAdjustmentPage from './StockAdjustmentPage';
import StockTransferPage from './StockTransferPage';
import InventorySettings from './InventorySettings';

export default function InventoryPage() {
    const navItems = [
        { to: 'products', label: 'Products', icon: <Package size={18} /> },
        { to: 'stock', label: 'Stock Levels', icon: <LayoutDashboard size={18} /> },
        { to: 'adjustments', label: 'Adjustments', icon: <Settings2 size={18} /> },
        { to: 'transfers', label: 'Transfers', icon: <ArrowRightLeft size={18} /> },
        { to: 'settings', label: 'Settings', icon: <Settings2 size={18} /> },
    ];

    return (
        <div className="space-y-6">
            {/* Sub-Navigation Tabs */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-900 rounded-xl w-fit">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => `
                            flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
                            ${isActive
                                ? 'bg-white dark:bg-gray-800 text-brand-600 dark:text-brand-400 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}
                        `}
                    >
                        {item.icon}
                        {item.label}
                    </NavLink>
                ))}
            </div>

            {/* Content Area */}
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <Routes>
                    <Route index element={<Navigate to="products" replace />} />
                    <Route path="products" element={<ProductsPage />} />
                    <Route path="stock" element={<StockOverviewPage />} />
                    <Route path="adjustments" element={<StockAdjustmentPage />} />
                    <Route path="transfers" element={<StockTransferPage />} />
                    <Route path="settings" element={<InventorySettings />} />
                </Routes>
            </div>
        </div>
    );
}
