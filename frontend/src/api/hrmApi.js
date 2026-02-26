import apiClient from './apiClient';

const hrmApi = {
    // Departments & Designations
    getDepartments: () => apiClient.get('/hrm/departments/'),
    createDepartment: (data) => apiClient.post('/hrm/departments/', data),
    updateDepartment: (id, data) => apiClient.patch(`/hrm/departments/${id}/`, data),
    deleteDepartment: (id) => apiClient.delete(`/hrm/departments/${id}/`),

    getDesignations: () => apiClient.get('/hrm/designations/'),
    createDesignation: (data) => apiClient.post('/hrm/designations/', data),
    updateDesignation: (id, data) => apiClient.patch(`/hrm/designations/${id}/`, data),
    deleteDesignation: (id) => apiClient.delete(`/hrm/designations/${id}/`),

    // Employees
    getEmployees: (params) => apiClient.get('/hrm/employees/', { params }),
    getEmployee: (id) => apiClient.get(`/hrm/employees/${id}/`),
    createEmployee: (data) => apiClient.post('/hrm/employees/', data),
    updateEmployee: (id, data) => apiClient.patch(`/hrm/employees/${id}/`, data),
    deleteEmployee: (id) => apiClient.delete(`/hrm/employees/${id}/`),
    getEmployeeSalaryStructure: (id) => apiClient.get(`/hrm/employees/${id}/salary_structure/`),
    updateEmployeeSalaryStructure: (id, data) => apiClient.post(`/hrm/employees/${id}/salary_structure/`, data),

    // Salary Components
    getSalaryComponents: () => apiClient.get('/hrm/salary-components/'),
    createSalaryComponent: (data) => apiClient.post('/hrm/salary-components/', data),
    updateSalaryComponent: (id, data) => apiClient.patch(`/hrm/salary-components/${id}/`, data),
    deleteSalaryComponent: (id) => apiClient.delete(`/hrm/salary-components/${id}/`),

    // Attendance
    getAttendance: (params) => apiClient.get('/hrm/attendance/', { params }),
    markAttendance: (data) => apiClient.post('/hrm/attendance/mark/', data),

    // Leaves
    getLeaveTypes: () => apiClient.get('/hrm/leave-types/'),
    getLeaveRequests: (params) => apiClient.get('/hrm/leave-requests/', { params }),
    createLeaveRequest: (data) => apiClient.post('/hrm/leave-requests/', data),
    approveLeaveRequest: (id, data) => apiClient.post(`/hrm/leave-requests/${id}/approve/`, data),

    // Payroll
    getPayrollRuns: () => apiClient.get('/hrm/payroll/'),
    runPayroll: (data) => apiClient.post('/hrm/payroll/run_payroll/', data),
    getPayrollSlips: (runId) => apiClient.get(`/hrm/payroll/${runId}/slips/`),
    getPayrollSlipPdf: (runId, slipId) =>
        apiClient.get(`/hrm/payroll/${runId}/slip-pdf/${slipId}/`, { responseType: 'blob' }),
};

export default hrmApi;
