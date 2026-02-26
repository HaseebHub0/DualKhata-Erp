import React, { useState } from 'react';
import {
    FileText, ShoppingBag, Package,
    BarChart2, TrendingUp, History,
    ShieldCheck, Download
} from 'lucide-react';
import { reportsApi } from '@/api';
import ReportViewer from './ReportViewer';

const REPORT_TYPES = [
    {
        id: 'sales_summary',
        name: 'Sales Summary Report',
        icon: TrendingUp,
        color: 'text-indigo-600',
        bg: 'bg-indigo-50',
        fetchFn: (params) => reportsApi.getSalesSummary(params)
    },
    {
        id: 'purchase_summary',
        name: 'Purchase Summary Report',
        icon: ShoppingBag,
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        fetchFn: (params) => reportsApi.getPurchaseSummary(params)
    },
    {
        id: 'inventory_valuation',
        name: 'Inventory Valuation Report',
        icon: Package,
        color: 'text-amber-600',
        bg: 'bg-amber-50',
        fetchFn: () => reportsApi.getInventoryValuation()
    },
    {
        id: 'inventory_aging',
        name: 'Inventory Aging Report',
        icon: History,
        color: 'text-rose-600',
        bg: 'bg-rose-50',
        fetchFn: () => reportsApi.getInventoryAging()
    },
    {
        id: 'finance_pnl',
        name: 'Finance P&L Statement',
        icon: BarChart2,
        color: 'text-brand-600',
        bg: 'bg-brand-50',
        fetchFn: (params) => reportsApi.getFinancePnL(params)
    }
];

export default function ReportsPage() {
    const [selectedReport, setSelectedReport] = useState(REPORT_TYPES[0]);

    return (
        <div className="p-8 space-y-10 max-w-7xl mx-auto min-h-screen">
            <div className="flex gap-10">
                {/* Reports Sidebar */}
                <div className="w-80 space-y-8">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <BarChart2 size={32} className="text-indigo-600" />
                            Reports
                        </h1>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-2 ml-1">Business Analytics Console</p>
                    </div>

                    <div className="space-y-2">
                        {REPORT_TYPES.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => setSelectedReport(type)}
                                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group
                                    ${selectedReport.id === type.id
                                        ? 'bg-white shadow-xl shadow-gray-100 ring-1 ring-gray-100'
                                        : 'hover:bg-gray-100/50'
                                    }
                                `}
                            >
                                <div className={`p-3 rounded-xl transition-transform group-hover:scale-110 
                                    ${selectedReport.id === type.id ? type.bg + ' ' + type.color : 'bg-gray-100 text-gray-400'}
                                `}>
                                    <type.icon size={20} />
                                </div>
                                <div className="text-left">
                                    <p className={`text-sm font-black ${selectedReport.id === type.id ? 'text-gray-900' : 'text-gray-500'}`}>
                                        {type.name}
                                    </p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">View detailed analytics</p>
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Quick Stats or Promo Block */}
                    <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-xl shadow-indigo-100 relative overflow-hidden group">
                        <div className="relative z-10">
                            <h4 className="font-black text-lg">Report Scheduler</h4>
                            <p className="text-[10px] text-indigo-100 font-bold uppercase tracking-widest mt-1 opacity-80">Automated Insights</p>
                            <button className="mt-6 w-full bg-white text-indigo-600 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-50 transition-colors shadow-lg">
                                Configure Sheduler
                            </button>
                        </div>
                        <ShieldCheck size={120} className="absolute -right-10 -bottom-10 opacity-10 group-hover:scale-110 transition-transform" />
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 bg-white/40 backdrop-blur-md rounded-[40px] border border-white p-2 shadow-2xl">
                    <div className="bg-slate-50/50 rounded-[35px] min-h-full p-8">
                        <ReportViewer
                            key={selectedReport.id}
                            title={selectedReport.name}
                            fetchFn={selectedReport.fetchFn}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
