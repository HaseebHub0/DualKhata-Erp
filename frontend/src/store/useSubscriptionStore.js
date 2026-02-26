/**
 * Zustand subscription store.
 * Holds the current plan, active module codes, trial status.
 */
import { create } from "zustand";
import apiClient from "@/api/apiClient";

const useSubscriptionStore = create((set, get) => ({
    subscription: null,
    activeModules: [], // list of module_code strings
    allModules: [],    // full registry with is_active, is_included_in_plan etc.
    isLoading: false,
    error: null,

    /** Fetch and populate subscription + module data. */
    fetchAll: async () => {
        set({ isLoading: true, error: null });
        try {
            const [subRes, modulesRes] = await Promise.all([
                apiClient.get("/subscription/"),
                apiClient.get("/modules/"),
            ]);
            const activeModules = modulesRes.data
                .filter((m) => m.is_active)
                .map((m) => m.code);

            set({
                subscription: subRes.data,
                allModules: modulesRes.data,
                activeModules,
                isLoading: false,
            });
        } catch {
            set({ isLoading: false });
        }
    },

    /** Check if a module is active for this org. */
    hasModule: (code) => get().activeModules.includes(code),

    /** Days remaining in trial (0 if not in trial). */
    trialDaysLeft: () => get().subscription?.trial_days_remaining ?? 0,
}));

export default useSubscriptionStore;
