import axios from 'axios';
import type { OverviewStats, Post, User } from '../types';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  if (memoryToken) {
    config.headers.Authorization = `Bearer ${memoryToken}`;
  }
  return config;
});

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    const serverMsg = err.response?.data?.error;
    if (typeof serverMsg === 'string' && serverMsg.trim()) {
      return serverMsg;
    }
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return fallback;
}

export const authApi = {
  async register(payload: { name: string; email: string; password: string; bio?: string }): Promise<{ user: User; token: string }> {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  async login(payload: { email: string; password: string }): Promise<{ user: User; token: string }> {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
  async me(): Promise<User> {
    const { data } = await api.get('/auth/me');
    return data.user;
  },
  async updateProfile(formData: FormData): Promise<User> {
    const { data } = await api.put('/auth/profile', formData);
    return data.user;
  },
};

export const postsApi = {
  async list(params?: { category?: string; search?: string; sort?: 'newest' | 'popular'; mine?: boolean }): Promise<Post[]> {
    const { data } = await api.get('/posts', { params });
    return data.posts;
  },
  async get(id: string): Promise<Post> {
    const { data } = await api.get(`/posts/${encodeURIComponent(id)}`);
    return data.post;
  },
  async create(formData: FormData): Promise<Post> {
    const { data } = await api.post('/posts', formData);
    return data.post;
  },
  async update(id: string, formData: FormData): Promise<Post> {
    const { data } = await api.put(`/posts/${encodeURIComponent(id)}`, formData);
    return data.post;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/posts/${encodeURIComponent(id)}`);
  },
  async toggleLike(id: string): Promise<Post> {
    const { data } = await api.post(`/posts/${encodeURIComponent(id)}/like`);
    return data.post;
  },
  async addComment(id: string, text: string): Promise<Post> {
    const { data } = await api.post(`/posts/${encodeURIComponent(id)}/comments`, { text });
    return data.post;
  },
  async removeComment(postId: string, commentId: string): Promise<Post> {
    const { data } = await api.delete(
      `/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`
    );
    return data.post;
  },
};

export const overviewApi = {
  async get(): Promise<OverviewStats> {
    const { data } = await api.get('/overview');
    return data;
  },
};
