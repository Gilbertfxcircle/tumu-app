import api from './api';
import type { InstallationData } from '../types';

export interface InstallationStatus {
  installed: boolean;
  school_name?: string;
}

const installationService = {
  async checkInstallation(): Promise<InstallationStatus> {
    const response = await api.get('/installation/status');
    return response.data;
  },

  async runInstallation(data: InstallationData): Promise<{ message: string; success: boolean }> {
    const response = await api.post('/installation/setup', data);
    return response.data;
  },
};

export default installationService;
