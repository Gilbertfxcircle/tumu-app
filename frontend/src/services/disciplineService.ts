import api from './api';
import type { DisciplineCase, PaginatedResponse } from '../types';

export interface DisciplineQueryParams {
  page?: number;
  page_size?: number;
  student_id?: string;
  category?: string;
  severity?: string;
  status?: string;
}

const disciplineService = {
  async getCases(params: DisciplineQueryParams): Promise<PaginatedResponse<DisciplineCase>> {
    const response = await api.get('/discipline', { params });
    return response.data;
  },

  async getCase(id: string): Promise<DisciplineCase> {
    const response = await api.get(`/discipline/${id}`);
    return response.data;
  },

  async createCase(data: Partial<DisciplineCase>): Promise<DisciplineCase> {
    const response = await api.post('/discipline', data);
    return response.data;
  },

  async updateCase(id: string, data: Partial<DisciplineCase>): Promise<DisciplineCase> {
    const response = await api.put(`/discipline/${id}`, data);
    return response.data;
  },

  async deleteCase(id: string): Promise<void> {
    await api.delete(`/discipline/${id}`);
  },

  async resolveCase(id: string): Promise<DisciplineCase> {
    const response = await api.put(`/discipline/${id}/resolve`);
    return response.data;
  },

  async notifyParent(id: string): Promise<DisciplineCase> {
    const response = await api.put(`/discipline/${id}/notify-parent`);
    return response.data;
  },
};

export default disciplineService;
