import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, Download,
    MoreHorizontal, UserPlus, Phone,
    Mail, MapPin, CreditCard, UserCheck
} from 'lucide-react';
import salesApi from '../../api/salesApi';
import { toast } from 'react-hot-toast';

const CustomersPage = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data: customers, isLoading } = useQuery({
        queryKey: ['customers', searchTerm],
        queryFn: () => salesApi.getCustomers({ search: searchTerm }),
    });

    const customerList = customers?.results || [];

    const stats = [
        { label: 'Total Customers', value: customerList.length, icon: UserPlus, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Active', value: customerList.filter(c => c.is_active).length, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Outstanding Balance', value: `$${customerList.reduce((acc, c) => acc + parseFloat(c.outstanding_balance || 0), 0).toFixed(2)}`, icon: CreditCard, color: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
                    <p className="text-gray-500">Manage your clients and their financial status</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                    <Plus size={20} />
                    Add Customer
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className={`${stat.bg} p-3 rounded-lg`}>
                            <stat.icon className={stat.color} size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{stat.label}</p>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name, email, phone..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <Filter size={18} />
                        Filters
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <Download size={18} />
                        Export
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Customer</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Contact</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Outstanding</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">Loading customers...</td></tr>
                        ) : customerList.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No customers found</td></tr>
                        ) : customerList.map((customer) => (
                            <tr key={customer.id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-900">{customer.name}</div>
                                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                        <MapPin size={12} /> {customer.city || 'N/A'}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-600 flex items-center gap-1">
                                        <Mail size={14} className="text-gray-400" /> {customer.email || 'N/A'}
                                    </div>
                                    <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                                        <Phone size={14} className="text-gray-400" /> {customer.phone || 'N/A'}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${customer.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {customer.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className={`font-semibold ${parseFloat(customer.outstanding_balance) > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                                        {parseFloat(customer.outstanding_balance).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                    </div>
                                    <div className="text-xs text-gray-500 italic">Limit: ${customer.credit_limit}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <button className="p-2 hover:bg-gray-100 rounded-full transition">
                                        <MoreHorizontal size={20} className="text-gray-400" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CustomersPage;
