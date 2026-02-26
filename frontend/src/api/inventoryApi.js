/**
 * inventoryApi.js — All inventory API calls.
 */
import apiClient from "./apiClient";

const BASE = "/inventory";

const inventoryApi = {
    // ── Categories ─────────────────────────────────────────────────
    getCategories: (params) => apiClient.get(`${BASE}/categories/`, { params }),
    createCategory: (data) => apiClient.post(`${BASE}/categories/`, data),
    updateCategory: (id, data) => apiClient.patch(`${BASE}/categories/${id}/`, data),
    deleteCategory: (id) => apiClient.delete(`${BASE}/categories/${id}/`),

    // ── Brands ─────────────────────────────────────────────────────
    getBrands: (params) => apiClient.get(`${BASE}/brands/`, { params }),
    createBrand: (data) => apiClient.post(`${BASE}/brands/`, data),
    updateBrand: (id, data) => apiClient.patch(`${BASE}/brands/${id}/`, data),
    deleteBrand: (id) => apiClient.delete(`${BASE}/brands/${id}/`),

    // ── Units ──────────────────────────────────────────────────────
    getUnits: () => apiClient.get(`${BASE}/units/`),
    createUnit: (data) => apiClient.post(`${BASE}/units/`, data),

    // ── Warehouses ─────────────────────────────────────────────────
    getWarehouses: () => apiClient.get(`${BASE}/warehouses/`),
    createWarehouse: (data) => apiClient.post(`${BASE}/warehouses/`, data),
    updateWarehouse: (id, data) => apiClient.patch(`${BASE}/warehouses/${id}/`, data),

    // ── Products ───────────────────────────────────────────────────
    getProducts: (params) => apiClient.get(`${BASE}/products/`, { params }),
    getProduct: (id) => apiClient.get(`${BASE}/products/${id}/`),
    createProduct: (data) => apiClient.post(`${BASE}/products/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
    }),
    updateProduct: (id, data) => apiClient.patch(`${BASE}/products/${id}/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
    }),
    deleteProduct: (id) => apiClient.delete(`${BASE}/products/${id}/`),
    getLowStock: () => apiClient.get(`${BASE}/products/low-stock/`),
    getOutOfStock: () => apiClient.get(`${BASE}/products/out-of-stock/`),
    importProducts: (file) => {
        const fd = new FormData();
        fd.append("file", file);
        return apiClient.post(`${BASE}/products/import/`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },
    exportProducts: (params) =>
        apiClient.get(`${BASE}/products/export/`, { params, responseType: "blob" }),

    // ── Stock ──────────────────────────────────────────────────────
    getStock: (params) => apiClient.get(`${BASE}/stock/`, { params }),
    adjustStock: (data) => apiClient.post(`${BASE}/stock/adjust/`, data),
    getAdjustments: (params) => apiClient.get(`${BASE}/stock/adjustments/`, { params }),
    getMovements: (productId, params) =>
        apiClient.get(`${BASE}/stock/movements/${productId}/`, { params }),
    getValuation: () => apiClient.get(`${BASE}/stock/valuation/`),

    // ── Transfers ──────────────────────────────────────────────────
    getTransfers: (params) => apiClient.get(`${BASE}/transfers/`, { params }),
    createTransfer: (data) => apiClient.post(`${BASE}/transfers/`, data),
    dispatchTransfer: (id) => apiClient.patch(`${BASE}/transfers/${id}/`, { action: "dispatch" }),
    receiveTransfer: (id) => apiClient.patch(`${BASE}/transfers/${id}/`, { action: "receive" }),
};

export default inventoryApi;
