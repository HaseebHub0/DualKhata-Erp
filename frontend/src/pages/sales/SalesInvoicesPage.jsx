import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, MoreHorizontal,
    CreditCard, Download, ExternalLink,
    FileText, CheckCircle2, AlertCircle, Clock
} from 'lucide-react';
import { salesApi } from '../../api';
import { toast } from 'react-hot-toast';

const SalesInvoicesPage = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');

    const { data: invoices, isLoading } = useQuery({
        queryKey: ['sales-invoices', searchTerm],
        queryFn: () => salesApi.getInvoices({ search: searchTerm }),
    });

    const invoiceList = invoices?.results || [];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-700';
            case 'partial': return 'bg-amber-100 text-amber-700';
            case 'overdue': return 'bg-red-100 text-red-700';
            case 'sent': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const handleDownloadPdf = async (id) => {
        try {
            const blob = await salesApi.getInvoicePdf(id);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `INV-${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            toast.error('Failed to download PDF');
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
                    <p className="text-gray-500">Billing and payment tracking</p>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition">
                        <Download size={20} />
                        Export
                    </button>
                    <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                        <Plus size={20} />
                        New Invoice
                    </button>
                </div>
            </div>

            {/* Aging Summary Card - simplified */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs text-gray-500 font-medium">TOTAL OUTSTANDING</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        ${invoiceList.reduce((acc, inv) => acc + parseFloat(inv.balance_due || 0), 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs text-green-600 font-medium uppercase tracking-wider">Collected</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        ${invoiceList.reduce((acc, inv) => acc + parseFloat(inv.paid_amount || 0), 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs text-red-600 font-medium uppercase tracking-wider">Overdue</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        ${invoiceList.filter(i => i.status === 'overdue').reduce((acc, inv) => acc + parseFloat(inv.balance_due || 0), 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs text-amber-600 font-medium uppercase tracking-wider">Partial</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                        {invoiceList.filter(i => i.status === 'partial').length} Invoices
                    </p>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex gap-4 items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search invoices..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><Filter size={20} /></button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Invoice</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Due Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Amount</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Balance</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-400">Loading invoices...</td></tr>
                        ) : invoiceList.length === 0 ? (
                            <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-400">No invoices found</td></tr>
                        ) : invoiceList.map((inv) => (
                            <tr key={inv.id} className="hover:bg-gray-50 transition group">
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-gray-900">#{inv.invoice_number}</div>
                                    <div className="text-[10px] text-gray-400 font-medium">Created {new Date(inv.date).toLocaleDateString()}</div>
                                </td>
                                <td className="px-6 py-4 text-gray-600 font-medium">{inv.customer_name}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-1.5 text-gray-500 text-sm">
                                        <Clock size={14} className={new Date(inv.due_date) < new Date() ? 'text-red-500' : ''} />
                                        {new Date(inv.due_date).toLocaleDateString()}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right font-medium text-gray-900">
                                    ${parseFloat(inv.total).toFixed(2)}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className={`font-bold ${parseFloat(inv.balance_due) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                        ${parseFloat(inv.balance_due).toFixed(2)}
                                    </div>
                                    <div className="text-[10px] text-gray-400 line-through">${parseFloat(inv.paid_amount).toFixed(2)} paid</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${getStatusStyle(inv.status)}`}>
                                        {inv.status === 'paid' ? <CheckCircle2 size={12} /> : inv.status === 'overdue' ? <AlertCircle size={12} /> : null}
                                        {inv.status}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                                        <button className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded" title="Record Payment">
                                            <CreditCard size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDownloadPdf(inv.id)}
                                            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded"
                                            title="Download PDF"
                                        >
                                            <FileText size={18} />
                                        </button>
                                        <button className="p-1.5 text-gray-400 hover:bg-gray-100 rounded">
                                            <ExternalLink size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SalesInvoicesPage;
