import { client } from './client';
import type { UserResponse } from '../types';

export const users_api = {
    me: () => client.get('/users/me'),
    update: (data: Pick<UserResponse, 'first_name' | 'last_name'>) => client.put<UserResponse>('/users/me', data),
    upload_avatar: (file: File) => {
        const form = new FormData();
        form.append('avatar', file);
        return client.put<UserResponse>('/users/me/avatar', form);
    }
};