import { defineStore } from 'pinia';
import { apiGet, apiPost } from '@/api/http';

export type Role = 'ADMIN' | 'STUDENT' | 'PARENT';

export interface User {
  id: number;
  loginName: string;
  displayName: string;
  role: Role;
}

interface LoginResponse {
  user: User;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    initialized: false,
    loading: false
  }),
  getters: {
    homePath(state): string {
      if (state.user?.role === 'ADMIN') return '/admin/today';
      if (state.user?.role === 'PARENT') return '/parent/home';
      return '/student/today';
    }
  },
  actions: {
    async login(loginName: string, password: string) {
      this.loading = true;
      try {
        const result = await apiPost<LoginResponse>('/auth/login', { loginName, password });
        this.user = result.user;
        this.initialized = true;
        return result.user;
      } finally {
        this.loading = false;
      }
    },
    async fetchMe() {
      if (this.initialized) return;
      try {
        this.user = await apiGet<User>('/auth/me');
      } catch {
        this.user = null;
      } finally {
        this.initialized = true;
      }
    },
    async logout() {
      try {
        await apiPost('/auth/logout');
      } finally {
        this.user = null;
        this.initialized = true;
      }
    }
  }
});