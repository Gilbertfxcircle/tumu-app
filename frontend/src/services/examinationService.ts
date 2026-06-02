import api from './api';
import type { PaginatedResponse } from '../types';
import type {
  Examination,
  ExamResult,
  ReportCard,
  RankingResponse,
} from '../types';

export interface ExamQueryParams {
  page?: number;
  page_size?: number;
  term?: string;
  year?: number;
  exam_type?: string;
  status?: string;
}

export interface ExamResultQueryParams {
  page?: number;
  page_size?: number;
  subject_id?: string;
  student_id?: string;
}

export interface ReportCardQueryParams {
  page?: number;
  page_size?: number;
  student_id?: string;
  term?: string;
  year?: number;
}

export interface ExamResultEntry {
  student_id: string;
  subject_id: string;
  marks?: number;
  grade?: string;
  remarks?: string;
}

export interface ReportCardGenerateData {
  student_id: string;
  term: string;
  year: number;
  class_id?: string;
  teacher_remarks?: string;
  head_remarks?: string;
}

const examinationService = {
  async getExams(params: ExamQueryParams): Promise<PaginatedResponse<Examination>> {
    const response = await api.get('/exams', { params });
    return response.data;
  },

  async getExam(id: string): Promise<Examination> {
    const response = await api.get(`/exams/${id}`);
    return response.data;
  },

  async createExam(data: Partial<Examination>): Promise<Examination> {
    const response = await api.post('/exams', data);
    return response.data;
  },

  async updateExam(id: string, data: Partial<Examination>): Promise<Examination> {
    const response = await api.put(`/exams/${id}`, data);
    return response.data;
  },

  async deleteExam(id: string): Promise<void> {
    await api.delete(`/exams/${id}`);
  },

  async submitResults(examId: string, results: ExamResultEntry[]): Promise<ExamResult[]> {
    const response = await api.post(`/exams/${examId}/results`, { results });
    return response.data;
  },

  async getExamResults(examId: string, params: ExamResultQueryParams): Promise<PaginatedResponse<ExamResult>> {
    const response = await api.get(`/exams/${examId}/results`, { params });
    return response.data;
  },

  async updateResult(resultId: string, data: Partial<ExamResult>): Promise<ExamResult> {
    const response = await api.put(`/exams/results/${resultId}`, data);
    return response.data;
  },

  async getExamRankings(examId: string, classId?: string): Promise<RankingResponse> {
    const params = classId ? { class_id: classId } : {};
    const response = await api.get(`/exams/${examId}/rankings`, { params });
    return response.data;
  },

  async getReportCards(params: ReportCardQueryParams): Promise<PaginatedResponse<ReportCard>> {
    const response = await api.get('/report-cards', { params });
    return response.data;
  },

  async getReportCard(id: string): Promise<ReportCard> {
    const response = await api.get(`/report-cards/${id}`);
    return response.data;
  },

  async generateReportCard(data: ReportCardGenerateData): Promise<ReportCard> {
    const response = await api.post('/report-cards/generate', data);
    return response.data;
  },
};

export default examinationService;
