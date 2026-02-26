import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import inventoryApi from '@/api/inventoryApi';
import {
    LayoutDashboard, Package, Tag, Ruler,
    Plus, Edit3, Trash2, X, ChevronRight,
    Building2, Search, Info
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const InventorySettings = () => {
    const queryClient = useQueryClient();
    const [activeSection, setActiveSection] = useState('categories');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('category'); // category, brand, unit, warehouse
    const [formData, setFormData] = useState({});

    // Queries
    const { data: categoriesData = [] } = useQuery({
        queryKey: ['inventory', 'categories'],
        queryFn: () => inventoryApi.getCategories().then(res => res.data.results || res.data || [])
    });

    const { data: brandsData = [] } = useQuery({
        queryKey: ['inventory', 'brands'],
        queryFn: () => inventoryApi.getBrands().then(res => res.data.results || res.data || [])
    });

    const { data: unitsData = [] } = useQuery({
        queryKey: ['inventory', 'units'],
        queryFn: () => inventoryApi.getUnits().then(res => res.data.results || res.data || [])
    });

    const { data: warehousesData = [] } = useQuery({
        queryKey: ['inventory', 'warehouses'],
        queryFn: () => inventoryApi.getWarehouses().then(res => res.data.results || res.data || [])
    });

    // Mutations - CREATE
    const createCatMutation = useMutation({
        mutationFn: inventoryApi.createCategory,
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'categories']);
            toast.success('Category created successfully');
            setIsModalOpen(false);
        }
    });

    const createBrandMutation = useMutation({
        mutationFn: inventoryApi.createBrand,
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'brands']);
            toast.success('Brand created successfully');
            setIsModalOpen(false);
        }
    });

    const createUnitMutation = useMutation({
        mutationFn: inventoryApi.createUnit,
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'units']);
            toast.success('Unit created successfully');
            setIsModalOpen(false);
        }
    });

    const createWarehouseMutation = useMutation({
        mutationFn: inventoryApi.createWarehouse,
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'warehouses']);
            toast.success('Warehouse created successfully');
            setIsModalOpen(false);
        }
    });

    // Mutations - UPDATE
    const updateCatMutation = useMutation({
        mutationFn: ({ id, data }) => inventoryApi.updateCategory(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'categories']);
            toast.success('Category updated');
            setIsModalOpen(false);
        }
    });

    const updateBrandMutation = useMutation({
        mutationFn: ({ id, data }) => inventoryApi.updateBrand(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'brands']);
            toast.success('Brand updated');
            setIsModalOpen(false);
        }
    });

    const updateWarehouseMutation = useMutation({
        mutationFn: ({ id, data }) => inventoryApi.updateWarehouse(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'warehouses']);
            toast.success('Warehouse updated');
            setIsModalOpen(false);
        }
    });

    // Mutations - DELETE
    const deleteCatMutation = useMutation({
        mutationFn: inventoryApi.deleteCategory,
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'categories']);
            toast.success('Category deleted');
        }
    });

    const deleteBrandMutation = useMutation({
        mutationFn: inventoryApi.deleteBrand,
        onSuccess: () => {
            queryClient.invalidateQueries(['inventory', 'brands']);
            toast.success('Brand deleted');
        }
    });

    const handleAdd = (type) => {
        setModalType(type);
        setFormData(type === 'category' ? { is_active: true } : type === 'brand' ? { is_active: true } : { is_base: false });
        setIsModalOpen(true);
    };

    const handleEdit = (type, item) => {
        setModalType(type);
        setFormData(item);
        setIsModalOpen(true);
    };

    const handleDelete = (type, id) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            if (type === 'category') deleteCatMutation.mutate(id);
            if (type === 'brand') deleteBrandMutation.mutate(id);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const isEdit = !!formData.id;

        if (modalType === 'category') {
            isEdit
                ? updateCatMutation.mutate({ id: formData.id, data: formData })
                : createCatMutation.mutate(formData);
        } else if (modalType === 'brand') {
            isEdit
                ? updateBrandMutation.mutate({ id: formData.id, data: formData })
                : createBrandMutation.mutate(formData);
        } else if (modalType === 'unit') {
            createUnitMutation.mutate(formData);
        } else if (modalType === 'warehouse') {
            isEdit
                ? updateWarehouseMutation.mutate({ id: formData.id, data: formData })
                : createWarehouseMutation.mutate(formData);
        }
    };

    const SectionHeader = ({ title, icon: Icon, onAdd }) => (
        <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <Icon size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">{title}</h2>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Manage your system {title.toLowerCase()}</p>
                </div>
            </div>
            <button
                onClick={onAdd}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
            >
                <Plus size={18} />
                Add New
            </button>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto flex gap-10">
            {/* Sidebar Navigation */}
            <div className="w-72 space-y-2">
                {[
                    { id: 'categories', label: 'Categories', icon: LayoutDashboard },
                    { id: 'brands', label: 'Brands', icon: Tag },
                    { id: 'units', label: 'Units', icon: Ruler },
                    { id: 'warehouses', label: 'Warehouses', icon: Building2 },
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
                {activeSection === 'categories' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Categories" icon={LayoutDashboard} onAdd={() => handleAdd('category')} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {categoriesData.map(cat => (
                                <div key={cat.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center group">
                                    <div className="flex items-center gap-4">
                                        {cat.image && <img src={cat.image} className="w-10 h-10 rounded-lg object-cover" alt="" />}
                                        <div>
                                            <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{cat.name}</h4>
                                            <p className="text-[10px] text-gray-400 font-black uppercase mt-1">
                                                {cat.parent_name ? `Parent: ${cat.parent_name}` : 'Root Category'} | {cat.children_count} Children
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit('category', cat)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit3 size={16} /></button>
                                        <button onClick={() => handleDelete('category', cat.id)} className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSection === 'brands' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Brands" icon={Tag} onAdd={() => handleAdd('brand')} />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {brandsData.map(brand => (
                                <div key={brand.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center text-center group">
                                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4 group-hover:bg-indigo-50 transition-colors overflow-hidden">
                                        {brand.logo ? <img src={brand.logo} className="w-full h-full object-contain" alt="" /> : <Tag className="text-gray-300" size={32} />}
                                    </div>
                                    <h4 className="font-bold text-gray-900 uppercase tracking-tight">{brand.name}</h4>
                                    <div className="flex gap-1 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit('brand', brand)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit3 size={16} /></button>
                                        <button onClick={() => handleDelete('brand', brand.id)} className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSection === 'units' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Units" icon={Ruler} onAdd={() => handleAdd('unit')} />
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th className="py-4 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Name</th>
                                        <th className="py-4 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Code</th>
                                        <th className="py-4 px-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Base Unit</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {unitsData.map(unit => (
                                        <tr key={unit.id} className="hover:bg-gray-50/30 transition-colors">
                                            <td className="py-4 px-6 font-bold text-gray-900 text-sm">{unit.name}</td>
                                            <td className="py-4 px-6 uppercase font-black text-indigo-600 text-xs">{unit.abbreviation}</td>
                                            <td className="py-4 px-6">
                                                {unit.is_base ? (
                                                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase px-2 py-1 rounded-lg">Yes</span>
                                                ) : (
                                                    <span className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase px-2 py-1 rounded-lg">No</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeSection === 'warehouses' && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <SectionHeader title="Warehouses" icon={Building2} onAdd={() => handleAdd('warehouse')} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {warehousesData.map(wh => (
                                <div key={wh.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex justify-between items-center group hover:border-indigo-200 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                            <Building2 size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{wh.name}</h4>
                                            <p className="text-[10px] text-gray-400 font-black uppercase mt-1">Code: {wh.code || 'N/A'} | Location: {wh.address || 'Global'}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit('warehouse', wh)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit3 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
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
                                    {formData.id ? 'Edit' : 'Add'} {modalType === 'category' ? 'Category' : modalType === 'brand' ? 'Brand' : 'Unit'}
                                </h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={24} className="text-gray-400" />
                                </button>
                            </div>

                            <form onSubmit={handleFormSubmit} className="space-y-6">
                                {modalType === 'category' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Category Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="e.g. Smartphones"
                                                value={formData.name || ''}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Parent Category</label>
                                            <select
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                value={formData.parent || ''}
                                                onChange={(e) => setFormData({ ...formData, parent: e.target.value })}
                                            >
                                                <option value="">None (Root)</option>
                                                {categoriesData.filter(c => c.id !== formData.id).map(c => (
                                                    <option key={c.id} value={c.id}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </>
                                )}

                                {modalType === 'brand' && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Brand Name</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                            placeholder="e.g. Samsung"
                                            value={formData.name || ''}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                )}

                                {modalType === 'unit' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Unit Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="e.g. Pieces"
                                                value={formData.name || ''}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Abbreviation / Code</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100 uppercase"
                                                placeholder="e.g. PCS"
                                                value={formData.abbreviation || ''}
                                                onChange={(e) => setFormData({ ...formData, abbreviation: e.target.value })}
                                            />
                                        </div>
                                        <label className="flex items-center gap-3 cursor-pointer group pt-2">
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 rounded-lg border-gray-200 text-indigo-600 focus:ring-indigo-500"
                                                checked={formData.is_base || false}
                                                onChange={(e) => setFormData({ ...formData, is_base: e.target.checked })}
                                            />
                                            <span className="text-xs font-bold text-gray-600 group-hover:text-gray-900 transition-colors uppercase tracking-widest">Base Unit</span>
                                        </label>
                                    </>
                                )}

                                {modalType === 'warehouse' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Warehouse Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="e.g. Main Warehouse"
                                                value={formData.name || ''}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Address / Location</label>
                                            <input
                                                type="text"
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="e.g. Area 51, Street 5"
                                                value={formData.address || ''}
                                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            />
                                        </div>
                                    </>
                                )}

                                <button
                                    type="submit"
                                    disabled={
                                        createCatMutation.isPending || createBrandMutation.isPending || createUnitMutation.isPending || createWarehouseMutation.isPending ||
                                        updateCatMutation.isPending || updateBrandMutation.isPending || updateWarehouseMutation.isPending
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

export default InventorySettings;
