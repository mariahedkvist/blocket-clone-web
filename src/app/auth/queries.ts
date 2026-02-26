import { useMutation, useQuery } from '@tanstack/react-query'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from './types'
import { api } from '../../lib/api/api'

export const useLogin = () => {
    return useMutation({
        mutationFn: (data: LoginRequest) =>
            api.post<AuthResponse>('/auth/login', data),
    })
}

export const useRegister = () => {
    return useMutation({
        mutationFn: (data: RegisterRequest) =>
            api.post<AuthResponse>('/auth/register', data),
    })
}

export const useCurrentUser = (enabled: boolean) => {
    return useQuery({
        queryKey: ['currentUser'],
        queryFn: () => api.get<User>('/auth/me'),
        enabled,
        retry: false,
    })
}