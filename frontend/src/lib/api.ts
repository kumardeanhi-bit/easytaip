import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ai-studio-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ai-studio-token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  me: () => api.get('/auth/me'),
};

// Generation
export interface GenerationRequest {
  prompt: string;
  model?: string;
  style?: string;
  negative_prompt?: string;
  width?: number;
  height?: number;
  frames?: number;
  face_reference?: string;
}

export interface GenerationResponse {
  id: string;
  type: 'image' | 'video' | 'motion' | 'influencer';
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  output_url?: string;
  thumbnail_url?: string;
  created_at: string;
}

export const generationApi = {
  create: (type: string, data: GenerationRequest) =>
    api.post<GenerationResponse>(`/generations/${type}`, data),
  list: (type?: string) =>
    api.get<GenerationResponse[]>('/generations', { params: { type } }),
  get: (id: string) =>
    api.get<GenerationResponse>(`/generations/${id}`),
  delete: (id: string) =>
    api.delete(`/generations/${id}`),
};

// Projects
export interface Project {
  id: string;
  name: string;
  type: string;
  thumbnail?: string;
  created_at: string;
  updated_at: string;
}

export const projectApi = {
  list: () => api.get<Project[]>('/projects'),
  create: (data: { name: string; type: string }) =>
    api.post<Project>('/projects', data),
  delete: (id: string) => api.delete(`/projects/${id}`),
};

// Upload
export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<{ url: string }>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
