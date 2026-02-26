import React, { useState, useEffect } from 'react';
import { Settings2, History, Plus, Search, AlertCircle, CheckCircle } from 'lucide-react';
import inventoryApi from '../../api/inventoryApi';
import { toast } from 'react-hot-toast';

export default function StockAdjustmentPage() {
    const [history, setHistory] = useState([]);
    const [products, setProducts] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const [formData, setFormData] = useState({
        product: '',
        warehouse: '',
        to_quantity: '',
        reason: '',
        notes: ''
    });

    useEffect(() => {
        fetchHistory();
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [pRes, wRes] = await Promise.all([
                inventoryApi.getProducts({ limit: 100 }),
                inventoryApi.getWarehouses()
            ]);
            setProducts(pRes.data.results || pRes.data);
            setWarehouses(wRes.data.results || wRes.data);
        } catch (err) {
            toast.error('Failed to load metadata');
        }
    };

    const fetchHistory = async () => {
        setIsLoading(true);
        try {
            const { data } = await inventoryApi.getAdjustments();
            setHistory(data.results || data);
        } catch (err) {
            console.error('History fetch error', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.product || !formData.warehouse || !formData.to_quantity) {
            return toast.error('Please fill required fields');
        }

        try {
            const payload = {
                product_id: formData.product,
                warehouse_id: formData.warehouse,
                new_quantity: formData.to_quantity,
                reason: formData.reason,
                notes: formData.notes
            };
            await inventoryApi.adjustStock(payload);
            toast.success('Stock adjusted successfully');
            setFormData({ product: '', warehouse: '', to_quantity: '', reason: '', notes: '' });
            fetchHistory();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Adjustment failed');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
            {/* New Adjustment Form */}
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded-lg text-brand-600 dark:text-brand-400">
                            <Plus size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">New Adjustment</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Product *</label>
                            <select
                                required
                                value={formData.product}
                                onChange={e => setFormData({ ...formData, product: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                            >
                                <option value="">Select Product</option>
                                {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Warehouse *</label>
                            <select
                                required
                                value={formData.warehouse}
                                onChange={e => setFormData({ ...formData, warehouse: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                            >
                                <option value="">Select Warehouse</option>
                                {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">New Quantity *</label>
                            <input
                                type="number"
                                required
                                value={formData.to_quantity}
                                onChange={e => setFormData({ ...formData, to_quantity: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Reason</label>
                            <select
                                value={formData.reason}
                                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                            >
                                <option value="">Select Reason</option>
                                <option value="Count Correction">Count Correction</option>
                                <option value="Damaged Goods">Damaged Goods</option>
                                <option value="Returned Item">Returned Item</option>
                                <option value="Promotional Use">Promotional Use</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Notes</label>
                            <textarea
                                rows={2}
                                value={formData.notes}
                                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
                                placeholder="Optional description..."
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-0.5"
                        >
                            Adjust Stock
                        </button>
                    </form>
                </div>
            </div>

            {/* Adjustment History */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden h-full flex flex-col">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-50 dark:bg-gray-900 text-gray-500 rounded-lg">
                                <History size={20} />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Adjustment History</h2>
                        </div>
                    </div>

                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Product</th>
                                    <th className="px-6 py-4">Wh.</th>
                                    <th className="px-6 py-4">Adjustment</th>
                                    <th className="px-6 py-4">Reason</th>
                                    <th className="px-6 py-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                                {history.map((row) => (
                                    <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                            {new Date(row.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            {row.product_name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                                            {row.warehouse_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <span className="text-gray-400 line-through text-xs font-mono">{parseFloat(row.from_quantity).toFixed(0)}</span>
                                                <span className="text-brand-500">→</span>
                                                <span className="font-bold text-brand-600 dark:text-brand-400 font-mono">{parseFloat(row.to_quantity).toFixed(0)}</span>
                                            </div>
                                            <div className="text-[10px] text-gray-400 mt-1">
                                                Diff: {parseFloat(row.to_quantity) - parseFloat(row.from_quantity) > 0 ? '+' : ''}
                                                {(parseFloat(row.to_quantity) - parseFloat(row.from_quantity)).toFixed(0)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs font-medium text-gray-700 dark:text-gray-300">{row.reason}</div>
                                            <div className="text-[10px] text-gray-500 truncate max-w-[120px]">{row.notes}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${row.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' :
                                                row.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {row.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {history.length === 0 && (
                            <div className="p-12 text-center text-gray-500">
                                <AlertCircle className="mx-auto mb-4 opacity-20" size={48} />
                                <p>No adjustment history found.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
