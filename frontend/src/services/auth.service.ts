import api from './api';

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface DeviceInfo {
  id: string;
  device_name: string;
  ip_address: string;
  last_active: string;
  is_current: boolean;
}

const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
    localStorage.removeItem('scholargrid-token');
    localStorage.removeItem('scholargrid-refresh-token');
    // Clear all service worker caches to prevent data leakage on shared devices
    if ('caches' in window) {
      caches.keys().then((names) => names.forEach((name) => caches.delete(name)));
    }
  },

  async refreshToken(token: string): Promise<LoginResponse> {
    const response = await api.post('/auth/refresh', { refresh_token: token });
    return response.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  async verifyOTP(email: string, otp: string): Promise<{ token: string }> {
    const response = await api.post('/auth/verify-otp', { email, otp });
    return response.data;
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.post('/auth/change-password', {
      old_password: oldPassword,
      new_password: newPassword,
    });
    return response.data;
  },

  async listDevices(): Promise<DeviceInfo[]> {
    const response = await api.get('/auth/devices');
    return response.data;
  },

  async revokeDevice(id: string): Promise<void> {
    await api.delete(`/auth/devices/${id}`);
  },

  async getProfile() {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export default authService;
