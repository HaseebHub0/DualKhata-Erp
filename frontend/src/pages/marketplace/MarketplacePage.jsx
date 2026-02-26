import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { subscriptionApi } from "@/api";
import useSubscriptionStore from "@/store/useSubscriptionStore";
import PaymentModal from "@/components/common/PaymentModal";
import {
    Package, ShoppingCart, TrendingUp, ShoppingBag,
    Users, Building2, BarChart3, Cpu, FileText,
    Check, Plus, Loader2, Store,
} from "lucide-react";
import { clsx } from "clsx";
import toast from "react-hot-toast";

const ICON_MAP = {
    inventory: Package,
    pos: ShoppingCart,
    sales: TrendingUp,
    purchases: ShoppingBag,
    crm: Users,
    hrm: Building2,
    finance: BarChart3,
    manufacturing: Cpu,
    reports: FileText,
};

const COLOR_MAP = {
    inventory: "from-blue-500 to-cyan-400",
    pos: "from-orange-500 to-amber-400",
    sales: "from-green-500 to-emerald-400",
    purchases: "from-violet-500 to-purple-400",
    crm: "from-pink-500 to-rose-400",
    hrm: "from-teal-500 to-green-400",
    finance: "from-indigo-500 to-blue-400",
    manufacturing: "from-gray-600 to-slate-400",
    reports: "from-yellow-500 to-orange-400",
};

export default function MarketplacePage() {
    const [activating, setActivating] = useState(null); // module being activated
    const [payModal, setPayModal] = useState(null);
    const queryClient = useQueryClient();
    const { fetchAll } = useSubscriptionStore();

    const { data: modules = [], isLoading } = useQuery({
        queryKey: ["modules"],
        queryFn: () => subscriptionApi.getModules().then((r) => r.data),
    });

    const activateMutation = useMutation({
        mutationFn: ({ moduleCode, paymentMethod }) =>
            subscriptionApi.activateModule({ module_code: moduleCode, payment_method: paymentMethod }),
        onSuccess: async (res, variables) => {
            const data = res.data;
            if (data.gateway_url) {
                // Redirect-based payment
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
                // Free module or bank transfer — activated immediately
                toast.success(data.detail ?? "Module activated!");
                await fetchAll(); // refresh global module state
                queryClient.invalidateQueries(["modules"]);
            }
            setPayModal(null);
            setActivating(null);
        },
        onError: () => {
            toast.error("Activation failed. Please try again.");
            setActivating(null);
        },
    });

    const handleActivate = (mod) => {
        if (mod.price_addon === 0) {
            // Free — activate directly without modal
            setActivating(mod.code);
            activateMutation.mutate({ moduleCode: mod.code, paymentMethod: "manual" });
        } else {
            setPayModal(mod);
        }
    };

    const handlePayConfirm = (paymentMethod) => {
        activateMutation.mutate({ moduleCode: payModal.code, paymentMethod });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const activeModules = modules.filter((m) => m.is_active);
    const availableModules = modules.filter((m) => !m.is_active);

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <Store size={24} className="text-brand-600" />
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Module Marketplace</h1>
                </div>
                <p className="text-gray-500">
                    Extend DualKhata ERP with additional modules for your business needs.
                </p>
            </div>

            {/* Active modules */}
            {activeModules.length > 0 && (
                <section>
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                        Active Modules ({activeModules.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeModules.map((mod) => {
                            const Icon = ICON_MAP[mod.code] ?? Package;
                            const gradient = COLOR_MAP[mod.code] ?? "from-gray-400 to-gray-500";
                            return (
                                <div
                                    key={mod.code}
                                    className="card border border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={clsx("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0", gradient)}>
                                            <Icon size={22} className="text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{mod.name}</h3>
                                                {mod.is_included_in_plan && (
                                                    <span className="badge-green text-[10px] py-0">Included</span>
                                                )}
                                                {!mod.is_included_in_plan && mod.is_active && (
                                                    <span className="badge text-[10px] py-0 bg-blue-100 text-blue-700">Add-on</span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{mod.description}</p>
                                        </div>
                                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                                            <Check size={12} className="text-white" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Available add-ons */}
            {availableModules.length > 0 && (
                <section>
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                        Available Add-ons
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {availableModules.map((mod) => {
                            const Icon = ICON_MAP[mod.code] ?? Package;
                            const gradient = COLOR_MAP[mod.code] ?? "from-gray-400 to-gray-500";
                            const isThisActivating = activating === mod.code && activateMutation.isPending;

                            return (
                                <div key={mod.code} className="card group hover:shadow-lg transition-shadow">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div
                                            className={clsx(
                                                "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105",
                                                gradient
                                            )}
                                        >
                                            <Icon size={22} className="text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{mod.name}</h3>
                                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-3">{mod.description}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                                        <div>
                                            {mod.price_addon === 0 ? (
                                                <span className="text-sm font-semibold text-green-600">Free</span>
                                            ) : (
                                                <div>
                                                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                                                        Rs. {mod.price_addon.toLocaleString()}
                                                    </span>
                                                    <span className="text-xs text-gray-500">/mo</span>
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => handleActivate(mod)}
                                            disabled={isThisActivating}
                                            className="btn-primary py-1.5 px-3 text-sm flex items-center gap-1.5"
                                        >
                                            {isThisActivating ? (
                                                <><Loader2 size={14} className="animate-spin" /> Activating</>
                                            ) : (
                                                <><Plus size={14} /> Add Module</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {modules.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                    <Store size={40} className="mx-auto mb-3 opacity-40" />
                    <p>No modules available.</p>
                </div>
            )}

            {/* Payment Modal */}
            {payModal && (
                <PaymentModal
                    isOpen
                    onClose={() => setPayModal(null)}
                    amount={payModal.price_addon}
                    description={`Add-on: ${payModal.name}`}
                    onConfirm={handlePayConfirm}
                />
            )}
        </div>
    );
}
