import React from 'react';
import { History, ArrowUpRight, ArrowDownLeft, RefreshCw, Truck } from 'lucide-react';

export default function StockMovementHistory({ movements }) {
    const getMovementIcon = (type) => {
        switch (type) {
            case 'Adjustment': return <RefreshCw size={14} className="text-amber-500" />;
            case 'Transfer': return <Truck size={14} className="text-blue-500" />;
            case 'Sale': return <ArrowDownLeft size={14} className="text-red-500" />;
            case 'Purchase': return <ArrowUpRight size={14} className="text-emerald-500" />;
            default: return <History size={14} className="text-gray-500" />;
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
                <History className="text-gray-400" size={18} />
                <h3 className="font-bold text-gray-900 dark:text-white">Recent Movements</h3>
            </div>

            <div className="space-y-4 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-px before:bg-gray-200 dark:before:bg-gray-700">
                {movements.map((m, idx) => (
                    <div key={idx} className="relative pl-10">
                        <div className="absolute left-0 top-1 w-9 h-9 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 flex items-center justify-center z-10 shadow-sm">
                            {getMovementIcon(m.movement_type)}
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-900/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800 transition-all hover:bg-gray-100">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-bold text-gray-900 dark:text-white">{m.movement_type}</span>
                                <span className={`text-xs font-bold ${parseFloat(m.quantity) > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {parseFloat(m.quantity) > 0 ? '+' : ''}{parseFloat(m.quantity).toFixed(0)}
                                </span>
                            </div>
                            <div className="text-[10px] text-gray-500 flex items-center justify-between">
                                <span>{m.warehouse_name}</span>
                                <span>{new Date(m.created_at).toLocaleString()}</span>
                            </div>
                            {m.reference && (
                                <div className="text-[10px] bg-white dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-100 dark:border-gray-700 mt-2 inline-block font-mono">
                                    Ref: {m.reference}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {movements.length === 0 && (
                <div className="py-8 text-center text-gray-400 text-xs italic">
                    No movement history for this item.
                </div>
            )}
        </div>
    );
}
