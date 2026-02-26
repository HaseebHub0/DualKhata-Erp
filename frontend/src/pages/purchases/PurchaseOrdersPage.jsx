import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, Truck,
    Box, CheckCircle2, XCircle,
    ChevronRight, MoreHorizontal, FileText,
    Package
} from 'lucide-react';
import { purchasesApi } from '../../api';
import { toast } from 'react-hot-toast';

const PurchaseOrdersPage = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');

    const { data: pos, isLoading } = useQuery({
        queryKey: ['purchase-orders', searchTerm],
        queryFn: () => purchasesApi.getOrders({ search: searchTerm }),
    });

    const sendMutation = useMutation({
        mutationFn: (id) => purchasesApi.sendPO(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['purchase-orders']);
            toast.success('PO sent to supplier!');
        },
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'sent': return 'bg-blue-100 text-blue-700';
            case 'received': return 'bg-green-100 text-green-700';
            case 'partial': return 'bg-amber-100 text-amber-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Purchase Orders</h1>
                    <p className="text-gray-500">Inventory procurement tracking</p>
                </div>
                <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                    <Plus size={20} />
                    New PO
                </button>
            </div>

            {/* List View */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search PO # or supplier..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><Filter size={20} /></button>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">PO Number</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Supplier</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Order Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Exp. Delivery</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Total</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-400">Loading POs...</td></tr>
                        ) : (pos?.results || []).length === 0 ? (
                            <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-400">No purchase orders found</td></tr>
                        ) : (pos?.results || []).map((po) => (
                            <tr key={po.id} className="hover:bg-gray-50 transition group">
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-gray-900">{po.po_number}</div>
                                </td>
                                <td className="px-6 py-4 text-gray-600 font-medium">{po.supplier_name}</td>
                                <td className="px-6 py-4 text-gray-500 text-sm">
                                    {new Date(po.date).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-gray-500 text-sm italic">
                                    {po.expected_date ? new Date(po.expected_date).toLocaleDateString() : 'TBD'}
                                </td>
                                <td className="px-6 py-4 text-right font-bold text-gray-900">
                                    ${parseFloat(po.total).toFixed(2)}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusStyle(po.status)}`}>
                                        {po.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                                        {po.status === 'draft' && (
                                            <button
                                                onClick={() => sendMutation.mutate(po.id)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                                                title="Send PO"
                                            >
                                                <Send size={18} />
                                            </button>
                                        )}
                                        {['sent', 'partial'].includes(po.status) && (
                                            <button
                                                className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                                                title="Receive Goods"
                                            >
                                                <Package size={18} />
                                            </button>
                                        )}
                                        <button className="p-1.5 text-gray-400 hover:bg-gray-100 rounded">
                                            <MoreHorizontal size={18} />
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

export default PurchaseOrdersPage;
