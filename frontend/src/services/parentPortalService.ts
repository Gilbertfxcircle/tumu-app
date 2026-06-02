import api from './api';

const parentPortalService = {
  async getChildren() {
    const response = await api.get('/parent/children');
    return response.data;
  },

  async getChildPerformance(studentId: string) {
    const response = await api.get(`/parent/children/${studentId}/performance`);
    return response.data;
  },

  async getChildAttendance(studentId: string) {
    const response = await api.get(`/parent/children/${studentId}/attendance`);
    return response.data;
  },

  async getChildFees(studentId: string) {
    const response = await api.get(`/parent/children/${studentId}/fees`);
    return response.data;
  },

  async getAnnouncements() {
    const response = await api.get('/parent/announcements');
    return response.data;
  },
};

export default parentPortalService;
