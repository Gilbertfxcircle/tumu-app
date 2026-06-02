import api from './api';
import type { PaginatedResponse } from '../types';
import type { Book, Borrowing, LibraryStats } from '../types';

export interface BookQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
}

export interface BorrowingQueryParams {
  page?: number;
  page_size?: number;
  status?: string;
  borrower_type?: string;
  book_id?: string;
}

export interface IssueBookData {
  book_id: string;
  borrower_id: string;
  borrower_type: string;
  borrow_date: string;
  due_date: string;
}

const libraryService = {
  async getBooks(params: BookQueryParams): Promise<PaginatedResponse<Book>> {
    const response = await api.get('/library/books', { params });
    return response.data;
  },

  async getBook(id: string): Promise<Book> {
    const response = await api.get(`/library/books/${id}`);
    return response.data;
  },

  async createBook(data: Partial<Book>): Promise<Book> {
    const response = await api.post('/library/books', data);
    return response.data;
  },

  async updateBook(id: string, data: Partial<Book>): Promise<Book> {
    const response = await api.put(`/library/books/${id}`, data);
    return response.data;
  },

  async deleteBook(id: string): Promise<void> {
    await api.delete(`/library/books/${id}`);
  },

  async getBorrowings(params: BorrowingQueryParams): Promise<PaginatedResponse<Borrowing>> {
    const response = await api.get('/library/borrowings', { params });
    return response.data;
  },

  async getBorrowing(id: string): Promise<Borrowing> {
    const response = await api.get(`/library/borrowings/${id}`);
    return response.data;
  },

  async issueBook(data: IssueBookData): Promise<Borrowing> {
    const response = await api.post('/library/borrowings', data);
    return response.data;
  },

  async returnBook(id: string): Promise<Borrowing> {
    const response = await api.put(`/library/borrowings/${id}/return`);
    return response.data;
  },

  async getLibraryStats(): Promise<LibraryStats> {
    const response = await api.get('/library/stats');
    return response.data;
  },
};

export default libraryService;
