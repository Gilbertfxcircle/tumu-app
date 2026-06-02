import api from './api';
import type { ClinicVisit, MedicalRecord, PaginatedResponse } from '../types';

export interface ClinicVisitQueryParams {
  page?: number;
  page_size?: number;
  patient_type?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
}

export interface MedicalRecordQueryParams {
  page?: number;
  page_size?: number;
  student_id?: string;
}

const clinicService = {
  // Clinic Visits
  async getVisits(params: ClinicVisitQueryParams): Promise<PaginatedResponse<ClinicVisit>> {
    const response = await api.get('/clinic/visits', { params });
    return response.data;
  },

  async getVisit(id: string): Promise<ClinicVisit> {
    const response = await api.get(`/clinic/visits/${id}`);
    return response.data;
  },

  async createVisit(data: Partial<ClinicVisit>): Promise<ClinicVisit> {
    const response = await api.post('/clinic/visits', data);
    return response.data;
  },

  async updateVisit(id: string, data: Partial<ClinicVisit>): Promise<ClinicVisit> {
    const response = await api.put(`/clinic/visits/${id}`, data);
    return response.data;
  },

  // Medical Records
  async getRecords(params: MedicalRecordQueryParams): Promise<PaginatedResponse<MedicalRecord>> {
    const response = await api.get('/clinic/records', { params });
    return response.data;
  },

  async getStudentRecord(studentId: string): Promise<MedicalRecord> {
    const response = await api.get(`/clinic/records/student/${studentId}`);
    return response.data;
  },

  async createRecord(data: Partial<MedicalRecord>): Promise<MedicalRecord> {
    const response = await api.post('/clinic/records', data);
    return response.data;
  },

  async updateRecord(id: string, data: Partial<MedicalRecord>): Promise<MedicalRecord> {
    const response = await api.put(`/clinic/records/${id}`, data);
    return response.data;
  },
};

export default clinicService;
