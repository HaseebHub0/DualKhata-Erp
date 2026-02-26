/**
 * PaymentPanel — method selector + amount received + change calculator.
 * F8 = opens this panel from the cart.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import usePOSStore from "@/store/usePOSStore";
import {
    Banknote, CreditCard, Smartphone, SplitSquareHorizontal,
    Plus, Minus, ChevronRight,
} from "lucide-react";
import { clsx } from "clsx";

const METHODS = [
    { id: "cash", label: "Cash", icon: Banknote, color: "from-green-500 to-emerald-400" },
    { id: "card", label: "Card", icon: CreditCard, color: "from-blue-500 to-cyan-400" },
    { id: "jazzcash", label: "JazzCash", icon: Smartphone, color: "from-red-500 to-rose-400" },
    { id: "easypaisa", label: "Easypaisa", icon: Smartphone, color: "from-green-600 to-teal-400" },
    { id: "split", label: "Split", icon: SplitSquareHorizontal, color: "from-purple-500 to-violet-400" },
];

export default function PaymentPanel({ onConfirm, onCancel }) {
    const { paymentMethod, setPaymentMethod, amountReceived, setAmountReceived } = usePOSStore();
    const grandTotal = usePOSStore((s) => (s.totals ?? {}).grandTotal ?? 0);
    const change = Math.max(0, (amountReceived || 0) - grandTotal);
    const amountInputRef = useRef(null);

    // Quick-cash shortcuts
    const quickAmounts = [grandTotal, Math.ceil(grandTotal / 100) * 100, Math.ceil(grandTotal / 500) * 500, Math.ceil(grandTotal / 1000) * 1000];
    const uniqueQuick = [...new Set(quickAmounts.map((a) => Math.round(a)))];

    useEffect(() => {
        setAmountReceived(grandTotal);
        setTimeout(() => amountInputRef.current?.select(), 50);
    }, [grandTotal, setAmountReceived]);

    const handleConfirm = () => {
        if (amountReceived < grandTotal && paymentMethod !== "split") {
            return; // insufficient
        }
        onConfirm({ paymentMethod, amountReceived, change });
    };

    const insufficient = paymentMethod !== "split" && amountReceived < grandTotal;

    return (
        <div className="space-y-4">
            {/* Payment methods */}
            <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Payment Method</p>
                <div className="grid grid-cols-5 gap-2">
                    {METHODS.map(({ id, label, icon: Icon, color }) => (
                        <button
                            key={id}
                            onClick={() => setPaymentMethod(id)}
                            className={clsx(
                                "flex flex-col items-center gap-1.5 rounded-xl py-3 text-xs font-medium transition-all border-2",
                                paymentMethod === id
                                    ? "border-transparent bg-gradient-to-br text-white shadow-lg"
                                    : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300",
                                paymentMethod === id && color
                            )}
                        >
                            <Icon size={20} />
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Order total */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Order Total</span>
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        Rs. {grandTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                </div>
            </div>

            {/* Amount received */}
            {paymentMethod !== "split" && (
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Amount Received</p>
                    <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-medium">Rs.</span>
                        <input
                            ref={amountInputRef}
                            type="number"
                            value={amountReceived}
                            min={0}
                            onChange={(e) => setAmountReceived(parseFloat(e.target.value) || 0)}
                            className={clsx(
                                "input-field w-full text-right text-2xl font-bold pl-12 pr-4 py-3",
                                insufficient && "border-red-400 focus:ring-red-500"
                            )}
                        />
                    </div>

                    {/* Quick-amount buttons */}
                    <div className="flex gap-2 mt-2">
                        {uniqueQuick.slice(0, 4).map((amt) => (
                            <button
                                key={amt}
                                onClick={() => setAmountReceived(amt)}
                                className={clsx(
                                    "flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all",
                                    amountReceived === amt
                                        ? "border-brand-500 bg-brand-50 text-brand-700"
                                        : "border-gray-200 dark:border-gray-700 text-gray-600 hover:border-brand-400"
                                )}
                            >
                                {amt.toLocaleString()}
                            </button>
                        ))}
                    </div>

                    {/* Change */}
                    {amountReceived > grandTotal && (
                        <div className="mt-3 flex justify-between items-center bg-green-50 dark:bg-green-950/30 rounded-xl px-4 py-2.5">
                            <span className="text-green-700 dark:text-green-400 font-medium text-sm">Change to return</span>
                            <span className="text-green-700 dark:text-green-400 font-bold text-xl">
                                Rs. {change.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </span>
                        </div>
                    )}

                    {insufficient && (
                        <p className="text-xs text-red-500 mt-1 text-center">
                            Amount insufficient — need Rs. {(grandTotal - amountReceived).toFixed(0)} more
                        </p>
                    )}
                </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
                <button onClick={onCancel} className="btn-secondary flex-1 py-3">
                    Back
                </button>
                <button
                    onClick={handleConfirm}
                    disabled={insufficient}
                    className={clsx(
                        "flex-1 py-3 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2",
                        insufficient
                            ? "bg-gray-300 dark:bg-gray-700 cursor-not-allowed"
                            : "bg-green-600 hover:bg-green-700 shadow-lg shadow-green-600/20 active:scale-95"
                    )}
                >
                    Complete Sale <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
}
