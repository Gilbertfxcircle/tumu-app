import api from './api';
import type { Message, Announcement, PaginatedResponse } from '../types';

export interface MessageQueryParams {
  page?: number;
  page_size?: number;
}

export interface AnnouncementQueryParams {
  page?: number;
  page_size?: number;
  target_audience?: string;
  priority?: string;
  is_active?: boolean;
}

const communicationService = {
  async getInboxMessages(params: MessageQueryParams): Promise<PaginatedResponse<Message>> {
    const response = await api.get('/communication/messages', { params });
    return response.data;
  },

  async getSentMessages(params: MessageQueryParams): Promise<PaginatedResponse<Message>> {
    const response = await api.get('/communication/messages/sent', { params });
    return response.data;
  },

  async sendMessage(data: { recipient_id: string; subject?: string; body?: string }): Promise<Message> {
    const response = await api.post('/communication/messages', data);
    return response.data;
  },

  async markAsRead(id: string): Promise<Message> {
    const response = await api.put(`/communication/messages/${id}/read`);
    return response.data;
  },

  async getAnnouncements(params: AnnouncementQueryParams): Promise<PaginatedResponse<Announcement>> {
    const response = await api.get('/communication/announcements', { params });
    return response.data;
  },

  async getAnnouncement(id: string): Promise<Announcement> {
    const response = await api.get(`/communication/announcements/${id}`);
    return response.data;
  },

  async createAnnouncement(data: Partial<Announcement>): Promise<Announcement> {
    const response = await api.post('/communication/announcements', data);
    return response.data;
  },

  async updateAnnouncement(id: string, data: Partial<Announcement>): Promise<Announcement> {
    const response = await api.put(`/communication/announcements/${id}`, data);
    return response.data;
  },

  async deleteAnnouncement(id: string): Promise<void> {
    await api.delete(`/communication/announcements/${id}`);
  },
};

export default communicationService;
