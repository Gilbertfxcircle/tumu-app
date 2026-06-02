import api from './api';
import type { InventoryItem, Supplier, ProcurementRecord, PaginatedResponse } from '../types';

export interface InventoryItemQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
  low_stock?: boolean;
}

export interface SupplierQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
}

export interface ProcurementQueryParams {
  page?: number;
  page_size?: number;
  status?: string;
  item_id?: string;
}

const inventoryService = {
  // Inventory Items
  async getItems(params: InventoryItemQueryParams): Promise<PaginatedResponse<InventoryItem>> {
    const response = await api.get('/inventory/items', { params });
    return response.data;
  },

  async getItem(id: string): Promise<InventoryItem> {
    const response = await api.get(`/inventory/items/${id}`);
    return response.data;
  },

  async createItem(data: Partial<InventoryItem>): Promise<InventoryItem> {
    const response = await api.post('/inventory/items', data);
    return response.data;
  },

  async updateItem(id: string, data: Partial<InventoryItem>): Promise<InventoryItem> {
    const response = await api.put(`/inventory/items/${id}`, data);
    return response.data;
  },

  async deleteItem(id: string): Promise<void> {
    await api.delete(`/inventory/items/${id}`);
  },

  // Suppliers
  async getSuppliers(params: SupplierQueryParams): Promise<PaginatedResponse<Supplier>> {
    const response = await api.get('/inventory/suppliers', { params });
    return response.data;
  },

  async getSupplier(id: string): Promise<Supplier> {
    const response = await api.get(`/inventory/suppliers/${id}`);
    return response.data;
  },

  async createSupplier(data: Partial<Supplier>): Promise<Supplier> {
    const response = await api.post('/inventory/suppliers', data);
    return response.data;
  },

  async updateSupplier(id: string, data: Partial<Supplier>): Promise<Supplier> {
    const response = await api.put(`/inventory/suppliers/${id}`, data);
    return response.data;
  },

  async deleteSupplier(id: string): Promise<void> {
    await api.delete(`/inventory/suppliers/${id}`);
  },

  // Procurements
  async getProcurements(params: ProcurementQueryParams): Promise<PaginatedResponse<ProcurementRecord>> {
    const response = await api.get('/inventory/procurements', { params });
    return response.data;
  },

  async createProcurement(data: Partial<ProcurementRecord>): Promise<ProcurementRecord> {
    const response = await api.post('/inventory/procurements', data);
    return response.data;
  },

  async approveProcurement(id: string): Promise<ProcurementRecord> {
    const response = await api.put(`/inventory/procurements/${id}/approve`);
    return response.data;
  },

  async rejectProcurement(id: string): Promise<ProcurementRecord> {
    const response = await api.put(`/inventory/procurements/${id}/reject`);
    return response.data;
  },

  async deliverProcurement(id: string): Promise<ProcurementRecord> {
    const response = await api.put(`/inventory/procurements/${id}/deliver`);
    return response.data;
  },
};

export default inventoryService;
