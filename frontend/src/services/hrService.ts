import api from './api';

export interface LeaveRequestQueryParams {
  page?: number;
  page_size?: number;
  staff_id?: string;
  status?: string;
  leave_type?: string;
}

export interface LeaveRequestCreateData {
  staff_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason?: string;
}

export interface AppraisalQueryParams {
  page?: number;
  page_size?: number;
  staff_id?: string;
  period?: string;
  status?: string;
}

export interface AppraisalCreateData {
  staff_id: string;
  period?: string;
  score?: number;
  reviewer_id?: string;
  comments?: string;
  status?: string;
}

const hrService = {
  async getLeaveRequests(params: LeaveRequestQueryParams) {
    const response = await api.get('/hr/leave-requests', { params });
    return response.data;
  },

  async getLeaveRequest(id: string) {
    const response = await api.get(`/hr/leave-requests/${id}`);
    return response.data;
  },

  async createLeaveRequest(data: LeaveRequestCreateData) {
    const response = await api.post('/hr/leave-requests', data);
    return response.data;
  },

  async approveLeaveRequest(id: string) {
    const response = await api.put(`/hr/leave-requests/${id}/approve`);
    return response.data;
  },

  async rejectLeaveRequest(id: string) {
    const response = await api.put(`/hr/leave-requests/${id}/reject`);
    return response.data;
  },

  async getAppraisals(params: AppraisalQueryParams) {
    const response = await api.get('/hr/appraisals', { params });
    return response.data;
  },

  async getAppraisal(id: string) {
    const response = await api.get(`/hr/appraisals/${id}`);
    return response.data;
  },

  async createAppraisal(data: AppraisalCreateData) {
    const response = await api.post('/hr/appraisals', data);
    return response.data;
  },

  async updateAppraisal(id: string, data: Partial<AppraisalCreateData>) {
    const response = await api.put(`/hr/appraisals/${id}`, data);
    return response.data;
  },
};

export default hrService;
