import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, MoreHorizontal,
    FileText, ShoppingBag, Clock, CheckCircle,
    XCircle, Send, FileInput
} from 'lucide-react';
import { salesApi } from '../../api';
import { toast } from 'react-hot-toast';

const SalesOrdersPage = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');

    const { data: orders, isLoading } = useQuery({
        queryKey: ['sales-orders', searchTerm],
        queryFn: () => salesApi.getOrders({ search: searchTerm }),
    });

    const orderList = orders?.results || [];

    const confirmMutation = useMutation({
        mutationFn: (id) => salesApi.confirmOrder(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['sales-orders']);
            toast.success('Order confirmed!');
        },
    });

    const convertMutation = useMutation({
        mutationFn: (id) => salesApi.convertToInvoice(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['sales-orders']);
            toast.success('Invoice generated!');
        },
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'confirmed': return 'bg-blue-100 text-blue-700';
            case 'shipped': return 'bg-purple-100 text-purple-700';
            case 'delivered': return 'bg-green-100 text-green-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sales Orders</h1>
                    <p className="text-gray-500">Track and manage customer orders</p>
                </div>
                <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                    <Plus size={20} />
                    New Order
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><ShoppingBag size={20} /></div>
                    <div>
                        <p className="text-xs text-gray-500">Total Orders</p>
                        <p className="font-bold">{orderList.length}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <div className="bg-amber-50 p-2 rounded-lg text-amber-600"><Clock size={20} /></div>
                    <div>
                        <p className="text-xs text-gray-500">Pending</p>
                        <p className="font-bold">{orderList.filter(o => o.status === 'draft').length}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <div className="bg-green-50 p-2 rounded-lg text-green-600"><CheckCircle size={20} /></div>
                    <div>
                        <p className="text-xs text-gray-500">Delivered</p>
                        <p className="font-bold">{orderList.filter(o => o.status === 'delivered').length}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <div className="bg-red-50 p-2 rounded-lg text-red-600"><XCircle size={20} /></div>
                    <div>
                        <p className="text-xs text-gray-500">Cancelled</p>
                        <p className="font-bold">{orderList.filter(o => o.status === 'cancelled').length}</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex gap-4 items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search orders..."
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
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Order Details</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-400">Loading orders...</td></tr>
                        ) : orderList.length === 0 ? (
                            <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-400">No orders found</td></tr>
                        ) : orderList.map((order) => (
                            <tr key={order.id} className="hover:bg-gray-50 transition group">
                                <td className="px-6 py-4 font-medium text-gray-900">#{order.order_number}</td>
                                <td className="px-6 py-4 text-gray-600">{order.customer_name}</td>
                                <td className="px-6 py-4 text-gray-500 text-sm">{new Date(order.date).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-gray-900">${parseFloat(order.total).toFixed(2)}</div>
                                    <div className="text-[10px] text-gray-400 font-medium">Incl. Tax</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${getStatusStyle(order.status)}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                                        {order.status === 'draft' && (
                                            <button
                                                onClick={() => confirmMutation.mutate(order.id)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                                                title="Confirm Order"
                                            >
                                                <CheckCircle size={18} />
                                            </button>
                                        )}
                                        {order.status === 'confirmed' && (
                                            <button
                                                onClick={() => convertMutation.mutate(order.id)}
                                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded"
                                                title="Convert to Invoice"
                                            >
                                                <FileInput size={18} />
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

export default SalesOrdersPage;
