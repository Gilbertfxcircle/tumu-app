import api from './api';
import type { DashboardStats } from '../types';

const dashboardService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
};

export default dashboardService;
