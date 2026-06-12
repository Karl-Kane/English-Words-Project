import type { AuthResponse, CefrLevel, User } from '@/types';
import { api } from './client';

export const authApi = {
  async register(email: string, password: string, level: CefrLevel): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', { email, password, level });
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    return data;
  },

  async loginGoogle(idToken: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/google', { idToken });
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async me(): Promise<User> {
    const { data } = await api.get<{ user: User }>('/me');
    return data.user;
  },

  async updateLevel(currentLevel: CefrLevel): Promise<User> {
    const { data } = await api.patch<{ user: User }>('/me', { currentLevel });
    return data.user;
  },
};
