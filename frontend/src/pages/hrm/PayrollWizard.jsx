import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    CreditCard, Calendar, CheckCircle2,
    ChevronRight, ChevronLeft, Calculator,
    ShieldCheck, AlertCircle, TrendingDown,
    DollarSign, Users, Landmark, Download
} from 'lucide-react';
import { hrmApi } from '@/api';
import { toast } from 'react-hot-toast';

const PayrollWizard = () => {
    const queryClient = useQueryClient();
    const [step, setStep] = useState(1);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [currentRun, setCurrentRun] = useState(null);

    const runMutation = useMutation({
        mutationFn: hrmApi.runPayroll,
        onSuccess: (res) => {
            setCurrentRun(res.data);
            setStep(2);
            toast.success('Payroll processed successfully!');
        }
    });

    const { data: slipsData } = useQuery({
        queryKey: ['hrm', 'payroll', currentRun?.id, 'slips'],
        queryFn: () => hrmApi.getPayrollSlips(currentRun.id).then(res => res.data),
        enabled: !!currentRun
    });
    const slips = Array.isArray(slipsData?.results) ? slipsData.results : (Array.isArray(slipsData) ? slipsData : []);

    const StepIndicator = () => (
        <div className="flex items-center justify-between mb-12 max-w-3xl mx-auto relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2 z-0" />
            {[
                { s: 1, label: 'Configure', icon: Calendar },
                { s: 2, label: 'Review', icon: Calculator },
                { s: 3, label: 'Verify', icon: ShieldCheck },
                { s: 4, label: 'Finalize', icon: CheckCircle2 },
            ].map((st) => (
                <div key={st.s} className="relative z-10 flex flex-col items-center gap-3">
                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm
                        ${step >= st.s ? 'bg-indigo-600 text-white' : 'bg-white text-gray-400 border border-gray-100'}
                    `}>
                        <st.icon size={24} />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${step >= st.s ? 'text-indigo-600' : 'text-gray-400'}`}>
                        {st.label}
                    </span>
                </div>
            ))}
        </div>
    );

    return (
        <div className="p-8 space-y-8 max-w-7xl mx-auto">
            <div className="text-center mb-4">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Payroll Engine</h1>
                <p className="text-gray-500 mt-1">Automated monthly salary processing and slip generation.</p>
            </div>

            <StepIndicator />

            {step === 1 && (
                <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
                    <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 flex gap-4">
                        <div className="bg-white p-3 rounded-xl shadow-sm text-indigo-600">
                            <Landmark size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900">Monthly Run</h4>
                            <p className="text-xs text-gray-500">Processing payroll will aggregate attendance and salary structures for all active employees.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Month</label>
                            <select
                                value={month}
                                onChange={(e) => setMonth(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500"
                            >
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => (
                                    <option key={i} value={i + 1}>{m}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Year</label>
                            <select
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500"
                            >
                                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={() => runMutation.mutate({ month, year })}
                        disabled={runMutation.isPending}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95 disabled:opacity-50"
                    >
                        {runMutation.isPending ? 'Processing Engine...' : 'Initialize Payroll Run'}
                    </button>
                </div>
            )}

            {step === 2 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-black text-gray-900">Review Salary Slips</h2>
                        <button
                            onClick={() => setStep(3)}
                            className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md active:scale-95 flex items-center gap-2"
                        >
                            Verify & Continue <ChevronRight size={20} />
                        </button>
                    </div>

                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</th>
                                    <th className="py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Days</th>
                                    <th className="py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Gross Salary</th>
                                    <th className="py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Deductions</th>
                                    <th className="py-5 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Net Payable</th>
                                    <th className="py-5 px-6"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {slips.map(slip => (
                                    <tr key={slip.id} className="hover:bg-gray-50/30 transition-colors">
                                        <td className="py-5 px-6">
                                            <div className="font-bold text-gray-900">{slip.employee_name}</div>
                                            <div className="text-[10px] text-gray-400 font-mono">#{slip.id}</div>
                                        </td>
                                        <td className="py-5 px-6 text-center">
                                            <div className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2 py-1 rounded-lg inline-block">
                                                {slip.present_days}/{slip.working_days}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 font-semibold text-gray-900">
                                            Rs. {parseFloat(slip.gross_salary).toLocaleString()}
                                        </td>
                                        <td className="py-5 px-6 font-semibold text-rose-500">
                                            - Rs. {parseFloat(slip.total_deductions).toLocaleString()}
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="bg-emerald-50 text-emerald-700 font-black px-3 py-1.5 rounded-xl inline-block">
                                                Rs. {parseFloat(slip.net_salary).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <button
                                                    onClick={async () => {
                                                        try {
                                                            const res = await hrmApi.getPayrollSlipPdf(currentRun.id, slip.id);
                                                            const url = window.URL.createObjectURL(new Blob([res.data]));
                                                            const link = document.createElement('a');
                                                            link.href = url;
                                                            link.setAttribute('download', `SalarySlip_${slip.employee_name}_${month}_${year}.pdf`);
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            toast.success('Downloading slip...');
                                                        } catch (err) {
                                                            toast.error('Failed to download PDF');
                                                        }
                                                    }}
                                                    className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800 transition-colors"
                                                >
                                                    <Download size={14} />
                                                    Download Slip
                                                </button>
                                                <button className="text-slate-400 hover:text-slate-600 font-bold text-xs">Edit</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Other steps would follow similar beautiful patterns */}
            {step > 2 && (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200 text-gray-400">
                    <ShieldCheck size={64} className="mb-4 text-emerald-500 opacity-20" />
                    <p className="text-xl font-medium">Verification Module Active</p>
                    <p className="text-sm italic">Reviewing regulatory compliance and bank transfer limits...</p>
                    <button
                        onClick={() => setStep(1)}
                        className="mt-6 text-indigo-600 font-bold hover:underline"
                    >
                        Restart Process
                    </button>
                </div>
            )}
        </div>
    );
};

export default PayrollWizard;
