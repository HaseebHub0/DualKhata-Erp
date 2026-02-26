import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, Eye,
    MoreHorizontal, CheckCircle2,
    Clock, AlertCircle, Trash2,
    Calendar, User, FileText, X
} from 'lucide-react';
import { financeApi } from '@/api';
import JournalEntryForm from './JournalEntryForm';
import { toast } from 'react-hot-toast';

const JournalEntriesPage = () => {
    const queryClient = useQueryClient();
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const { data: entries = [], isLoading } = useQuery({
        queryKey: ['finance', 'journal-entries'],
        queryFn: () => financeApi.getJournalEntries().then(res => res.data)
    });

    const postMutation = useMutation({
        mutationFn: (id) => financeApi.postJournalEntry(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['finance', 'journal-entries']);
            queryClient.invalidateQueries(['finance', 'accounts']);
            toast.success('Journal entry posted successfully');
        },
        onError: (err) => {
            toast.error(err.response?.data?.error || 'Failed to post entry');
        }
    });

    const StatusBadge = ({ status }) => {
        const styles = {
            draft: 'bg-gray-100 text-gray-700 border-gray-200',
            posted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            void: 'bg-rose-50 text-rose-700 border-rose-200'
        };
        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status]}`}>
                {status.toUpperCase()}
            </span>
        );
    };

    if (showForm) {
        return <JournalEntryForm onCancel={() => setShowForm(false)} onSuccess={() => setShowForm(false)} />;
    }

    return (
        <div className="p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Journal Entries</h1>
                    <p className="text-gray-500 mt-1">Review and manage manual financial transactions.</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-md active:scale-95"
                >
                    <Plus size={20} />
                    New Journal Entry
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <div className="relative w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by description or reference..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 transition-all font-medium h-11"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/80 text-gray-500 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                                <th className="py-4 px-6">Entry Info</th>
                                <th className="py-4 px-6">Description</th>
                                <th className="py-4 px-6 text-right">Debit (Rs.)</th>
                                <th className="py-4 px-6 text-right">Credit (Rs.)</th>
                                <th className="py-4 px-6 text-center">Status</th>
                                <th className="py-4 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <tr><td colSpan="6" className="py-20 text-center text-gray-400 italic font-medium">Loading entries...</td></tr>
                            ) : entries.length > 0 ? (
                                entries.map(entry => (
                                    <tr key={entry.id} className="hover:bg-gray-50 transition-colors group">
                                        <td className="py-4 px-6">
                                            <div className="text-sm font-bold text-gray-900">{entry.entry_number || `JE-${entry.id}`}</div>
                                            <div className="text-xs text-gray-400 flex items-center gap-1.5 mt-1">
                                                <Calendar size={12} /> {entry.date}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 max-w-xs">
                                            <div className="text-sm font-medium text-gray-900 truncate">{entry.description}</div>
                                            <div className="text-xs text-gray-400 mt-1">{entry.reference && `Ref: ${entry.reference}`}</div>
                                        </td>
                                        <td className="py-4 px-6 text-right font-mono font-bold text-emerald-600">
                                            {parseFloat(entry.total_debit).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="py-4 px-6 text-right font-mono font-bold text-rose-600">
                                            {parseFloat(entry.total_credit).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <StatusBadge status={entry.status} />
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                                    <Eye size={18} />
                                                </button>
                                                {entry.status === 'draft' && (
                                                    <button
                                                        onClick={() => postMutation.mutate(entry.id)}
                                                        disabled={postMutation.isPending}
                                                        className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                        title="Post Entry"
                                                    >
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-20 text-center text-gray-400 italic font-medium">
                                        No journal entries found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default JournalEntriesPage;
