import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Users, UserPlus, Shield,
    MoreVertical, Edit2, Trash2,
    CheckCircle2, XCircle, Search,
    Filter, Mail, Phone, Calendar
} from 'lucide-react';
import { authApi } from '@/api';
import { toast } from 'react-hot-toast';

export default function UserManagementPage() {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Queries
    const { data: users, isLoading } = useQuery({
        queryKey: ['admin_users'],
        queryFn: () => authApi.getUsers().then(res => res.data)
    });

    const { data: roles } = useQuery({
        queryKey: ['admin_roles'],
        queryFn: () => authApi.getRoles().then(res => res.data)
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: (data) => authApi.createUser(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin_users']);
            toast.success('User created successfully');
            setIsModalOpen(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => authApi.updateUser(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin_users']);
            toast.success('User updated successfully');
            setIsModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => authApi.deleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['admin_users']);
            toast.success('User removed from organization');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        if (selectedUser) {
            updateMutation.mutate({ id: selectedUser.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    if (isLoading) return <div className="p-10 animate-pulse space-y-4">
        <div className="h-10 bg-gray-100 rounded-xl w-1/4" />
        <div className="h-64 bg-gray-100 rounded-3xl" />
    </div>;

    return (
        <div className="p-8 space-y-10 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Users size={32} className="text-indigo-600" />
                        User <span className="text-indigo-600">Management</span>
                    </h1>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mt-2 ml-1">Team Access Control</p>
                </div>
                <button
                    onClick={() => { setSelectedUser(null); setIsModalOpen(true); }}
                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3"
                >
                    <UserPlus size={20} />
                    Add Team Member
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Members', val: users?.length || 0, color: 'indigo' },
                    { label: 'Active Sessions', val: users?.filter(u => u.is_active).length || 0, color: 'emerald' },
                    { label: 'System Roles', val: roles?.length || 0, color: 'amber' },
                ].map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
                        <h3 className={`text-4xl font-black mt-2 text-${s.color}-600`}>{s.val}</h3>
                    </div>
                ))}
            </div>

            {/* User List Table */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                        <input
                            type="text"
                            placeholder="Find team member..."
                            className="pl-12 pr-6 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold w-80 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                    <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors">
                        <Filter size={18} />
                        <span className="text-xs font-black uppercase tracking-widest">Filter Role</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Member</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role/Permission</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {users?.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="py-6 px-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-lg">
                                                {user.first_name?.[0] || user.username[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900">{user.first_name} {user.last_name}</p>
                                                <p className="text-xs text-slate-400 font-medium">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-8">
                                        <div className="flex items-center gap-2">
                                            <Shield size={14} className="text-indigo-400" />
                                            <span className="text-xs font-black text-slate-600 uppercase tracking-tight">
                                                {roles?.find(r => r.id === user.role)?.name?.replace('_', ' ') || 'Member'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-6 px-8">
                                        {user.is_active ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest">
                                                <CheckCircle2 size={12} /> Active
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                                <XCircle size={12} /> Suspended
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-6 px-8 text-xs font-bold text-slate-400">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="py-6 px-8 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => { setSelectedUser(user); setIsModalOpen(true); }}
                                                className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-xl transition-all"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => { if (confirm('Remove this member?')) deleteMutation.mutate(user.id); }}
                                                className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-md bg-slate-900/40">
                    <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-10 border-b border-slate-50 flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900">
                                    {selectedUser ? 'Update Member' : 'Add Team Member'}
                                </h3>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Configure workspace permissions</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                                <input name="username" defaultValue={selectedUser?.username} required className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-100" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                <input name="email" type="email" defaultValue={selectedUser?.email} required className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-100" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                                <input name="first_name" defaultValue={selectedUser?.first_name} required className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-100" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                                <input name="last_name" defaultValue={selectedUser?.last_name} required className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-100" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Role</label>
                                <select name="role" defaultValue={selectedUser?.role} className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-100">
                                    <option value="">Select Role</option>
                                    {roles?.map(r => <option key={r.id} value={r.id}>{r.name.replace('_', ' ').toUpperCase()}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                                <input name="phone" defaultValue={selectedUser?.phone} className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-100" />
                            </div>

                            <div className="col-span-2 pt-6 flex gap-4">
                                <button type="submit" className="flex-1 bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
                                    {selectedUser ? 'Save Changes' : 'Invite Member'}
                                </button>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-10 py-5 text-slate-400 font-black uppercase tracking-widest hover:text-slate-900 transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
