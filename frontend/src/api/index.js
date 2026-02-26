// Add subscription/module/invoice API calls to the existing exports
import apiClient from "./apiClient";

import inventoryApi from "./inventoryApi";
import salesApi from "./salesApi";
import purchasesApi from "./purchasesApi";
import financeApi from "./financeApi";
import hrmApi from "./hrmApi";
import reportsApi from "./reportsApi";

export {
    apiClient,
    inventoryApi,
    salesApi,
    purchasesApi,
    financeApi,
    hrmApi,
    reportsApi
};

export const authApi = {
    login: (credentials) => apiClient.post("/auth/login/", credentials),
    register: (data) => apiClient.post("/auth/register/", data),
    getMe: () => apiClient.get("/auth/me/"),
    updateMe: (data) => apiClient.patch("/auth/me/", data),
    changePassword: (data) => apiClient.post("/auth/change-password/", data),
    forgotPassword: (email) => apiClient.post("/auth/password-reset/", { email }),
    resetPassword: (data) => apiClient.post("/auth/password-reset/confirm/", data),
    refreshToken: (refresh) => apiClient.post("/auth/token/refresh/", { refresh }),
    // User Management
    getUsers: () => apiClient.get("/auth/users/"),
    createUser: (data) => apiClient.post("/auth/users/", data),
    updateUser: (id, data) => apiClient.patch(`/auth/users/${id}/`, data),
    deleteUser: (id) => apiClient.delete(`/auth/users/${id}/`),
    getRoles: () => apiClient.get("/auth/roles/"),
};

export const posApi = {
    getSessions: () => apiClient.get("/pos/sessions/"),
    openSession: (data) => apiClient.post("/pos/sessions/", data),
    closeSession: (id, data) => apiClient.patch(`/pos/sessions/${id}/`, data),
    getSales: (params) => apiClient.get("/pos/sales/", { params }),
    createSale: (data) => apiClient.post("/pos/sales/", data),
};

// ── Subscriptions / Marketplace ────────────────────────────────────────────────
export const subscriptionApi = {
    getPlans: () => apiClient.get("/plans/"),
    getSubscription: () => apiClient.get("/subscription/"),
    upgrade: (data) => apiClient.post("/subscription/upgrade/", data),
    cancel: () => apiClient.post("/subscription/cancel/"),
    getModules: () => apiClient.get("/modules/"),
    getActiveModules: () => apiClient.get("/modules/active/"),
    activateModule: (data) => apiClient.post("/modules/activate/", data),
    getInvoices: () => apiClient.get("/invoices/"),
};
