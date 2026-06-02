import api from './api';
import type { DormitoryInfo, Room, BedAllocation, OccupancyStats, PaginatedResponse } from '../types';

export interface DormitoryQueryParams {
  page?: number;
  page_size?: number;
  gender?: string;
}

const dormitoryService = {
  async getDormitories(params: DormitoryQueryParams): Promise<PaginatedResponse<DormitoryInfo>> {
    const response = await api.get('/dormitory', { params });
    return response.data;
  },

  async getDormitory(id: string): Promise<DormitoryInfo> {
    const response = await api.get(`/dormitory/${id}`);
    return response.data;
  },

  async createDormitory(data: Partial<DormitoryInfo>): Promise<DormitoryInfo> {
    const response = await api.post('/dormitory', data);
    return response.data;
  },

  async updateDormitory(id: string, data: Partial<DormitoryInfo>): Promise<DormitoryInfo> {
    const response = await api.put(`/dormitory/${id}`, data);
    return response.data;
  },

  async deleteDormitory(id: string): Promise<void> {
    await api.delete(`/dormitory/${id}`);
  },

  async getRooms(dormitoryId: string, params?: { page?: number; page_size?: number }): Promise<PaginatedResponse<Room>> {
    const response = await api.get(`/dormitory/${dormitoryId}/rooms`, { params });
    return response.data;
  },

  async createRoom(dormitoryId: string, data: Partial<Room>): Promise<Room> {
    const response = await api.post(`/dormitory/${dormitoryId}/rooms`, data);
    return response.data;
  },

  async deleteRoom(roomId: string): Promise<void> {
    await api.delete(`/dormitory/rooms/${roomId}`);
  },

  async allocateBed(roomId: string, data: { student_id: string; bed_number?: string }): Promise<BedAllocation> {
    const response = await api.post(`/dormitory/rooms/${roomId}/allocate`, data);
    return response.data;
  },

  async vacateBed(allocationId: string): Promise<BedAllocation> {
    const response = await api.put(`/dormitory/allocations/${allocationId}/vacate`);
    return response.data;
  },

  async getOccupancyStats(): Promise<OccupancyStats> {
    const response = await api.get('/dormitory/occupancy');
    return response.data;
  },
};

export default dormitoryService;
