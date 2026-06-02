import api from './api';
import type { Vehicle, TransportRoute, RouteStop, StudentTransport, PaginatedResponse } from '../types';

export interface VehicleQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}

export interface RouteQueryParams {
  page?: number;
  page_size?: number;
  vehicle_id?: string;
}

const transportService = {
  // Vehicles
  async getVehicles(params: VehicleQueryParams): Promise<PaginatedResponse<Vehicle>> {
    const response = await api.get('/transport/vehicles', { params });
    return response.data;
  },

  async getVehicle(id: string): Promise<Vehicle> {
    const response = await api.get(`/transport/vehicles/${id}`);
    return response.data;
  },

  async createVehicle(data: Partial<Vehicle>): Promise<Vehicle> {
    const response = await api.post('/transport/vehicles', data);
    return response.data;
  },

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    const response = await api.put(`/transport/vehicles/${id}`, data);
    return response.data;
  },

  async deleteVehicle(id: string): Promise<void> {
    await api.delete(`/transport/vehicles/${id}`);
  },

  // Routes
  async getRoutes(params: RouteQueryParams): Promise<PaginatedResponse<TransportRoute>> {
    const response = await api.get('/transport/routes', { params });
    return response.data;
  },

  async getRoute(id: string): Promise<TransportRoute> {
    const response = await api.get(`/transport/routes/${id}`);
    return response.data;
  },

  async createRoute(data: Partial<TransportRoute>): Promise<TransportRoute> {
    const response = await api.post('/transport/routes', data);
    return response.data;
  },

  async updateRoute(id: string, data: Partial<TransportRoute>): Promise<TransportRoute> {
    const response = await api.put(`/transport/routes/${id}`, data);
    return response.data;
  },

  async deleteRoute(id: string): Promise<void> {
    await api.delete(`/transport/routes/${id}`);
  },

  // Route Stops
  async addStop(routeId: string, data: Partial<RouteStop>): Promise<RouteStop> {
    const response = await api.post(`/transport/routes/${routeId}/stops`, data);
    return response.data;
  },

  async deleteStop(stopId: string): Promise<void> {
    await api.delete(`/transport/routes/stops/${stopId}`);
  },

  // Student Assignments
  async assignStudent(routeId: string, data: { student_id: string; stop_id?: string; term?: string; year?: number }): Promise<StudentTransport> {
    const response = await api.post(`/transport/routes/${routeId}/assign-student`, data);
    return response.data;
  },

  async getRouteStudents(routeId: string, params?: { page?: number; page_size?: number }): Promise<PaginatedResponse<StudentTransport>> {
    const response = await api.get(`/transport/routes/${routeId}/students`, { params });
    return response.data;
  },
};

export default transportService;
