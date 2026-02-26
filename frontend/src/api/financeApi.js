import apiClient from './apiClient';

const financeApi = {
    // Chart of Accounts
    getAccountTypes: () => apiClient.get('/finance/account-types/'),
    getAccounts: (params) => apiClient.get('/finance/accounts/', { params }),
    getAccount: (id) => apiClient.get(`/finance/accounts/${id}/`),
    createAccount: (data) => apiClient.post('/finance/accounts/', data),
    updateAccount: (id, data) => apiClient.patch(`/finance/accounts/${id}/`, data),
    deleteAccount: (id) => apiClient.delete(`/finance/accounts/${id}/`),

    // Journal Entries
    getJournalEntries: (params) => apiClient.get('/finance/journal-entries/', { params }),
    getJournalEntry: (id) => apiClient.get(`/finance/journal-entries/${id}/`),
    createJournalEntry: (data) => apiClient.post('/finance/journal-entries/', data),
    postJournalEntry: (id) => apiClient.post(`/finance/journal-entries/${id}/post_entry/`),

    // Expenses
    getExpenseCategories: () => apiClient.get('/finance/expense-categories/'),
    getExpenses: (params) => apiClient.get('/finance/expenses/', { params }),
    createExpense: (data) => apiClient.post('/finance/expenses/', data),

    // Banking
    getBankAccounts: () => apiClient.get('/finance/bank-accounts/'),
    getBankTransactions: (accountId, params) =>
        apiClient.get('/finance/bank-transactions/', { params: { ...params, bank_account: accountId } }),

    // Reports
    getTrialBalance: (date) => apiClient.get('/finance/reports/trial_balance/', { params: { date } }),
    getProfitLoss: (startDate, endDate) =>
        apiClient.get('/finance/reports/profit_loss/', { params: { start_date: startDate, end_date: endDate } }),
    refreshBalances: () => apiClient.post('/finance/reports/refresh_balances/'),
};

export default financeApi;
