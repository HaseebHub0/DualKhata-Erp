import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Trash2, Save, X,
    AlertCircle, CheckCircle2,
    FileText, Calendar, Hash
} from 'lucide-react';
import { financeApi } from '@/api';
import { toast } from 'react-hot-toast';

const JournalEntryForm = ({ onCancel, onSuccess }) => {
    const queryClient = useQueryClient();
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [description, setDescription] = useState('');
    const [reference, setReference] = useState('');
    const [lines, setLines] = useState([
        { account: '', debit: 0, credit: 0, description: '' },
        { account: '', debit: 0, credit: 0, description: '' }
    ]);

    const { data: accounts = [] } = useQuery({
        queryKey: ['finance', 'accounts'],
        queryFn: () => financeApi.getAccounts().then(res => res.data)
    });

    const createMutation = useMutation({
        mutationFn: financeApi.createJournalEntry,
        onSuccess: () => {
            queryClient.invalidateQueries(['finance', 'journal-entries']);
            toast.success('Journal entry created successfully');
            onSuccess?.();
        },
        onError: (err) => {
            toast.error(err.response?.data?.error || 'Failed to create entry');
        }
    });

    const addLine = () => {
        setLines([...lines, { account: '', debit: 0, credit: 0, description: '' }]);
    };

    const removeLine = (index) => {
        if (lines.length <= 2) return;
        setLines(lines.filter((_, i) => i !== index));
    };

    const updateLine = (index, field, value) => {
        const newLines = [...lines];
        if (field === 'debit' && value > 0) newLines[index].credit = 0;
        if (field === 'credit' && value > 0) newLines[index].debit = 0;
        newLines[index][field] = value;
        setLines(newLines);
    };

    const totalDebit = lines.reduce((sum, line) => sum + parseFloat(line.debit || 0), 0);
    const totalCredit = lines.reduce((sum, line) => sum + parseFloat(line.credit || 0), 0);
    const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isBalanced) return;

        createMutation.mutate({
            date,
            description,
            reference,
            lines: lines.filter(l => l.account && (l.debit > 0 || l.credit > 0))
        });
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden max-w-5xl mx-auto">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2 rounded-lg text-white">
                        <FileText size={20} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">New Journal Entry</h2>
                        <p className="text-sm text-gray-500">Record a manual double-entry transaction.</p>
                    </div>
                </div>
                <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-all">
                    <X size={20} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
                {/* Header Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar size={14} /> Transaction Date
                        </label>
                        <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Hash size={14} /> Reference Number
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. JV/2024/001"
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Description / Narration</label>
                        <input
                            type="text"
                            required
                            placeholder="What is this entry for?"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>
                </div>

                {/* Lines Table */}
                <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                                <th className="py-4 px-6 w-1/3">Account</th>
                                <th className="py-4 px-6 w-1/4 text-right">Debit (Rs.)</th>
                                <th className="py-4 px-6 w-1/4 text-right">Credit (Rs.)</th>
                                <th className="py-4 px-6">Narration</th>
                                <th className="py-4 px-6 text-center"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 font-medium">
                            {lines.map((line, idx) => (
                                <tr key={idx} className="group hover:bg-gray-50 transition-colors">
                                    <td className="p-3">
                                        <select
                                            required
                                            value={line.account}
                                            onChange={(e) => updateLine(idx, 'account', e.target.value)}
                                            className="w-full bg-transparent border-none focus:ring-2 focus:ring-indigo-500 rounded-lg py-2"
                                        >
                                            <option value="">Select Account...</option>
                                            {accounts.map(acc => (
                                                <option key={acc.id} value={acc.id}>[{acc.code}] {acc.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="p-3">
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={line.debit || ''}
                                            onChange={(e) => updateLine(idx, 'debit', parseFloat(e.target.value))}
                                            placeholder="0.00"
                                            className="w-full text-right bg-transparent border-none focus:ring-2 focus:ring-emerald-500 rounded-lg py-2 font-mono"
                                        />
                                    </td>
                                    <td className="p-3">
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={line.credit || ''}
                                            onChange={(e) => updateLine(idx, 'credit', parseFloat(e.target.value))}
                                            placeholder="0.00"
                                            className="w-full text-right bg-transparent border-none focus:ring-2 focus:ring-rose-500 rounded-lg py-2 font-mono"
                                        />
                                    </td>
                                    <td className="p-3">
                                        <input
                                            type="text"
                                            value={line.description}
                                            onChange={(e) => updateLine(idx, 'description', e.target.value)}
                                            placeholder="Optional line memo"
                                            className="w-full bg-transparent border-none focus:ring-2 focus:ring-indigo-500 rounded-lg py-2 text-sm"
                                        />
                                    </td>
                                    <td className="p-3 text-center">
                                        <button
                                            type="button"
                                            onClick={() => removeLine(idx)}
                                            className="p-2 text-gray-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="bg-gray-900 border-t border-gray-800">
                                <td className="py-4 px-6 flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={addLine}
                                        className="text-xs text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all"
                                    >
                                        <Plus size={14} /> Add Line Item
                                    </button>
                                </td>
                                <td className="py-4 px-6 text-right font-mono text-emerald-400 text-lg">
                                    {totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </td>
                                <td className="py-4 px-6 text-right font-mono text-rose-400 text-lg">
                                    {totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </td>
                                <td colSpan="2" className="py-4 px-6">
                                    {isBalanced ? (
                                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase">
                                            <CheckCircle2 size={16} /> Balanced
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-amber-500 text-xs font-bold uppercase">
                                            <AlertCircle size={16} /> Not Balanced
                                        </div>
                                    )}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Submit Actions */}
                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all font-medium"
                    >
                        Discard Changes
                    </button>
                    <button
                        type="submit"
                        disabled={!isBalanced || createMutation.isPending}
                        className={`flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold transition-all shadow-lg active:scale-95 disabled:grayscale disabled:opacity-50
                            ${isBalanced ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100' : 'bg-gray-400 cursor-not-allowed shadow-none'}
                        `}
                    >
                        <Save size={20} />
                        {createMutation.isPending ? 'Posting...' : 'Post Journal Entry'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default JournalEntryForm;
