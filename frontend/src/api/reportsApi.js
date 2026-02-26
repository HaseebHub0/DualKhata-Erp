import apiClient from './apiClient';

const reportsApi = {
    getDashboardSummary: () => apiClient.get('/reports/dashboard/'),

    // Analytics Reports
    getSalesSummary: (params) => apiClient.get('/reports/analytics/sales_summary/', { params }),
    getInventoryValuation: () => apiClient.get('/reports/analytics/inventory_valuation/'),
    getPurchaseSummary: (params) => apiClient.get('/reports/analytics/purchase_summary/', { params }),
    getInventoryAging: () => apiClient.get('/reports/analytics/inventory_aging/'),
    getFinancePnL: (params) => apiClient.get('/reports/analytics/finance_pnl/', { params }),

    // Definitions & Schedules
    getDefinitions: () => apiClient.get('/reports/definitions/'),
    getSchedules: () => apiClient.get('/reports/schedule/'),
    createSchedule: (data) => apiClient.post('/reports/schedule/', data),

    // Exports
    getExports: () => apiClient.get('/reports/exports/'),
};

export default reportsApi;
