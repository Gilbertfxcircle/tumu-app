import api from './api';
import type {
  FeeStructure,
  Payment,
  Expense,
  Invoice,
  PaginatedResponse,
} from '../types';

export interface FeeStructureQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  term?: string;
  year?: number;
  class_id?: string;
}

export interface PaymentQueryParams {
  page?: number;
  page_size?: number;
  student_id?: string;
  status?: string;
  payment_method?: string;
}

export interface ExpenseQueryParams {
  page?: number;
  page_size?: number;
  category?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
}

export interface InvoiceQueryParams {
  page?: number;
  page_size?: number;
  student_id?: string;
  status?: string;
  term?: string;
}

export interface RevenueReport {
  total_income: number;
  total_expenses: number;
  net_revenue: number;
  payment_count: number;
  expense_count: number;
}

export interface StudentBalance {
  student_id: string;
  total_fees: number;
  total_paid: number;
  balance: number;
}

const financeService = {
  // Fee Structures
  async getFeeStructures(params: FeeStructureQueryParams): Promise<PaginatedResponse<FeeStructure>> {
    const response = await api.get('/finance/fee-structures', { params });
    return response.data;
  },

  async getFeeStructure(id: string): Promise<FeeStructure> {
    const response = await api.get(`/finance/fee-structures/${id}`);
    return response.data;
  },

  async createFeeStructure(data: Partial<FeeStructure>): Promise<FeeStructure> {
    const response = await api.post('/finance/fee-structures', data);
    return response.data;
  },

  async updateFeeStructure(id: string, data: Partial<FeeStructure>): Promise<FeeStructure> {
    const response = await api.put(`/finance/fee-structures/${id}`, data);
    return response.data;
  },

  async deleteFeeStructure(id: string): Promise<void> {
    await api.delete(`/finance/fee-structures/${id}`);
  },

  // Payments
  async getPayments(params: PaymentQueryParams): Promise<PaginatedResponse<Payment>> {
    const response = await api.get('/finance/payments', { params });
    return response.data;
  },

  async getPayment(id: string): Promise<Payment> {
    const response = await api.get(`/finance/payments/${id}`);
    return response.data;
  },

  async createPayment(data: Partial<Payment>): Promise<Payment> {
    const response = await api.post('/finance/payments', data);
    return response.data;
  },

  async updatePayment(id: string, data: Partial<Payment>): Promise<Payment> {
    const response = await api.put(`/finance/payments/${id}`, data);
    return response.data;
  },

  // Expenses
  async getExpenses(params: ExpenseQueryParams): Promise<PaginatedResponse<Expense>> {
    const response = await api.get('/finance/expenses', { params });
    return response.data;
  },

  async getExpense(id: string): Promise<Expense> {
    const response = await api.get(`/finance/expenses/${id}`);
    return response.data;
  },

  async createExpense(data: Partial<Expense>): Promise<Expense> {
    const response = await api.post('/finance/expenses', data);
    return response.data;
  },

  async updateExpense(id: string, data: Partial<Expense>): Promise<Expense> {
    const response = await api.put(`/finance/expenses/${id}`, data);
    return response.data;
  },

  async deleteExpense(id: string): Promise<void> {
    await api.delete(`/finance/expenses/${id}`);
  },

  // Invoices
  async getInvoices(params: InvoiceQueryParams): Promise<PaginatedResponse<Invoice>> {
    const response = await api.get('/finance/invoices', { params });
    return response.data;
  },

  async getInvoice(id: string): Promise<Invoice> {
    const response = await api.get(`/finance/invoices/${id}`);
    return response.data;
  },

  async createInvoice(data: Partial<Invoice>): Promise<Invoice> {
    const response = await api.post('/finance/invoices', data);
    return response.data;
  },

  async updateInvoice(id: string, data: Partial<Invoice>): Promise<Invoice> {
    const response = await api.put(`/finance/invoices/${id}`, data);
    return response.data;
  },

  // Reports
  async getRevenueReport(): Promise<RevenueReport> {
    const response = await api.get('/finance/revenue-report');
    return response.data;
  },

  async getStudentBalance(studentId: string): Promise<StudentBalance> {
    const response = await api.get(`/finance/student/${studentId}/balance`);
    return response.data;
  },
};

export default financeService;
