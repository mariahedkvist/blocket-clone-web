import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5002/api'

const AUTH_TOKEN_KEY = 'access_token'

const axiosInstance: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    timeout: 30000, // 30 seconds
})

axiosInstance.interceptors.request.use((config) => {
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY)
    if (token != null) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export function getStoredToken(): string | null {
    return sessionStorage.getItem(AUTH_TOKEN_KEY)
}

export function setStoredToken(token: string): void {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearStoredToken(): void {
    sessionStorage.removeItem(AUTH_TOKEN_KEY)
}

export async function fetchApi<T = unknown>(
    endpoint: string,
    config?: AxiosRequestConfig,
): Promise<T> {
    const response = await axiosInstance.request<T>({
        url: endpoint,
        ...config,
    })
    return response.data
}

export const api = {
    get: <T = unknown>(endpoint: string, config?: AxiosRequestConfig) =>
        fetchApi<T>(endpoint, { ...config, method: 'GET' }),
    post: <T = unknown>(endpoint: string, data?: unknown, config?: AxiosRequestConfig) =>
        fetchApi<T>(endpoint, {
            ...config,
            method: 'POST',
            data,
        }),
    put: <T = unknown>(endpoint: string, data?: unknown, config?: AxiosRequestConfig) =>
        fetchApi<T>(endpoint, {
            ...config,
            method: 'PUT',
            data,
        }),
    patch: <T = unknown>(endpoint: string, data?: unknown, config?: AxiosRequestConfig) =>
        fetchApi<T>(endpoint, {
            ...config,
            method: 'PATCH',
            data,
        }),
    delete: <T = unknown>(endpoint: string, config?: AxiosRequestConfig) =>
        fetchApi<T>(endpoint, { ...config, method: 'DELETE' }),
}
