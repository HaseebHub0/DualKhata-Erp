import React from 'react';
import { Package, Search, Filter, Download, Plus, MoreVertical, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';

export default function ProductTable({ products, onEdit, onDelete, onToggleStatus, onExport, onImport }) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 min-w-[300px]">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, SKU or barcode..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                        />
                    </div>
                    <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors border border-gray-200 dark:border-gray-700">
                        <Filter size={20} />
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={onImport} className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm">
                        <Download size={18} className="rotate-180" />
                        <span>Import</span>
                    </button>
                    <button onClick={onExport} className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm">
                        <Download size={18} />
                        <span>Export</span>
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
                            <th className="px-6 py-4">Product</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Price</th>
                            <th className="px-6 py-4">Stock</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-200 dark:border-gray-600">
                                            {p.image_url ? (
                                                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Package className="text-gray-400" size={20} />
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">{p.name}</div>
                                            <div className="text-xs text-gray-500 font-mono">{p.sku}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300">
                                        {p.category_name || 'Uncategorized'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                        ${parseFloat(p.selling_price).toFixed(2)}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        Cost: ${parseFloat(p.cost_price).toFixed(2)}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className={`text-sm font-medium ${p.stock_status === 'out' ? 'text-red-600' :
                                        p.stock_status === 'low' ? 'text-amber-600' : 'text-emerald-600'
                                        }`}>
                                        {parseFloat(p.total_stock)} {p.unit_label}
                                    </div>
                                    <div className="text-[10px] text-gray-500 uppercase tracking-tighter flex gap-2">
                                        <span>Min: {parseFloat(p.min_stock_level)}</span>
                                        <span>Max: {parseFloat(p.max_stock_level)}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <button onClick={() => onToggleStatus(p.id)} className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs font-medium transition-colors ${p.is_active
                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                                        }`}>
                                        {p.is_active ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                        {p.is_active ? 'Active' : 'Inactive'}
                                    </button>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={() => onEdit(p)} className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg transition-all">
                                            <Edit size={18} />
                                        </button>
                                        <button onClick={() => onDelete(p.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {products.length === 0 && (
                <div className="p-12 text-center text-gray-500">
                    <Package className="mx-auto mb-4 opacity-20" size={48} />
                    <p>No products found matching your search.</p>
                </div>
            )}
        </div>
    );
}
