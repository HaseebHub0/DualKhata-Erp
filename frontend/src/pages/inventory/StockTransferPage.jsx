import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Plus, History, Truck, PackageCheck, AlertCircle, Clock } from 'lucide-react';
import inventoryApi from '../../api/inventoryApi';
import { toast } from 'react-hot-toast';

export default function StockTransferPage() {
    const [transfers, setTransfers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const [formData, setFormData] = useState({
        from_warehouse: '',
        to_warehouse: '',
        items: [{ product: '', quantity: 1 }],
        notes: ''
    });

    useEffect(() => {
        fetchTransfers();
        fetchMetadata();
    }, []);

    const fetchMetadata = async () => {
        try {
            const [wRes, pRes] = await Promise.all([
                inventoryApi.getWarehouses(),
                inventoryApi.getProducts({ limit: 100 })
            ]);
            setWarehouses(wRes.data.results || wRes.data);
            setProducts(pRes.data.results || pRes.data);
        } catch (err) {
            toast.error('Failed to load metadata');
        }
    };

    const fetchTransfers = async () => {
        setIsLoading(true);
        try {
            const { data } = await inventoryApi.getTransfers();
            setTransfers(data.results || data);
        } catch (err) {
            console.error('Transfers fetch error', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddItem = () => {
        setFormData({ ...formData, items: [...formData.items, { product: '', quantity: 1 }] });
    };

    const handleRemoveItem = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index, 1);
        setFormData({ ...formData, items: newItems });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;
        setFormData({ ...formData, items: newItems });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.from_warehouse === formData.to_warehouse) {
            return toast.error('Source and destination cannot be the same');
        }

        try {
            await inventoryApi.createTransfer(formData);
            toast.success('Transfer created');
            setFormData({ from_warehouse: '', to_warehouse: '', items: [{ product: '', quantity: 1 }], notes: '' });
            fetchTransfers();
        } catch (err) {
            toast.error('Failed to create transfer');
        }
    };

    const handleAction = async (id, action) => {
        try {
            if (action === 'dispatch') await inventoryApi.dispatchTransfer(id);
            if (action === 'receive') await inventoryApi.receiveTransfer(id);
            toast.success(`Transfer ${action}ed`);
            fetchTransfers();
        } catch (err) {
            toast.error(`${action} failed`);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-brand-50 dark:bg-brand-900/20 rounded-2xl text-brand-600 dark:text-brand-400 font-bold">
                        <ArrowRightLeft size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Stock Transfers</h1>
                        <p className="text-sm text-gray-500">Manage movement of goods between warehouses</p>
                    </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-900/10 px-4 py-2 rounded-xl border border-amber-100 dark:border-amber-900/20 flex items-center gap-3">
                    <Clock className="text-amber-500" size={18} />
                    <div className="text-xs">
                        <div className="font-bold text-amber-800 dark:text-amber-400">{transfers.filter(t => t.status === 'Pending').length} Pending</div>
                        <div className="text-amber-600 dark:text-amber-500">Transfers awaiting dispatch</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Create Transfer Form */}
                <div className="xl:col-span-1">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm sticky top-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Create New Transfer</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">From</label>
                                    <select
                                        required
                                        value={formData.from_warehouse}
                                        onChange={e => setFormData({ ...formData, from_warehouse: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                                    >
                                        <option value="">Source</option>
                                        {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">To</label>
                                    <select
                                        required
                                        value={formData.to_warehouse}
                                        onChange={e => setFormData({ ...formData, to_warehouse: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                                    >
                                        <option value="">Destination</option>
                                        {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Items</label>
                                    <button
                                        type="button"
                                        onClick={handleAddItem}
                                        className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                                    >
                                        <Plus size={14} /> Add Item
                                    </button>
                                </div>
                                {formData.items.map((item, idx) => (
                                    <div key={idx} className="flex gap-2 group">
                                        <select
                                            required
                                            value={item.product}
                                            onChange={e => handleItemChange(idx, 'product', e.target.value)}
                                            className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500"
                                        >
                                            <option value="">Select Product</option>
                                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={item.quantity}
                                            onChange={e => handleItemChange(idx, 'quantity', e.target.value)}
                                            className="w-20 px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500"
                                            placeholder="Qty"
                                        />
                                        {formData.items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(idx)}
                                                className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <AlertCircle size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl h-20 resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-0.5 mt-4"
                            >
                                Initiate Transfer
                            </button>
                        </form>
                    </div>
                </div>

                {/* Transfer List */}
                <div className="xl:col-span-2 space-y-4">
                    {transfers.map(t => (
                        <div key={t.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden group hover:border-brand-300 dark:hover:border-brand-900/40 transition-all">
                            <div className="p-5 flex items-center justify-between border-b border-gray-50 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-900/20">
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${t.status === 'Received' ? 'bg-emerald-50 text-emerald-600' :
                                            t.status === 'Dispatched' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                                        }`}>
                                        {t.status === 'Received' ? <PackageCheck size={20} /> :
                                            t.status === 'Dispatched' ? <Truck size={20} /> : <Clock size={20} />}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-900 dark:text-white">Transfer #{t.id.toString().padStart(6, '0')}</div>
                                        <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">
                                            {new Date(t.created_at).toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${t.status === 'Received' ? 'bg-emerald-50 text-emerald-700' :
                                            t.status === 'Dispatched' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                                        }`}>
                                        {t.status}
                                    </span>
                                </div>
                            </div>

                            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl relative">
                                    <div>
                                        <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Source</div>
                                        <div className="font-bold text-gray-900 dark:text-white">{t.from_warehouse_name}</div>
                                    </div>
                                    <div className="absolute right-[-14px] top-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 p-1 rounded-full border border-gray-100 dark:border-gray-700 z-10 hidden md:block">
                                        <ArrowRightLeft className="text-gray-400" size={14} />
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Destination</div>
                                        <div className="font-bold text-gray-900 dark:text-white">{t.to_warehouse_name}</div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex -space-x-3 overflow-hidden">
                                        {t.items?.slice(0, 3).map((item, i) => (
                                            <div key={i} className="inline-block h-10 w-10 rounded-full ring-2 ring-white dark:ring-gray-800 bg-brand-500 flex items-center justify-center text-white text-xs font-bold">
                                                {item.product_name?.[0] || '?'}
                                            </div>
                                        ))}
                                        {t.items?.length > 3 && (
                                            <div className="inline-block h-10 w-10 rounded-full ring-2 ring-white dark:ring-gray-800 bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 text-xs font-bold font-mono">
                                                +{t.items.length - 3}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-xs font-bold text-gray-500">{t.items?.length} Items Total</div>
                                        <div className="text-[10px] text-gray-400 truncate max-w-[150px]">{t.notes || 'No notes'}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 py-4 border-t border-gray-50 dark:border-gray-700 flex justify-end gap-3 bg-gray-50/20 dark:bg-gray-900/10">
                                {t.status === 'Pending' && (
                                    <button
                                        onClick={() => handleAction(t.id, 'dispatch')}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/20"
                                    >
                                        <Truck size={14} /> Dispatch Items
                                    </button>
                                )}
                                {t.status === 'Dispatched' && (
                                    <button
                                        onClick={() => handleAction(t.id, 'receive')}
                                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-500/20"
                                    >
                                        <PackageCheck size={14} /> Mark as Received
                                    </button>
                                )}
                                <button className="px-4 py-2 text-gray-400 hover:text-gray-600 text-xs font-bold transition-all">
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                    {transfers.length === 0 && (
                        <div className="bg-white dark:bg-gray-800 p-12 rounded-2xl border border-gray-100 dark:border-gray-700 text-center text-gray-500">
                            <Truck className="mx-auto mb-4 opacity-20" size={48} />
                            <p>No transfers found. Start by creating your first movement.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
