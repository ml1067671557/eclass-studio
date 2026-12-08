import axios, { type AxiosRequestConfig } from 'axios';

export interface ApiEnvelope<T> {
  code: string;
  message: string;
  data: T;
  requestId?: string | null;
}

export const http = axios.create({
  baseURL: '/kemai/api/v1',
  withCredentials: true,
  timeout: 15000
});

http.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('kemai:unauthorized'));
    }
    const message = error.response?.data?.message ?? error.message ?? '请求失败';
    return Promise.reject(new Error(message));
  }
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return http.get(url, config) as Promise<T>;
}

export async function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return http.post(url, body) as Promise<T>;
}

export async function apiPut<T>(url: string, body?: unknown): Promise<T> {
  return http.put(url, body) as Promise<T>;
}