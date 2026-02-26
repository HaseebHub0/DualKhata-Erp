import apiClient from './apiClient';

const salesApi = {
    // Customers (CRM)
    getCustomers: (params) => apiClient.get('/crm/customers/', { params }),
    getCustomer: (id) => apiClient.get(`/crm/customers/${id}/`),
    createCustomer: (data) => apiClient.post('/crm/customers/', data),
    updateCustomer: (id, data) => apiClient.patch(`/crm/customers/${id}/`, data),
    deleteCustomer: (id) => apiClient.delete(`/crm/customers/${id}/`),

    // Sales Orders
    getOrders: (params) => apiClient.get('/sales/orders/', { params }),
    getOrder: (id) => apiClient.get(`/sales/orders/${id}/`),
    createOrder: (data) => apiClient.post('/sales/orders/', data),
    updateOrder: (id, data) => apiClient.patch(`/sales/orders/${id}/`, data),
    confirmOrder: (id) => apiClient.post(`/sales/orders/${id}/confirm/`),
    convertToInvoice: (id) => apiClient.post(`/sales/orders/${id}/convert_to_invoice/`),

    // Invoices
    getInvoices: (params) => apiClient.get('/sales/invoices/', { params }),
    getInvoice: (id) => apiClient.get(`/sales/invoices/${id}/`),
    getInvoicePdf: (id) => apiClient.get(`/sales/invoices/${id}/pdf/`, { responseType: 'blob' }),

    // Payments
    getPayments: (params) => apiClient.get('/sales/payments/', { params }),
    createPayment: (data) => apiClient.post('/sales/payments/', data),

    // Reports
    getReceivables: () => apiClient.get('/sales/receivables/'),
};

export default salesApi;
