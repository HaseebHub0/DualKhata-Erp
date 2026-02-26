import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { subscriptionApi } from "@/api";
import useSubscriptionStore from "@/store/useSubscriptionStore";
import {
    CreditCard, Calendar, AlertTriangle, Download,
    CheckCircle2, Clock, XCircle, RefreshCw, Loader2,
} from "lucide-react";
import { clsx } from "clsx";
import toast from "react-hot-toast";

const STATUS_BADGE = {
    paid: { label: "Paid", cls: "badge-green", Icon: CheckCircle2 },
    pending: { label: "Pending", cls: "badge-yellow", Icon: Clock },
    failed: { label: "Failed", cls: "badge-red", Icon: XCircle },
    refunded: { label: "Refunded", cls: "badge", Icon: RefreshCw },
};

const METHOD_DISPLAY = {
    jazzcash: "JazzCash",
    easypaisa: "Easypaisa",
    bank_transfer: "Bank Transfer",
    manual: "Manual",
};

function CancelModal({ isOpen, onConfirm, onClose, loading }) {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                        <AlertTriangle size={20} className="text-red-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Cancel Subscription</h2>
                </div>
                <p className="text-sm text-gray-500 mb-6">
                    You'll lose access to premium features at the end of your current billing period.
                    Your data will be preserved for 30 days.
                </p>
                <div className="flex gap-3">
                    <button onClick={onClose} className="btn-secondary flex-1">Keep Subscription</button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                        Cancel Anyway
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function BillingPage() {
    const [showCancel, setShowCancel] = useState(false);
    const { subscription, fetchAll } = useSubscriptionStore();

    const { data: invoices = [], isLoading: invoicesLoading } = useQuery({
        queryKey: ["invoices"],
        queryFn: () => subscriptionApi.getInvoices().then((r) => r.data),
    });

    const cancelMutation = useMutation({
        mutationFn: () => subscriptionApi.cancel(),
        onSuccess: async () => {
            toast.success("Subscription cancelled successfully.");
            await fetchAll();
            setShowCancel(false);
        },
        onError: () => toast.error("Could not cancel. Please try again."),
    });

    const plan = subscription?.plan;
    const sub = subscription;

    const formatDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" }) : "—";

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Billing & Subscription</h1>
                <p className="text-gray-500 text-sm mt-1">Manage your plan, invoices, and payment details.</p>
            </div>

            {/* ── Current Plan Card ─────────────────────────────── */}
            <div className="card">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center">
                            <CreditCard size={22} className="text-white" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {plan?.name ?? "—"} Plan
                                </h2>
                                {sub && (
                                    <span className={clsx("badge text-xs", {
                                        "badge-green": sub.status === "active",
                                        "bg-amber-100 text-amber-700": sub.status === "trial",
                                        "badge-red": sub.status === "cancelled" || sub.status === "expired",
                                        "bg-gray-100 text-gray-600": sub.status === "suspended",
                                    })}>
                                        {sub.status?.charAt(0).toUpperCase() + sub.status?.slice(1)}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-500 capitalize">
                                {sub?.billing_cycle ?? "—"} billing •{" "}
                                {sub?.auto_renew ? "Auto-renews" : "Will not renew"}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            Rs. {Number(sub?.amount ?? 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">per {sub?.billing_cycle ?? "month"}</p>
                    </div>
                </div>

                {/* Key dates */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-100 dark:border-gray-800">
                    {sub?.status === "trial" && (
                        <div>
                            <p className="text-xs text-gray-500 mb-0.5">Trial Ends</p>
                            <div className="flex items-center gap-1.5 text-amber-600 font-medium text-sm">
                                <Calendar size={14} />
                                {formatDate(sub?.trial_ends_at)}
                            </div>
                        </div>
                    )}
                    <div>
                        <p className="text-xs text-gray-500 mb-0.5">Period Start</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(sub?.current_period_start)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-0.5">Next Billing Date</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(sub?.current_period_end)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-0.5">Users / Products</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {plan?.max_users} users · {Number(plan?.max_products ?? 0).toLocaleString()} products
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mt-5">
                    <a href="/pricing" className="btn-primary py-2 px-4 text-sm">
                        Change Plan
                    </a>
                    <a href="/marketplace" className="btn-secondary py-2 px-4 text-sm">
                        Module Marketplace
                    </a>
                    {sub?.status !== "cancelled" && (
                        <button
                            onClick={() => setShowCancel(true)}
                            className="ml-auto py-2 px-4 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors font-medium"
                        >
                            Cancel Subscription
                        </button>
                    )}
                </div>
            </div>

            {/* ── Invoice History ─────────────────────────────────── */}
            <div className="card">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-5">Invoice History</h2>

                {invoicesLoading ? (
                    <div className="flex items-center justify-center py-10">
                        <Loader2 size={24} className="animate-spin text-brand-600" />
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                        <CreditCard size={36} className="mx-auto mb-2 opacity-40" />
                        <p className="text-sm">No invoices yet.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-800">
                                    <th className="text-left py-3 text-gray-500 font-medium">Invoice</th>
                                    <th className="text-left py-3 text-gray-500 font-medium">Description</th>
                                    <th className="text-left py-3 text-gray-500 font-medium">Method</th>
                                    <th className="text-right py-3 text-gray-500 font-medium">Amount</th>
                                    <th className="text-center py-3 text-gray-500 font-medium">Status</th>
                                    <th className="text-right py-3 text-gray-500 font-medium">Date</th>
                                    <th className="text-right py-3 text-gray-500 font-medium"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {invoices.map((inv) => {
                                    const badge = STATUS_BADGE[inv.status] ?? STATUS_BADGE.pending;
                                    const BadgeIcon = badge.Icon;
                                    return (
                                        <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="py-3.5 font-mono text-xs text-gray-500">{inv.invoice_number}</td>
                                            <td className="py-3.5 text-gray-700 dark:text-gray-300 max-w-[180px] truncate">
                                                {inv.description || inv.invoice_type}
                                            </td>
                                            <td className="py-3.5 text-gray-600">
                                                {METHOD_DISPLAY[inv.payment_method] ?? inv.payment_method}
                                            </td>
                                            <td className="py-3.5 text-right font-semibold text-gray-900 dark:text-white">
                                                Rs. {Number(inv.amount).toLocaleString()}
                                            </td>
                                            <td className="py-3.5 text-center">
                                                <span className={clsx("badge text-xs flex items-center gap-1 justify-center w-fit mx-auto", badge.cls)}>
                                                    <BadgeIcon size={11} />
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td className="py-3.5 text-right text-gray-500 text-xs whitespace-nowrap">
                                                {formatDate(inv.paid_at ?? inv.created_at)}
                                            </td>
                                            <td className="py-3.5 text-right">
                                                {inv.status === "paid" && (
                                                    <button
                                                        title="Download PDF"
                                                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors"
                                                    >
                                                        <Download size={14} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <CancelModal
                isOpen={showCancel}
                onClose={() => setShowCancel(false)}
                onConfirm={() => cancelMutation.mutate()}
                loading={cancelMutation.isPending}
            />
        </div>
    );
}
