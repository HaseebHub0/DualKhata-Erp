import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { subscriptionApi } from "@/api";
import useSubscriptionStore from "@/store/useSubscriptionStore";
import PaymentModal from "@/components/common/PaymentModal";
import { Check, Star, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const FEATURE_TABLE = [
    { label: "Users", starter: "5", business: "25", enterprise: "Unlimited" },
    { label: "Branches", starter: "1", business: "5", enterprise: "Unlimited" },
    { label: "Products", starter: "500", business: "5,000", enterprise: "Unlimited" },
    { label: "Inventory", starter: true, business: true, enterprise: true },
    { label: "Sales & Invoicing", starter: true, business: true, enterprise: true },
    { label: "Point of Sale", starter: false, business: true, enterprise: true },
    { label: "Purchases", starter: false, business: true, enterprise: true },
    { label: "CRM", starter: false, business: true, enterprise: true },
    { label: "HR Management", starter: false, business: false, enterprise: true },
    { label: "Finance/Accounting", starter: false, business: false, enterprise: true },
    { label: "Manufacturing", starter: false, business: false, enterprise: true },
    { label: "Reports & Analytics", starter: false, business: true, enterprise: true },
    { label: "Priority Support", starter: false, business: false, enterprise: true },
];

function FeatureCell({ value }) {
    if (value === true) return <Check size={18} className="mx-auto text-green-500" />;
    if (value === false) return <span className="text-gray-300 dark:text-gray-700 text-xl leading-none mx-auto block text-center">—</span>;
    return <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{value}</span>;
}

export default function PricingPage() {
    const [annual, setAnnual] = useState(false);
    const [payModal, setPayModal] = useState(null);
    const navigate = useNavigate();
    const { subscription } = useSubscriptionStore();

    const { data: plans = [], isLoading } = useQuery({
        queryKey: ["plans"],
        queryFn: () => subscriptionApi.getPlans().then((r) => r.data),
    });

    const upgradeMutation = useMutation({
        mutationFn: ({ planId, billingCycle, paymentMethod }) =>
            subscriptionApi.upgrade({ plan_id: planId, billing_cycle: billingCycle, payment_method: paymentMethod }),
        onSuccess: (res) => {
            const data = res.data;
            if (data.gateway_url) {
                // Redirect to payment gateway
                const form = document.createElement("form");
                form.method = "POST";
                form.action = data.gateway_url;
                Object.entries(data.payload ?? {}).forEach(([k, v]) => {
                    const input = document.createElement("input");
                    input.type = "hidden";
                    input.name = k;
                    input.value = v;
                    form.appendChild(input);
                });
                document.body.appendChild(form);
                form.submit();
            } else {
                toast.success("Plan change initiated! Please complete the bank transfer.");
                navigate("/settings/billing");
            }
            setPayModal(null);
        },
        onError: () => toast.error("Failed to initiate upgrade."),
    });

    const currentPlanSlug = subscription?.plan?.slug;

    const handleUpgrade = async (plan, paymentMethod) => {
        upgradeMutation.mutate({
            planId: plan.id,
            billingCycle: annual ? "annual" : "monthly",
            paymentMethod,
        });
    };

    const planColors = {
        starter: { badge: "bg-gray-100 text-gray-700", btn: "btn-secondary", border: "" },
        business: { badge: "bg-brand-100 text-brand-700", btn: "btn-primary", border: "ring-2 ring-brand-500" },
        enterprise: { badge: "bg-purple-100 text-purple-700", btn: "bg-purple-600 hover:bg-purple-700 btn text-white", border: "" },
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-10">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Simple, Transparent Pricing</h1>
                <p className="text-gray-500 mt-2">Choose the plan that grows with your business.</p>

                {/* Billing Toggle */}
                <div className="inline-flex items-center gap-3 mt-6 bg-gray-100 dark:bg-gray-800 rounded-xl p-1.5">
                    <button
                        onClick={() => setAnnual(false)}
                        className={clsx("px-4 py-1.5 text-sm font-medium rounded-lg transition-all",
                            !annual ? "bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white" : "text-gray-500"
                        )}
                    >Monthly</button>
                    <button
                        onClick={() => setAnnual(true)}
                        className={clsx("px-4 py-1.5 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5",
                            annual ? "bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white" : "text-gray-500"
                        )}
                    >
                        Annual
                        <span className="badge-green text-[10px] py-0">Save 20%</span>
                    </button>
                </div>
            </div>

            {/* Plan Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan) => {
                    const isCurrentPlan = plan.slug === currentPlanSlug;
                    const colors = planColors[plan.slug] ?? planColors.starter;
                    const price = annual ? plan.price_annual / 12 : plan.price_monthly;
                    const isFeatured = plan.is_featured;

                    return (
                        <div
                            key={plan.id}
                            className={clsx(
                                "card relative flex flex-col",
                                colors.border,
                                isFeatured && "scale-105 shadow-lg"
                            )}
                        >
                            {isFeatured && (
                                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                                    <span className="badge-blue flex items-center gap-1 px-3 py-1 text-xs">
                                        <Star size={12} fill="currentColor" /> Most Popular
                                    </span>
                                </div>
                            )}

                            <div className="mb-4">
                                <span className={clsx("badge text-xs mb-2", colors.badge)}>{plan.name}</span>
                                <p className="text-gray-500 text-sm">{plan.description}</p>
                            </div>

                            <div className="mb-6">
                                <div className="flex items-end gap-1">
                                    <span className="text-4xl font-bold text-gray-900 dark:text-white">
                                        Rs. {Number(price).toLocaleString()}
                                    </span>
                                    <span className="text-gray-500 text-sm mb-1">/mo</span>
                                </div>
                                {annual && <p className="text-xs text-green-600 mt-1">Billed as Rs. {Number(plan.price_annual).toLocaleString()}/year</p>}
                            </div>

                            <div className="space-y-2 mb-6 flex-1">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Includes</p>
                                {(plan.plan_modules ?? [])
                                    .filter((m) => m.is_included)
                                    .map((m) => (
                                        <div key={m.module_code} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                            <Check size={14} className="text-green-500 flex-shrink-0" />
                                            <span className="capitalize">{m.module_code.replace(/_/g, " ")}</span>
                                        </div>
                                    ))}
                            </div>

                            {isCurrentPlan ? (
                                <div className="badge-green justify-center py-2.5 rounded-lg text-sm">
                                    ✓ Current Plan
                                </div>
                            ) : (
                                <button
                                    onClick={() => setPayModal(plan)}
                                    className={clsx("w-full py-2.5", colors.btn)}
                                >
                                    {subscription?.plan?.price_monthly > plan.price_monthly ? "Downgrade" : "Upgrade"} to {plan.name}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Feature Comparison Table */}
            <div className="card overflow-x-auto">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">Feature Comparison</h2>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-800">
                            <th className="text-left py-3 text-gray-500 font-medium">Feature</th>
                            <th className="text-center py-3 text-gray-700 dark:text-gray-300 font-semibold">Starter</th>
                            <th className="text-center py-3 text-brand-600 font-semibold">Business</th>
                            <th className="text-center py-3 text-purple-600 font-semibold">Enterprise</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {FEATURE_TABLE.map((row) => (
                            <tr key={row.label} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <td className="py-3 text-gray-700 dark:text-gray-300">{row.label}</td>
                                <td className="py-3 text-center"><FeatureCell value={row.starter} /></td>
                                <td className="py-3 text-center"><FeatureCell value={row.business} /></td>
                                <td className="py-3 text-center"><FeatureCell value={row.enterprise} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Payment Modal */}
            {payModal && (
                <PaymentModal
                    isOpen
                    onClose={() => setPayModal(null)}
                    amount={annual ? payModal.price_annual / 12 : payModal.price_monthly}
                    description={`${payModal.name} Plan — ${annual ? "Annual" : "Monthly"}`}
                    onConfirm={(method) => handleUpgrade(payModal, method)}
                />
            )}
        </div>
    );
}
