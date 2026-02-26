/**
 * CartPanel — scrollable cart items with qty controls, per-item discount, totals.
 */
import usePOSStore from "@/store/usePOSStore";
import { Minus, Plus, Trash2, ShoppingCart, Tag } from "lucide-react";
import { useState } from "react";
import { clsx } from "clsx";

function DiscountPopover({ item, onClose }) {
    const [val, setVal] = useState(item.discount_percent);
    const setItemDiscount = usePOSStore((s) => s.setItemDiscount);
    return (
        <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-3 w-48">
            <p className="text-xs font-medium text-gray-600 mb-2">Item Discount (%)</p>
            <div className="flex gap-2">
                <input
                    autoFocus
                    type="number"
                    min="0"
                    max="100"
                    value={val}
                    onChange={(e) => setVal(parseFloat(e.target.value) || 0)}
                    className="input-field w-full text-sm py-1"
                />
                <button
                    onClick={() => { setItemDiscount(item.id, val); onClose(); }}
                    className="btn-primary py-1 px-2 text-xs"
                >
                    OK
                </button>
            </div>
        </div>
    );
}

function CartItem({ item }) {
    const { incrementQty, decrementQty, removeItem, setQty } = usePOSStore();
    const [showDiscount, setShowDiscount] = useState(false);

    const lineGross = item.unit_price * item.quantity;
    const discAmt = lineGross * (item.discount_percent / 100);
    const taxable = lineGross - discAmt;
    const taxAmt = taxable * (item.tax_percent / 100);
    const lineTotal = taxable + taxAmt;

    return (
        <div className="flex items-start gap-3 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.name}</p>
                <p className="text-xs text-gray-400">{item.sku}</p>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">Rs.{item.unit_price.toLocaleString()}</span>
                    {item.discount_percent > 0 && (
                        <span className="text-[10px] badge-green py-0">-{item.discount_percent}%</span>
                    )}
                </div>
            </div>

            {/* Qty controls */}
            <div className="flex items-center gap-1.5">
                <button
                    onClick={() => decrementQty(item.id)}
                    className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-red-100 hover:text-red-600 transition-colors"
                >
                    <Minus size={12} />
                </button>
                <input
                    type="number"
                    value={item.quantity}
                    min={1}
                    onChange={(e) => setQty(item.id, parseFloat(e.target.value) || 1)}
                    className="w-12 text-center text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-lg py-0.5 bg-transparent"
                />
                <button
                    onClick={() => incrementQty(item.id)}
                    className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-green-100 hover:text-green-600 transition-colors"
                >
                    <Plus size={12} />
                </button>
            </div>

            {/* Line total + actions */}
            <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                    Rs. {lineTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
                <div className="flex gap-1 justify-end mt-1 relative">
                    <button
                        onClick={() => setShowDiscount(!showDiscount)}
                        className="p-1 rounded text-gray-400 hover:text-amber-500 transition-colors"
                        title="Item discount"
                    >
                        <Tag size={12} />
                    </button>
                    <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <Trash2 size={12} />
                    </button>
                    {showDiscount && (
                        <DiscountPopover item={item} onClose={() => setShowDiscount(false)} />
                    )}
                </div>
            </div>
        </div>
    );
}

export default function CartPanel({ onCheckout }) {
    const { cart, clearCart } = usePOSStore();

    // Computed totals imported from the store
    const { totals } = usePOSStore();
    const { subtotal, discountTotal, taxTotal, grandTotal } = totals || {};

    if (cart.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400 gap-3">
                <ShoppingCart size={48} className="opacity-20" />
                <p className="text-sm">Cart is empty</p>
                <p className="text-xs">Click a product or scan a barcode to start</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-2 flex-shrink-0">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                    Cart ({cart.reduce((a, i) => a + i.quantity, 0)} items)
                </h3>
                <button onClick={clearCart} className="text-xs text-red-400 hover:text-red-600 transition-colors">
                    Clear All
                </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto pr-1">
                {cart.map((item) => (
                    <CartItem key={item.id} item={item} />
                ))}
            </div>

            {/* Totals */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-2 space-y-1.5 flex-shrink-0">
                <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal</span>
                    <span>Rs. {(subtotal ?? 0).toLocaleString()}</span>
                </div>
                {(discountTotal ?? 0) > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                        <span>Discount</span>
                        <span>- Rs. {(discountTotal ?? 0).toLocaleString()}</span>
                    </div>
                )}
                {(taxTotal ?? 0) > 0 && (
                    <div className="flex justify-between text-sm text-gray-500">
                        <span>Tax (GST)</span>
                        <span>Rs. {(taxTotal ?? 0).toLocaleString()}</span>
                    </div>
                )}
                <div className="flex justify-between font-bold text-xl text-gray-900 dark:text-white pt-1 border-t border-gray-200 dark:border-gray-700">
                    <span>TOTAL</span>
                    <span className="text-brand-600">Rs. {(grandTotal ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>
            </div>

            {/* Checkout button */}
            <button
                onClick={onCheckout}
                className="mt-3 w-full bg-green-600 hover:bg-green-700 active:scale-95 text-white font-bold py-4 rounded-xl text-lg transition-all flex-shrink-0 shadow-lg shadow-green-600/20"
            >
                CHARGE Rs. {(grandTotal ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </button>
        </div>
    );
}
