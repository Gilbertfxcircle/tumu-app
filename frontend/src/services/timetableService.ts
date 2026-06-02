import api from './api';
import type { TimetableInfo, TimetableSlot, PaginatedResponse } from '../types';

export interface TimetableQueryParams {
  page?: number;
  page_size?: number;
  class_id?: string;
  term?: string;
  year?: number;
  is_active?: boolean;
}

export interface SlotCreateData {
  day_of_week: number;
  start_time?: string;
  end_time?: string;
  subject_id?: string;
  teacher_id?: string;
  room?: string;
}

const timetableService = {
  async getTimetables(params: TimetableQueryParams): Promise<PaginatedResponse<TimetableInfo>> {
    const response = await api.get('/timetable', { params });
    return response.data;
  },

  async getTimetable(id: string): Promise<TimetableInfo> {
    const response = await api.get(`/timetable/${id}`);
    return response.data;
  },

  async createTimetable(data: Partial<TimetableInfo>): Promise<TimetableInfo> {
    const response = await api.post('/timetable', data);
    return response.data;
  },

  async updateTimetable(id: string, data: Partial<TimetableInfo>): Promise<TimetableInfo> {
    const response = await api.put(`/timetable/${id}`, data);
    return response.data;
  },

  async deleteTimetable(id: string): Promise<void> {
    await api.delete(`/timetable/${id}`);
  },

  async addSlot(timetableId: string, data: SlotCreateData): Promise<TimetableSlot> {
    const response = await api.post(`/timetable/${timetableId}/slots`, data);
    return response.data;
  },

  async deleteSlot(timetableId: string, slotId: string): Promise<void> {
    await api.delete(`/timetable/${timetableId}/slots/${slotId}`);
  },

  async getTeacherSchedule(teacherId: string): Promise<TimetableSlot[]> {
    const response = await api.get(`/timetable/teacher/${teacherId}`);
    return response.data;
  },
};

export default timetableService;
