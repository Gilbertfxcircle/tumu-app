import api from './api';
import type { ClassInfo, Stream, Subject, Curriculum, PaginatedResponse } from '../types';

export interface ClassQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export interface SubjectQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  department?: string;
  is_elective?: boolean;
}

export interface CurriculumQueryParams {
  page?: number;
  page_size?: number;
  class_id?: string;
  subject_id?: string;
  term?: string;
  year?: number;
}

const academicService = {
  // Classes
  async getClasses(params: ClassQueryParams): Promise<PaginatedResponse<ClassInfo>> {
    const response = await api.get('/academic/classes', { params });
    return response.data;
  },

  async getClass(id: string): Promise<ClassInfo> {
    const response = await api.get(`/academic/classes/${id}`);
    return response.data;
  },

  async createClass(data: Partial<ClassInfo>): Promise<ClassInfo> {
    const response = await api.post('/academic/classes', data);
    return response.data;
  },

  async updateClass(id: string, data: Partial<ClassInfo>): Promise<ClassInfo> {
    const response = await api.put(`/academic/classes/${id}`, data);
    return response.data;
  },

  async deleteClass(id: string): Promise<void> {
    await api.delete(`/academic/classes/${id}`);
  },

  // Streams
  async getStreams(classId: string): Promise<Stream[]> {
    const response = await api.get(`/academic/classes/${classId}/streams`);
    return response.data;
  },

  async createStream(classId: string, data: { name: string }): Promise<Stream> {
    const response = await api.post(`/academic/classes/${classId}/streams`, data);
    return response.data;
  },

  async deleteStream(streamId: string): Promise<void> {
    await api.delete(`/academic/streams/${streamId}`);
  },

  // Subjects
  async getSubjects(params: SubjectQueryParams): Promise<PaginatedResponse<Subject>> {
    const response = await api.get('/academic/subjects', { params });
    return response.data;
  },

  async getSubject(id: string): Promise<Subject> {
    const response = await api.get(`/academic/subjects/${id}`);
    return response.data;
  },

  async createSubject(data: Partial<Subject>): Promise<Subject> {
    const response = await api.post('/academic/subjects', data);
    return response.data;
  },

  async updateSubject(id: string, data: Partial<Subject>): Promise<Subject> {
    const response = await api.put(`/academic/subjects/${id}`, data);
    return response.data;
  },

  async deleteSubject(id: string): Promise<void> {
    await api.delete(`/academic/subjects/${id}`);
  },

  // Curricula
  async getCurricula(params: CurriculumQueryParams): Promise<PaginatedResponse<Curriculum>> {
    const response = await api.get('/academic/curricula', { params });
    return response.data;
  },

  async createCurriculum(data: Partial<Curriculum>): Promise<Curriculum> {
    const response = await api.post('/academic/curricula', data);
    return response.data;
  },

  async deleteCurriculum(id: string): Promise<void> {
    await api.delete(`/academic/curricula/${id}`);
  },
};

export default academicService;
