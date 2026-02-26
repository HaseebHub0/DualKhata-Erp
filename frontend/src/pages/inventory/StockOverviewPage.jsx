import React, { useState, useEffect } from 'react';
import { LayoutDashboard, TrendingUp, AlertTriangle, PackageSearch, Filter, MapPin } from 'lucide-react';
import inventoryApi from '../../api/inventoryApi';

export default function StockOverviewPage() {
    const [stocks, setStocks] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [stats, setStats] = useState({ total_items: 0, total_value: 0, low_stock_count: 0 });
    const [selectedWarehouse, setSelectedWarehouse] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        fetchStocks();
    }, [selectedWarehouse]);

    const fetchInitialData = async () => {
        try {
            const whRes = await inventoryApi.getWarehouses();
            setWarehouses(whRes.data.results || whRes.data);

            const valRes = await inventoryApi.getValuation();
            setStats(prev => ({ ...prev, total_value: valRes.data.net_valuation || 0 }));

            const lowRes = await inventoryApi.getLowStock();
            setStats(prev => ({ ...prev, low_stock_count: lowRes.data.length || 0 }));
        } catch (err) {
            console.error('Overview data error', err);
        }
    };

    const fetchStocks = async () => {
        setLoading(true);
        try {
            const { data } = await inventoryApi.getStock({ warehouse: selectedWarehouse });
            setStocks(data.results || data);
            setStats(prev => ({ ...prev, total_items: data.length }));
        } catch (err) {
            console.error('Stock fetch error', err);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Total Items', value: stats.total_items, icon: <PackageSearch size={20} />, color: 'bg-blue-50 text-blue-600' },
        { label: 'Inventory Value', value: `$${parseFloat(stats.total_value).toLocaleString()}`, icon: <TrendingUp size={20} />, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'Low Stock Alerts', value: stats.low_stock_count, icon: <AlertTriangle size={20} />, color: 'bg-amber-50 text-amber-600' },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-brand-50 dark:bg-brand-900/20 rounded-2xl text-brand-600 dark:text-brand-400 font-bold">
                        <LayoutDashboard size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Stock Overview</h1>
                        <p className="text-sm text-gray-500">Real-time inventory levels across all locations</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <select
                            value={selectedWarehouse}
                            onChange={(e) => setSelectedWarehouse(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 appearance-none min-w-[200px]"
                        >
                            <option value="">All Warehouses</option>
                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {statCards.map((s, i) => (
                    <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm transition-all hover:scale-[1.02]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-500">{s.label}</span>
                            <div className={`p-2 rounded-lg ${s.color}`}>{s.icon}</div>
                        </div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Stock Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
                                <th className="px-6 py-4">Product Name</th>
                                <th className="px-6 py-4">Warehouse</th>
                                <th className="px-6 py-4">In Stock</th>
                                <th className="px-6 py-4">Reserved</th>
                                <th className="px-6 py-4">Available</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {stocks.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900 dark:text-white">{item.product_name}</div>
                                        <div className="text-xs text-gray-500 font-mono">{item.product_sku}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                        {item.warehouse_name}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                                        {item.quantity}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {item.reserved_qty}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-brand-600 dark:text-brand-400">
                                        {item.available_qty}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${parseFloat(item.available_qty) <= 0 ? 'bg-red-50 text-red-600' :
                                                item.stock_status === 'low' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                                            }`}>
                                            {parseFloat(item.available_qty) <= 0 ? 'Out of Stock' :
                                                item.stock_status === 'low' ? 'Low Stock' : 'Healthy'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {loading && (
                    <div className="p-12 text-center text-gray-500 animate-pulse">
                        <PackageSearch className="mx-auto mb-4 opacity-20" size={48} />
                        <p>Loading stock data...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
