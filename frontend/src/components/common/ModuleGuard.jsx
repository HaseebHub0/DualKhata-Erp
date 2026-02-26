/**
 * ModuleGuard — wraps a route and blocks access if the module is not active.
 *
 * Usage:
 *   <ModuleGuard module="pos">
 *     <POSPage />
 *   </ModuleGuard>
 */
import { useNavigate } from "react-router-dom";
import useSubscriptionStore from "@/store/useSubscriptionStore";
import { Lock, ArrowRight } from "lucide-react";

export default function ModuleGuard({ module: moduleCode, children }) {
    const { hasModule, isLoading } = useSubscriptionStore();
    const navigate = useNavigate();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!hasModule(moduleCode)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
                <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Lock size={36} className="text-gray-400" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        Module Not Active
                    </h2>
                    <p className="text-gray-500 max-w-md">
                        Your current plan doesn't include the{" "}
                        <span className="font-semibold capitalize">{moduleCode.replace(/_/g, " ")}</span>{" "}
                        module. Upgrade your plan or activate it as an add-on.
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate("/pricing")}
                        className="btn-primary"
                    >
                        View Plans
                    </button>
                    <button
                        onClick={() => navigate("/marketplace")}
                        className="btn-secondary flex items-center gap-2"
                    >
                        Module Marketplace
                        <ArrowRight size={16} />
                    </button>
                </div>
            </div>
        );
    }

    return children;
}
