import api from './api';
import type { Visitor, PaginatedResponse } from '../types';

export interface VisitorQueryParams {
  page?: number;
  page_size?: number;
  status?: string;
  date_from?: string;
  date_to?: string;
}

const visitorService = {
  async getVisitors(params: VisitorQueryParams): Promise<PaginatedResponse<Visitor>> {
    const response = await api.get('/visitors', { params });
    return response.data;
  },

  async getActiveVisitors(params?: { page?: number; page_size?: number }): Promise<PaginatedResponse<Visitor>> {
    const response = await api.get('/visitors/active', { params });
    return response.data;
  },

  async getVisitor(id: string): Promise<Visitor> {
    const response = await api.get(`/visitors/${id}`);
    return response.data;
  },

  async createVisitor(data: Partial<Visitor>): Promise<Visitor> {
    const response = await api.post('/visitors', data);
    return response.data;
  },

  async checkoutVisitor(id: string): Promise<Visitor> {
    const response = await api.put(`/visitors/${id}/checkout`);
    return response.data;
  },
};

export default visitorService;
