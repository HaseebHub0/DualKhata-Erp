import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter, Phone,
    Mail, MapPin, Building2, UserCheck,
    ShieldAlert, CreditCard
} from 'lucide-react';
import { purchasesApi } from '../../api';
import { toast } from 'react-hot-toast';

const SuppliersPage = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');

    const { data: suppliers, isLoading } = useQuery({
        queryKey: ['suppliers', searchTerm],
        queryFn: () => purchasesApi.getSuppliers({ search: searchTerm }),
    });

    const supplierList = suppliers?.results || [];

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
                    <p className="text-gray-500">Manage your vendors and supply chain partners</p>
                </div>
                <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                    <Plus size={20} />
                    Add Supplier
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-gray-500">Total Suppliers</p>
                            <p className="text-2xl font-bold mt-1">{supplierList.length}</p>
                        </div>
                        <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Building2 size={24} /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-gray-500">Active Vendors</p>
                            <p className="text-2xl font-bold mt-1 text-green-600">
                                {supplierList.filter(s => s.is_active).length}
                            </p>
                        </div>
                        <div className="bg-green-50 p-2 rounded-lg text-green-600"><UserCheck size={24} /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-gray-500">Total Payables</p>
                            <p className="text-2xl font-bold mt-1 text-red-600">
                                ${supplierList.reduce((acc, s) => acc + parseFloat(s.outstanding_balance || 0), 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="bg-red-50 p-2 rounded-lg text-red-600"><CreditCard size={24} /></div>
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex gap-4 items-center mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name, NTN, contact..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><Filter size={20} /></button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {isLoading ? (
                    <div className="col-span-2 text-center py-10 text-gray-400">Loading vendors...</div>
                ) : supplierList.length === 0 ? (
                    <div className="col-span-2 text-center py-10 text-gray-400">No suppliers found</div>
                ) : supplierList.map((supplier) => (
                    <div key={supplier.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">{supplier.name}</h3>
                                <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wide">NTN: {supplier.ntn || 'N/A'}</p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${supplier.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                }`}>
                                {supplier.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Mail size={16} className="text-gray-400" /> {supplier.email || 'No email provided'}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Phone size={16} className="text-gray-400" /> {supplier.phone || 'No phone provided'}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <MapPin size={16} className="text-gray-400" /> {supplier.address || 'No address'}
                            </div>
                        </div>

                        <div className="mt-5 pt-5 border-t border-gray-50 flex items-center justify-between">
                            <div>
                                <p className="text-[10px] text-gray-400 font-bold uppercase">Outstanding</p>
                                <p className={`font-bold ${parseFloat(supplier.outstanding_balance) > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                                    ${parseFloat(supplier.outstanding_balance).toLocaleString()}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-400 font-bold uppercase leading-tight">Payment Terms</p>
                                <p className="text-sm font-medium text-gray-700 leading-tight mt-1">{supplier.payment_terms || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SuppliersPage;
