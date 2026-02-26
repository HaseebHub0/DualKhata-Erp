/**
 * SessionModal — open/close POS cash drawer.
 * Open: enter opening cash.
 * Close: enter denomination breakdown + shows expected vs actual variance.
 */
import { useState } from "react";
import { X, Banknote, Loader2 } from "lucide-react";
import { clsx } from "clsx";

const DENOMINATIONS = [1000, 500, 100, 50, 20, 10, 5, 2, 1];

export default function SessionModal({ mode, session, onOpen, onClose: onCloseSession, onDismiss, loading }) {
    const [openingCash, setOpeningCash] = useState("");
    const [denomCounts, setDenomCounts] = useState({});
    const [notes, setNotes] = useState("");

    const totalCounted = DENOMINATIONS.reduce(
        (sum, d) => sum + d * (parseInt(denomCounts[d]) || 0), 0
    );
    const expectedCash = session
        ? parseFloat(session.opening_cash) + parseFloat(session.total_cash_received || 0)
        : 0;
    const variance = totalCounted - expectedCash;

    const handleOpen = () => {
        onOpen({ opening_cash: parseFloat(openingCash) || 0 });
    };

    const handleClose = () => {
        onCloseSession({ closing_cash: totalCounted, notes });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                        <Banknote size={20} className="text-brand-600" />
                        <h2 className="font-semibold text-gray-900 dark:text-white">
                            {mode === "open" ? "Open Cash Drawer" : "Close Cash Drawer"}
                        </h2>
                    </div>
                    <button onClick={onDismiss} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        <X size={18} />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {mode === "open" ? (
                        // ── Open session ─────────────────────────────────────
                        <div>
                            <label className="label">Opening Cash (PKR)</label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">Rs.</span>
                                <input
                                    autoFocus
                                    type="number"
                                    value={openingCash}
                                    onChange={(e) => setOpeningCash(e.target.value)}
                                    placeholder="0"
                                    className="input-field w-full text-right text-2xl font-bold pl-12"
                                    onKeyDown={(e) => e.key === "Enter" && handleOpen()}
                                />
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                                Enter the cash you're placing in the register to start this session.
                            </p>
                        </div>
                    ) : (
                        // ── Close session ─────────────────────────────────────
                        <>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-500">Opening Cash</span>
                                    <span className="font-medium">Rs. {parseFloat(session?.opening_cash || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-500">Cash Sales</span>
                                    <span className="font-medium">Rs. {parseFloat(session?.total_cash_received || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between font-semibold">
                                    <span>Expected Cash</span>
                                    <span>Rs. {expectedCash.toLocaleString()}</span>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Count Cash by Denomination</p>
                                <div className="space-y-2">
                                    {DENOMINATIONS.map((d) => (
                                        <div key={d} className="flex items-center gap-3">
                                            <span className="w-16 text-sm font-medium text-right text-gray-700 dark:text-gray-300">
                                                Rs. {d}
                                            </span>
                                            <span className="text-gray-400">×</span>
                                            <input
                                                type="number"
                                                min="0"
                                                value={denomCounts[d] || ""}
                                                onChange={(e) => setDenomCounts({ ...denomCounts, [d]: e.target.value })}
                                                placeholder="0"
                                                className="input-field w-20 text-center py-1.5"
                                            />
                                            <span className="text-gray-400 text-sm">=</span>
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-1 text-right">
                                                Rs. {(d * (parseInt(denomCounts[d]) || 0)).toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Totals */}
                            <div className={clsx(
                                "rounded-xl p-4 space-y-1.5 transition-colors",
                                totalCounted === 0
                                    ? "bg-gray-50 dark:bg-gray-800"
                                    : variance < 0
                                        ? "bg-red-50 dark:bg-red-950/20"
                                        : "bg-green-50 dark:bg-green-950/20"
                            )}>
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Counted Total</span>
                                    <span>Rs. {totalCounted.toLocaleString()}</span>
                                </div>
                                <div className={clsx(
                                    "flex justify-between text-sm font-medium",
                                    totalCounted === 0
                                        ? "text-gray-500"
                                        : variance < 0
                                            ? "text-red-600"
                                            : variance > 0
                                                ? "text-green-600"
                                                : "text-gray-600"
                                )}>
                                    <span>Variance</span>
                                    <span>
                                        {totalCounted === 0 ? (
                                            <span className="text-xs italic font-normal">(Start counting to see variance)</span>
                                        ) : (
                                            <>{variance >= 0 ? "+" : ""}Rs. {variance.toLocaleString()}</>
                                        )}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="label">Notes</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={2}
                                    placeholder="Optional close-of-day notes..."
                                    className="input-field w-full resize-none"
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 pb-6 flex gap-3">
                    <button onClick={onDismiss} className="btn-secondary flex-1">Cancel</button>
                    <button
                        onClick={mode === "open" ? handleOpen : handleClose}
                        disabled={loading}
                        className="btn-primary flex-1 py-3"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                        {mode === "open" ? "Open Session" : "Close & Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}
