import api from './api';
import type { Staff, PaginatedResponse } from '../types';

export interface StaffQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  department?: string;
  status?: string;
}

const staffService = {
  async getStaff(params: StaffQueryParams): Promise<PaginatedResponse<Staff>> {
    const response = await api.get('/staff', { params });
    return response.data;
  },

  async getStaffMember(id: string): Promise<Staff> {
    const response = await api.get(`/staff/${id}`);
    return response.data;
  },

  async createStaff(data: Partial<Staff>): Promise<Staff> {
    const response = await api.post('/staff', data);
    return response.data;
  },

  async updateStaff(id: string, data: Partial<Staff>): Promise<Staff> {
    const response = await api.put(`/staff/${id}`, data);
    return response.data;
  },

  async deleteStaff(id: string): Promise<void> {
    await api.delete(`/staff/${id}`);
  },
};

export default staffService;
