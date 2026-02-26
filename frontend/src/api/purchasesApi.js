import apiClient from './apiClient';

const purchasesApi = {
    // Suppliers
    getSuppliers: (params) => apiClient.get('/purchases/suppliers/', { params }),
    getSupplier: (id) => apiClient.get(`/purchases/suppliers/${id}/`),
    createSupplier: (data) => apiClient.post('/purchases/suppliers/', data),
    updateSupplier: (id, data) => apiClient.patch(`/purchases/suppliers/${id}/`, data),

    // Purchase Orders
    getOrders: (params) => apiClient.get('/purchases/orders/', { params }),
    getOrder: (id) => apiClient.get(`/purchases/orders/${id}/`),
    createOrder: (data) => apiClient.post('/purchases/orders/', data),
    sendPO: (id) => apiClient.post(`/purchases/orders/${id}/send/`),
    receivePO: (id, data) => apiClient.post(`/purchases/orders/${id}/receive/`, data),

    // Receipts (GRN)
    getReceipts: (params) => apiClient.get('/purchases/receipts/', { params }),
    getReceipt: (id) => apiClient.get(`/purchases/receipts/${id}/`),

    // Invoices
    getInvoices: (params) => apiClient.get('/purchases/invoices/', { params }),
    getInvoice: (id) => apiClient.get(`/purchases/invoices/${id}/`),

    // Payments
    createPayment: (data) => apiClient.post('/purchases/payments/', data),

    // Reports
    getPayables: () => apiClient.get('/purchases/payables/'),
};

export default purchasesApi;
