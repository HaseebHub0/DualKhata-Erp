import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Download, Printer, Filter,
    Calendar, ChevronLeft, ChevronRight,
    Search, FileSpreadsheet, FileText,
    TrendingUp, BarChart, LayoutGrid
} from 'lucide-react';
import {
    BarChart as ReBarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer,
    Cell
} from 'recharts';

const ReportViewer = ({ title, fetchFn, type = 'table' }) => {
    const [dateRange, setDateRange] = useState({
        from: new Date().toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0]
    });

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['report', title, dateRange],
        queryFn: () => fetchFn(dateRange).then(res => res.data)
    });

    const handleExport = (format) => {
        const queryParams = new URLSearchParams({
            ...dateRange,
            format
        }).toString();

        const endpointMap = {
            'Sales Summary Report': '/reports/analytics/sales_summary/',
            'Purchase Summary Report': '/reports/analytics/purchase_summary/',
            'Inventory Valuation Report': '/reports/analytics/inventory_valuation/',
            'Inventory Aging Report': '/reports/analytics/inventory_aging/',
        };

        const endpoint = endpointMap[title] || '/reports/analytics/sales_summary/';
        const url = `${import.meta.env.VITE_API_URL}${endpoint}?${queryParams}`;
        window.open(url, '_blank');
    };

    const ExportButton = ({ label, icon: Icon, format }) => (
        <button
            onClick={() => handleExport(format)}
            className="flex items-center gap-2 bg-white border border-gray-200 px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-all font-bold text-sm shadow-sm"
        >
            <Icon size={18} className="text-gray-400" />
            {label}
        </button>
    );

    if (isLoading || !data) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="h-20 bg-gray-100 rounded-3xl" />
                <div className="grid grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-3xl" />)}
                </div>
                <div className="h-[500px] bg-gray-100 rounded-3xl" />
            </div>
        );
    }

    const summary = data.summary || {};
    const rows = data.data || [];
    const total_value = data.total_value;

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">{title}</h1>
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                        <Calendar size={14} /> {dateRange.from} — {dateRange.to}
                    </div>
                </div>
                <div className="flex gap-3">
                    <ExportButton label="Excel" icon={FileSpreadsheet} format="excel" />
                    <ExportButton label="PDF" icon={FileText} format="pdf" />
                    <button className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
                        <Printer size={20} />
                    </button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">From</span>
                        <input
                            type="date"
                            value={dateRange.from}
                            onChange={e => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                            className="bg-transparent border-none text-xs font-bold text-gray-900 focus:ring-0"
                        />
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">To</span>
                        <input
                            type="date"
                            value={dateRange.to}
                            onChange={e => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                            className="bg-transparent border-none text-xs font-bold text-gray-900 focus:ring-0"
                        />
                    </div>
                    <button
                        onClick={() => refetch()}
                        className="bg-indigo-50 text-indigo-700 px-6 py-2 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-all"
                    >
                        Apply Filter
                    </button>
                </div>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search report..."
                        className="pl-12 pr-4 py-2.5 rounded-xl bg-gray-50 border-none w-64 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
            </div>

            {/* Summary Cards */}
            {summary && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {Object.entries(summary).map(([key, val], i) => (
                        <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{key.replace('_', ' ')}</p>
                            <h3 className="text-2xl font-black text-gray-900 mt-1">
                                {typeof val === 'number' && key.includes('total') ? `Rs. ${val.toLocaleString()}` : val}
                            </h3>
                        </div>
                    ))}
                    {total_value && (
                        <div className="bg-indigo-600 p-6 rounded-2xl shadow-xl shadow-indigo-100 text-white">
                            <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest opacity-80">Total Valuation</p>
                            <h3 className="text-2xl font-black mt-1">Rs. {total_value.toLocaleString()}</h3>
                        </div>
                    )}
                </div>
            )}

            {/* Table Area */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50">
                            <tr>
                                {rows.length > 0 && Object.keys(rows[0]).map(col => (
                                    <th key={col} className="py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        {col.replace('__', ' ').replace('_', ' ')}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {rows.map((row, i) => (
                                <tr key={i} className="hover:bg-gray-50/30 transition-colors">
                                    {Object.values(row).map((cell, j) => (
                                        <td key={j} className="py-5 px-6">
                                            <div className="text-sm font-bold text-gray-900">
                                                {typeof cell === 'number' && cell > 1000 ? cell.toLocaleString() : String(cell)}
                                            </div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReportViewer;
