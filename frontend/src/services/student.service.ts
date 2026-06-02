import api from './api';
import type { Student, PaginatedResponse } from '../types';

export interface StudentQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  class_id?: string;
  status?: string;
}

const studentService = {
  async getStudents(params: StudentQueryParams): Promise<PaginatedResponse<Student>> {
    const response = await api.get('/students', { params });
    return response.data;
  },

  async getStudent(id: string): Promise<Student> {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },

  async createStudent(data: Partial<Student>): Promise<Student> {
    const response = await api.post('/students', data);
    return response.data;
  },

  async updateStudent(id: string, data: Partial<Student>): Promise<Student> {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
  },

  async deleteStudent(id: string): Promise<void> {
    await api.delete(`/students/${id}`);
  },
};

export default studentService;
