import api from './api';

export interface SalaryStructureQueryParams {
  page?: number;
  page_size?: number;
  staff_id?: string;
}

export interface SalaryStructureCreateData {
  staff_id: string;
  basic_salary: number;
  allowances?: Record<string, number>;
  deductions?: Record<string, number>;
  net_salary: number;
}

export interface PayrollRunQueryParams {
  page?: number;
  page_size?: number;
  month?: number;
  year?: number;
  status?: string;
}

export interface PayrollRunCreateData {
  month: number;
  year: number;
}

const payrollService = {
  async getSalaryStructures(params: SalaryStructureQueryParams) {
    const response = await api.get('/payroll/salary-structures', { params });
    return response.data;
  },

  async getSalaryStructure(id: string) {
    const response = await api.get(`/payroll/salary-structures/${id}`);
    return response.data;
  },

  async createSalaryStructure(data: SalaryStructureCreateData) {
    const response = await api.post('/payroll/salary-structures', data);
    return response.data;
  },

  async updateSalaryStructure(id: string, data: Partial<SalaryStructureCreateData>) {
    const response = await api.put(`/payroll/salary-structures/${id}`, data);
    return response.data;
  },

  async getPayrollRuns(params: PayrollRunQueryParams) {
    const response = await api.get('/payroll/runs', { params });
    return response.data;
  },

  async getPayrollRun(id: string) {
    const response = await api.get(`/payroll/runs/${id}`);
    return response.data;
  },

  async createPayrollRun(data: PayrollRunCreateData) {
    const response = await api.post('/payroll/runs', data);
    return response.data;
  },

  async processPayrollRun(id: string) {
    const response = await api.put(`/payroll/runs/${id}/process`);
    return response.data;
  },

  async getPayslipsForRun(runId: string, params?: { page?: number; page_size?: number }) {
    const response = await api.get(`/payroll/runs/${runId}/payslips`, { params });
    return response.data;
  },

  async getPayslipsForStaff(staffId: string, params?: { page?: number; page_size?: number }) {
    const response = await api.get(`/payroll/payslips/staff/${staffId}`, { params });
    return response.data;
  },
};

export default payrollService;
