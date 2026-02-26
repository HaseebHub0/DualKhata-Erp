/**
 * useInventoryStore — Zustand store for inventory UI state.
 * Heavy data lives in React Query; this stores UI-only state.
 */
import { create } from "zustand";

const useInventoryStore = create((set, get) => ({
    // ── Product filters ───────────────────────────────────────────
    filters: {
        search: "",
        category: "",
        brand: "",
        stock_status: "",
        product_type: "",
        is_active: "",
    },
    setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
    resetFilters: () =>
        set({ filters: { search: "", category: "", brand: "", stock_status: "", product_type: "", is_active: "" } }),

    // ── Selected rows (bulk actions) ──────────────────────────────
    selectedIds: new Set(),
    toggleSelect: (id) =>
        set((s) => {
            const next = new Set(s.selectedIds);
            next.has(id) ? next.delete(id) : next.add(id);
            return { selectedIds: next };
        }),
    selectAll: (ids) => set({ selectedIds: new Set(ids) }),
    clearSelection: () => set({ selectedIds: new Set() }),

    // ── Drawer state ──────────────────────────────────────────────
    drawerOpen: false,
    drawerProduct: null, // null = create mode, object = edit mode
    openDrawer: (product = null) => set({ drawerOpen: true, drawerProduct: product }),
    closeDrawer: () => set({ drawerOpen: false, drawerProduct: null }),

    // ── Stock drill-down ──────────────────────────────────────────
    movementProductId: null,
    setMovementProduct: (id) => set({ movementProductId: id }),

    // ── Warehouse filter (stock overview) ─────────────────────────
    selectedWarehouse: "",
    setSelectedWarehouse: (id) => set({ selectedWarehouse: id }),

    // ── Optimistic stock adjustments ──────────────────────────────
    // Map of stockLevel.id → optimistic quantity (cleared on re-fetch)
    optimisticQty: {},
    setOptimisticQty: (stockId, qty) =>
        set((s) => ({ optimisticQty: { ...s.optimisticQty, [stockId]: qty } })),
    clearOptimistic: () => set({ optimisticQty: {} }),
}));

export default useInventoryStore;
