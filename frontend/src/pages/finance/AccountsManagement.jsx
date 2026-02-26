import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, ChevronRight,
    ChevronDown, FolderTree, CreditCard,
    MoreHorizontal, MoreVertical, Edit3, Trash2,
    Eye, AlertCircle, RefreshCcw
} from 'lucide-react';
import { financeApi } from '@/api';
import { toast } from 'react-hot-toast';

const AccountsManagement = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRows, setExpandedRows] = useState(new Set());

    // Queries
    const { data: accountsData, isLoading } = useQuery({
        queryKey: ['finance', 'accounts'],
        queryFn: () => financeApi.getAccounts().then(res => res.data)
    });
    const accounts = accountsData?.results || [];

    const refreshMutation = useMutation({
        mutationFn: financeApi.refreshBalances,
        onSuccess: () => {
            queryClient.invalidateQueries(['finance', 'accounts']);
            toast.success('Balances updated from ledger');
        }
    });

    // Helper: Build Tree Structure
    const buildTree = (list) => {
        const map = {};
        const roots = [];

        list.forEach(item => {
            map[item.id] = { ...item, children: [] };
        });

        list.forEach(item => {
            if (item.parent && map[item.parent]) {
                map[item.parent].children.push(map[item.id]);
            } else {
                roots.push(map[item.id]);
            }
        });

        return roots;
    };

    const toggleExpand = (id) => {
        const newExpanded = new Set(expandedRows);
        if (newExpanded.has(id)) newExpanded.delete(id);
        else newExpanded.add(id);
        setExpandedRows(newExpanded);
    };

    const treeData = buildTree(accounts.filter(a =>
        a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.code.includes(searchTerm)
    ));

    const AccountRow = ({ node, depth = 0 }) => {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedRows.has(node.id);

        return (
            <>
                <tr className="hover:bg-gray-50 border-b border-gray-100 transition-colors group">
                    <td className="py-4 px-6">
                        <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 1.5}rem` }}>
                            {hasChildren ? (
                                <button
                                    onClick={() => toggleExpand(node.id)}
                                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                                >
                                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                </button>
                            ) : (
                                <div className="w-6" />
                            )}
                            <span className="font-mono text-xs text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
                                {node.code}
                            </span>
                            <span className="font-medium text-gray-900 ml-1">{node.name}</span>
                            {node.is_system && (
                                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
                                    System
                                </span>
                            )}
                        </div>
                    </td>
                    <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold
                            ${node.type_name === 'Asset' ? 'bg-blue-50 text-blue-700' :
                                node.type_name === 'Liability' ? 'bg-amber-50 text-amber-700' :
                                    node.type_name === 'Equity' ? 'bg-purple-50 text-purple-700' :
                                        node.type_name === 'Income' ? 'bg-emerald-50 text-emerald-700' :
                                            'bg-rose-50 text-rose-700'}
                        `}>
                            {node.type_name}
                        </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-medium text-gray-900">
                        {parseFloat(node.current_balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded">
                                <Edit3 size={16} />
                            </button>
                            {!node.is_system && (
                                <button className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded">
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    </td>
                </tr>
                {isExpanded && node.children.map(child => (
                    <AccountRow key={child.id} node={child} depth={depth + 1} />
                ))}
            </>
        );
    };

    return (
        <div className="p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Chart of Accounts</h1>
                    <p className="text-gray-500 mt-1">Manage your financial structure and track real-time balances.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => refreshMutation.mutate()}
                        disabled={refreshMutation.isPending}
                        className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all font-medium shadow-sm active:scale-95 disabled:opacity-50"
                    >
                        <RefreshCcw size={18} className={refreshMutation.isPending ? 'animate-spin' : ''} />
                        Update Balances
                    </button>
                    <button className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-md shadow-indigo-100 active:scale-95">
                        <Plus size={20} />
                        Add New Account
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Assets', val: (accounts || []).filter(a => a.type_name === 'Asset').reduce((s, a) => s + parseFloat(a.current_balance), 0), color: 'blue' },
                    { label: 'Total Liabilities', val: (accounts || []).filter(a => a.type_name === 'Liability').reduce((s, a) => s + parseFloat(a.current_balance), 0), color: 'amber' },
                    { label: 'Total Equity', val: (accounts || []).filter(a => a.type_name === 'Equity').reduce((s, a) => s + parseFloat(a.current_balance), 0), color: 'purple' },
                    { label: 'Working Capital', val: 0, color: 'emerald' }, // Placeholder
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
                        <p className={`text-2xl font-bold mt-2 text-${stat.color}-600`}>
                            Rs. {stat.val.toLocaleString()}
                        </p>
                    </div>
                ))}
            </div>

            {/* Search & Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <div className="relative w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/80 text-gray-500 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                                <th className="py-4 px-6">Account Name & Code</th>
                                <th className="py-4 px-6">Type</th>
                                <th className="py-4 px-6 text-right">Current Balance</th>
                                <th className="py-4 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <RefreshCcw className="animate-spin text-indigo-500" size={32} />
                                            <span className="text-gray-500 font-medium">Loading Chart of Accounts...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : treeData.length > 0 ? (
                                treeData.map(node => (
                                    <AccountRow key={node.id} node={node} />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3 text-gray-400">
                                            <FolderTree size={48} />
                                            <p className="text-lg font-medium">No accounts found</p>
                                        </div>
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

export default AccountsManagement;
