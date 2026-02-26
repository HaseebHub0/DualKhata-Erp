import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Building2, Briefcase,
    DollarSign, Edit3, Trash2,
    Settings, ShieldCheck, Info, X
} from 'lucide-react';
import { hrmApi } from '@/api';
import { toast } from 'react-hot-toast';

const SectionHeader = ({ title, icon: Icon, onAdd }) => (
    <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100">
                <Icon size={20} />
            </div>
            <h2 className="text-xl font-black text-gray-900">{title}</h2>
        </div>
        <button
            onClick={onAdd}
            className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl h-10 hover:bg-gray-50 font-bold text-sm transition-all shadow-sm active:scale-95"
        >
            <Plus size={18} /> Add New
        </button>
    </div>
);

const HRSettings = () => {
    const queryClient = useQueryClient();
    const [activeSection, setActiveSection] = useState('departments');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState(null); // 'department', 'designation', 'component'
    const [formData, setFormData] = useState({});

    // Queries
    const { data: deptsData } = useQuery({
        queryKey: ['hrm', 'departments'],
        queryFn: () => hrmApi.getDepartments().then(res => res.data)
    });
    const departments = Array.isArray(deptsData?.results) ? deptsData.results : (Array.isArray(deptsData) ? deptsData : []);

    const { data: desData } = useQuery({
        queryKey: ['hrm', 'designations'],
        queryFn: () => hrmApi.getDesignations().then(res => res.data)
    });
    const designations = Array.isArray(desData?.results) ? desData.results : (Array.isArray(desData) ? desData : []);

    const { data: compsData } = useQuery({
        queryKey: ['hrm', 'salary-components'],
        queryFn: () => hrmApi.getSalaryComponents().then(res => res.data)
    });
    const components = Array.isArray(compsData?.results) ? compsData.results : (Array.isArray(compsData) ? compsData : []);

    // Mutations - CREATE
    const createDeptMutation = useMutation({
        mutationFn: hrmApi.createDepartment,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'departments']);
            toast.success('Department created');
            setIsModalOpen(false);
        }
    });

    const createDesMutation = useMutation({
        mutationFn: hrmApi.createDesignation,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'designations']);
            toast.success('Designation created');
            setIsModalOpen(false);
        }
    });

    const createCompMutation = useMutation({
        mutationFn: hrmApi.createSalaryComponent,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'salary-components']);
            toast.success('Salary component created');
            setIsModalOpen(false);
        }
    });

    // Mutations - UPDATE
    const updateDeptMutation = useMutation({
        mutationFn: ({ id, data }) => hrmApi.updateDepartment(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'departments']);
            toast.success('Department updated');
            setIsModalOpen(false);
        }
    });

    const updateDesMutation = useMutation({
        mutationFn: ({ id, data }) => hrmApi.updateDesignation(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'designations']);
            toast.success('Designation updated');
            setIsModalOpen(false);
        }
    });

    const updateCompMutation = useMutation({
        mutationFn: ({ id, data }) => hrmApi.updateSalaryComponent(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'salary-components']);
            toast.success('Salary component updated');
            setIsModalOpen(false);
        }
    });

    // Mutations - DELETE
    const deleteDeptMutation = useMutation({
        mutationFn: hrmApi.deleteDepartment,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'departments']);
            toast.success('Department deleted');
        }
    });

    const deleteDesMutation = useMutation({
        mutationFn: hrmApi.deleteDesignation,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'designations']);
            toast.success('Designation deleted');
        }
    });

    const deleteCompMutation = useMutation({
        mutationFn: hrmApi.deleteSalaryComponent,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'salary-components']);
            toast.success('Salary component deleted');
        }
    });

    const handleAdd = (type) => {
        setModalType(type);
        if (type === 'component') {
            setFormData({
                component_type: 'earning',
                is_taxable: true,
                is_fixed: true,
                default_amount: 0
            });
        } else {
            setFormData({});
        }
        setIsModalOpen(true);
    };

    const handleEdit = (type, item) => {
        setModalType(type);
        setFormData(item);
        setIsModalOpen(true);
    };

    const handleDelete = (type, id) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            if (type === 'department') deleteDeptMutation.mutate(id);
            if (type === 'designation') deleteDesMutation.mutate(id);
            if (type === 'component') deleteCompMutation.mutate(id);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const isEdit = !!formData.id;

        if (modalType === 'department') {
            isEdit
                ? updateDeptMutation.mutate({ id: formData.id, data: formData })
                : createDeptMutation.mutate(formData);
        } else if (modalType === 'designation') {
            isEdit
                ? updateDesMutation.mutate({ id: formData.id, data: formData })
                : createDesMutation.mutate(formData);
        } else if (modalType === 'component') {
            isEdit
                ? updateCompMutation.mutate({ id: formData.id, data: formData })
                : createCompMutation.mutate(formData);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto flex gap-10">
            {/* Sidebar Navigation */}
            <div className="w-72 space-y-2">
                {[
                    { id: 'departments', label: 'Departments', icon: Building2 },
                    { id: 'designations', label: 'Designations', icon: Briefcase },
                    { id: 'components', label: 'Salary Components', icon: DollarSign },
                    { id: 'policies', label: 'HR Policies', icon: ShieldCheck },
                ].map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id)}
                        className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all text-sm
                            ${activeSection === item.id
                                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 ring-4 ring-indigo-50'
                                : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'}
                        `}
                    >
                        <item.icon size={20} />
                        {item.label}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-h-[600px]">
                {activeSection === 'departments' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Departments" icon={Building2} onAdd={() => handleAdd('department')} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {departments.map(dept => (
                                <div key={dept.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center group">
                                    <div>
                                        <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{dept.name}</h4>
                                        <p className="text-[10px] text-gray-400 font-black uppercase mt-1">ID: #{dept.id} | Status: {dept.is_active ? 'Active' : 'Inactive'}</p>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit('department', dept)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit3 size={16} /></button>
                                        <button onClick={() => handleDelete('department', dept.id)} className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSection === 'designations' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Designations" icon={Briefcase} onAdd={() => handleAdd('designation')} />
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th className="py-4 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Name</th>
                                        <th className="py-4 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Department</th>
                                        <th className="py-4 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {designations.map(des => (
                                        <tr key={des.id} className="hover:bg-gray-50/30 transition-colors">
                                            <td className="py-4 px-6 font-bold text-gray-900 text-sm">{des.name}</td>
                                            <td className="py-4 px-6">
                                                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase px-2 py-1 rounded-lg">
                                                    {des.department_name}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 flex gap-2">
                                                <button onClick={() => handleEdit('designation', des)} className="text-gray-400 hover:text-indigo-600"><Edit3 size={16} /></button>
                                                <button onClick={() => handleDelete('designation', des.id)} className="text-gray-400 hover:text-rose-600"><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeSection === 'components' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Salary Components" icon={DollarSign} onAdd={() => handleAdd('component')} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {components.map(comp => (
                                <div key={comp.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                                    <div className={`absolute top-0 right-0 h-24 w-24 -mr-8 -mt-8 rounded-full opacity-5 
                                        ${comp.component_type === 'earning' ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                    />
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="text-lg font-black text-gray-900">{comp.name}</h4>
                                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md
                                                ${comp.component_type === 'earning' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}
                                            `}>
                                                {comp.component_type}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleEdit('component', comp)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit3 size={16} /></button>
                                            <button onClick={() => handleDelete('component', comp.id)} className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end border-t border-gray-50 pt-4 mt-4">
                                        <div className="flex gap-4">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">Taxable</span>
                                                <span className="text-xs font-bold text-gray-900">{comp.is_taxable ? 'Yes' : 'No'}</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">Nature</span>
                                                <span className="text-xs font-bold text-gray-900">{comp.is_fixed ? 'Fixed' : 'Variable'}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-bold text-gray-400 uppercase">Default</p>
                                            <p className="font-black text-gray-900">Rs. {comp.default_amount}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSection === 'policies' && (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                        <Info size={48} className="mb-4 opacity-20" />
                        <p className="text-lg font-medium">Policy Configuration Module</p>
                        <p className="text-sm italic">Define workspace hours, leave rules, and tax brackets.</p>
                    </div>
                )}
            </div>

            {/* Creation Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-2xl font-black text-gray-900">
                                    {formData.id ? 'Edit' : 'Add'} {modalType === 'department' ? 'Department' : modalType === 'designation' ? 'Designation' : 'Salary Component'}
                                </h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={24} className="text-gray-400" />
                                </button>
                            </div>

                            <form onSubmit={handleFormSubmit} className="space-y-6">
                                {modalType === 'department' && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Department Name</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-300"
                                            placeholder="e.g. Finance & Accounts"
                                            value={formData.name || ''}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                )}

                                {modalType === 'designation' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Designation Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="e.g. Senior Accountant"
                                                value={formData.name || ''}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Department</label>
                                            <select
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                value={formData.department || ''}
                                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                            >
                                                <option value="">Select Department</option>
                                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                            </select>
                                        </div>
                                    </>
                                )}

                                {modalType === 'component' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Component Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="e.g. Basic Salary"
                                                value={formData.name || ''}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Type</label>
                                                <select
                                                    className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900"
                                                    value={formData.component_type || 'earning'}
                                                    onChange={(e) => setFormData({ ...formData, component_type: e.target.value })}
                                                >
                                                    <option value="earning">Earning</option>
                                                    <option value="deduction">Deduction</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Default Amount</label>
                                                <input
                                                    type="number"
                                                    required
                                                    className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900"
                                                    value={formData.default_amount || 0}
                                                    onChange={(e) => setFormData({ ...formData, default_amount: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-6 mt-2">
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="w-5 h-5 rounded-lg border-gray-200 text-indigo-600 focus:ring-indigo-500"
                                                    checked={formData.is_taxable ?? true}
                                                    onChange={(e) => setFormData({ ...formData, is_taxable: e.target.checked })}
                                                />
                                                <span className="text-xs font-bold text-gray-600 group-hover:text-gray-900 transition-colors uppercase tracking-widest">Taxable</span>
                                            </label>
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="w-5 h-5 rounded-lg border-gray-200 text-indigo-600 focus:ring-indigo-500"
                                                    checked={formData.is_fixed ?? true}
                                                    onChange={(e) => setFormData({ ...formData, is_fixed: e.target.checked })}
                                                />
                                                <span className="text-xs font-bold text-gray-600 group-hover:text-gray-900 transition-colors uppercase tracking-widest">Fixed Amount</span>
                                            </label>
                                        </div>
                                    </>
                                )}

                                <button
                                    type="submit"
                                    disabled={
                                        createDeptMutation.isPending || createDesMutation.isPending || createCompMutation.isPending ||
                                        updateDeptMutation.isPending || updateDesMutation.isPending || updateCompMutation.isPending
                                    }
                                    className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 disabled:opacity-50"
                                >
                                    {formData.id ? 'Update Record' : 'Save Record'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HRSettings;
