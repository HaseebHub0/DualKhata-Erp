import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Calendar, Download, FileText,
    PieChart, BarChart3, TrendingUp,
    AlertCircle, Printer, Filter,
    ChevronRight, ChevronDown
} from 'lucide-react';
import { financeApi } from '@/api';
import { toast } from 'react-hot-toast';

const FinancialReports = () => {
    const [reportType, setReportType] = useState('pl'); // pl, tb, bs
    const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [tbDate, setTbDate] = useState(new Date().toISOString().split('T')[0]);

    // Queries
    const { data: plData, isLoading: plLoading } = useQuery({
        queryKey: ['finance', 'report', 'pl', startDate, endDate],
        queryFn: () => financeApi.getProfitLoss(startDate, endDate).then(res => res.data),
        enabled: reportType === 'pl'
    });

    const { data: tbData, isLoading: tbLoading } = useQuery({
        queryKey: ['finance', 'report', 'tb', tbDate],
        queryFn: () => financeApi.getTrialBalance(tbDate).then(res => res.data),
        enabled: reportType === 'tb'
    });

    const TrialBalanceTable = ({ data }) => (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                        <th className="py-4 px-6">Account Name & Code</th>
                        <th className="py-4 px-6 text-right">Debit (Rs.)</th>
                        <th className="py-4 px-6 text-right">Credit (Rs.)</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-medium">
                    {data?.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-6">
                                <span className="font-mono text-xs text-gray-400 mr-2">[{row.code}]</span>
                                {row.name}
                            </td>
                            <td className="py-4 px-6 text-right font-mono text-gray-900">
                                {row.debit > 0 ? parseFloat(row.debit).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}
                            </td>
                            <td className="py-4 px-6 text-right font-mono text-gray-900">
                                {row.credit > 0 ? parseFloat(row.credit).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}
                            </td>
                        </tr>
                    ))}
                </tbody>
                <tfoot className="bg-gray-900 text-white font-bold">
                    <tr>
                        <td className="py-4 px-6 uppercase tracking-wider text-xs">Total Trial Balance</td>
                        <td className="py-4 px-6 text-right font-mono text-emerald-400">
                            {data?.reduce((s, r) => s + parseFloat(r.debit || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-4 px-6 text-right font-mono text-emerald-400">
                            {data?.reduce((s, r) => s + parseFloat(r.credit || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );

    const ProfitLossView = ({ data }) => {
        const netProfit = data?.net_profit || 0;
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg w-fit mb-4">
                            <TrendingUp size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase">Total Revenue</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">Rs. {data?.income?.toLocaleString()}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <div className="bg-rose-50 text-rose-600 p-2 rounded-lg w-fit mb-4">
                            <TrendingUp size={24} className="rotate-180" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase">Total Expenses</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">Rs. {data?.expenses?.toLocaleString()}</p>
                        </div>
                    </div>
                    <div className={`p-6 rounded-2xl border shadow-sm flex flex-col justify-between
                        ${netProfit >= 0 ? 'bg-indigo-600 border-indigo-600' : 'bg-rose-600 border-rose-600'}
                    `}>
                        <div className="bg-white/20 text-white p-2 rounded-lg w-fit mb-4">
                            <BarChart3 size={24} />
                        </div>
                        <div className="text-white">
                            <p className="text-sm font-medium uppercase opacity-80">Net Profit / (Loss)</p>
                            <p className="text-3xl font-bold mt-1">Rs. {netProfit.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Detailed Breakdown (Simplified) */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 max-w-2xl mx-auto">
                    <h3 className="text-center text-xl font-bold text-gray-900 mb-8 border-b pb-4">Statement of Profit & Loss</h3>
                    <div className="space-y-6">
                        <div className="flex justify-between font-bold text-gray-900 text-lg">
                            <span>REVENUE / INCOME</span>
                            <span className="text-emerald-600">Rs. {data?.income?.toLocaleString()}</span>
                        </div>
                        <div className="border-t border-gray-50 pt-4">
                            <div className="flex justify-between font-bold text-gray-900 text-lg mb-4">
                                <span>EXPENSES</span>
                                <span className="text-rose-600">(Rs. {data?.expenses?.toLocaleString()})</span>
                            </div>
                            <div className="pl-4 space-y-2 text-gray-600 italic text-sm">
                                <div className="flex justify-between">
                                    <span>Operating Expenses</span>
                                    <span>{data?.expenses?.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                        <div className={`border-t-2 border-gray-900 pt-4 flex justify-between font-black text-2xl
                            ${netProfit >= 0 ? 'text-indigo-600' : 'text-rose-600'}
                        `}>
                            <span>NET PROFIT</span>
                            <span>Rs. {netProfit.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Financial Reporting</h1>
                    <p className="text-gray-500 mt-1">Generate compliant financial statements for your organization.</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex bg-white rounded-xl border border-gray-200 p-1 shadow-sm font-medium">
                        {[
                            { id: 'pl', label: 'Profit & Loss' },
                            { id: 'tb', label: 'Trial Balance' },
                            { id: 'bs', label: 'Balance Sheet' }
                        ].map(t => (
                            <button
                                key={t.id}
                                onClick={() => setReportType(t.id)}
                                className={`px-4 py-2 rounded-lg transition-all text-sm
                                    ${reportType === t.id ? 'bg-gray-900 text-white shadow-md' : 'text-gray-600 hover:text-gray-900'}
                                `}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                    <button className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-md active:scale-95">
                        <Download size={18} />
                        Export PDF
                    </button>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center gap-6">
                {reportType === 'pl' ? (
                    <>
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">From</span>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 text-sm font-medium outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">To</span>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 text-sm font-medium outline-none"
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">As of Date</span>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="date"
                                value={tbDate}
                                onChange={(e) => setTbDate(e.target.value)}
                                className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 text-sm font-medium outline-none"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Report Content */}
            <div className="min-h-[400px]">
                {reportType === 'pl' && (
                    plLoading ? (
                        <div className="flex items-center justify-center py-20 text-gray-400 font-medium italic">Generating P&L Statement...</div>
                    ) : (
                        <ProfitLossView data={plData} />
                    )
                )}
                {reportType === 'tb' && (
                    tbLoading ? (
                        <div className="flex items-center justify-center py-20 text-gray-400 font-medium italic">Calculating Trial Balance...</div>
                    ) : (
                        <TrialBalanceTable data={tbData} />
                    )
                )}
                {reportType === 'bs' && (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <AlertCircle size={48} className="mb-3 opacity-50 transition-all hover:scale-110" />
                        <p className="text-lg font-medium">Balance Sheet Reporting Coming Soon</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FinancialReports;
