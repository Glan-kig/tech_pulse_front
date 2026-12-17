import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { 
  UserProfile, 
  UpdateProfilePayload,
  ChangePasswordPayload 
} from '../models';
import { 
  Article, 
  Category, 
  Comment, 
  CreateCommentPayload, 
  Favorite, 
  ContactPayload, 
  ContactResponse,
  PaginatedResponse,
} from '../models';


// URL de base de l'API Django DRF
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Variables pour gérer la file d'attente lors du rafraîchissement du token
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];


const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

// Intercepteur pour ajouter le token JWT s'il est présent
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur de réponse : Gestion automatique du Refresh Token
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Vérifier si l'erreur est une 401 et qu'il ne s'agit pas déjà d'une tentative de refresh
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // Ignorer si la requête échouée était la demande de refresh elle-même
      if (originalRequest.url?.includes('/token/refresh/')) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Si un rafraîchissement est déjà en cours, mettre la requête en attente
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refresh_token');

      if (!refreshToken) {
        isRefreshing = false;
        localStorage.removeItem('access_token');
        return Promise.reject(error);
      }

      try {
        // Envoi de la requête de rafraîchissement à l'API Django (simplejwt)
        const response = await axios.post<{ access: string }>(`${API_BASE_URL}/token/refresh/`, {
          refresh: refreshToken,
        });

        const newAccessToken = response.data.access;
        localStorage.setItem('access_token', newAccessToken);

        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        
        processQueue(null, newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Si le refresh token est également expiré/invalide
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Charger les informations du profil
export const getUserProfile = async (): Promise<UserProfile> => {
  const response = await apiClient.get<UserProfile>('/auth/user/');
  return response.data;
};

// Mettre à jour les informations du profil
export const updateUserProfile = async (payload: UpdateProfilePayload): Promise<UserProfile> => {
  const response = await apiClient.patch<UserProfile>('/auth/user/', payload);
  return response.data;
};

export const changePassword = async (payload: ChangePasswordPayload): Promise<{ detail: string }> => {
  const response = await apiClient.post<{ detail: string }>('/auth/password/change/', payload);
  return response.data;
};

// --- Catégories ---
export const getCategories = async (): Promise<Category[]> => {
  const response = await apiClient.get<Category[]>('/categories/');
  return response.data;
};

// --- Articles ---
export interface GetArticlesParams {
  q?: string;
  category?: number | string;
}

export const getArticles = async (params?: GetArticlesParams): Promise<Article[]> => {
  const response = await apiClient.get<Article[]>('/articles/', { params });
  return response.data;
};

export const getArticleById = async (id: number | string): Promise<Article> => {
  const response = await apiClient.get<Article>(`/articles/${id}/`);
  return response.data;
};

export const toggleFavoriteArticle = async (id: number | string): Promise<{ status: string }> => {
  const response = await apiClient.post<{ status: string }>(`/articles/${id}/favorite/`);
  return response.data;
};

// --- Commentaires ---
export const getComments = async (
  articleId: number,
  page = 1
): Promise<PaginatedResponse<Comment>> => {
  const response = await apiClient.get<PaginatedResponse<Comment>>('/comments/', {
    params: { article: articleId, page },
  });
  return response.data;
};

export const createComment = async (payload: CreateCommentPayload): Promise<Comment> => {
  const response = await apiClient.post<Comment>('/comments/', payload);
  return response.data;
};

export const deleteComment = async (id: number | string): Promise<void> => {
  await apiClient.delete(`/comments/${id}/`);
};

export const toggleLikeComment = async (id: number | string): Promise<{ status: string; likes_count: number }> => {
  const response = await apiClient.post<{ status: string; likes_count: number }>(`/comments/${id}/like/`);
  return response.data;
};

// --- Favoris ---
export const getFavorites = async (): Promise<Favorite[]> => {
  const response = await apiClient.get<Favorite[]>('/favorites/');
  return response.data;
};

// --- Contact ---
export const sendContact = async (payload: ContactPayload): Promise<ContactResponse> => {
  const response = await apiClient.post<ContactResponse>('/contact/', payload);
  return response.data;
};

export const fetchArticles = async (
  page = 1,
  category?: number | '',
  q?: string
): Promise<PaginatedResponse<Article>> => {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  if (category) params.append('category', category.toString());
  if (q) params.append('q', q);

  const response = await apiClient.get<PaginatedResponse<Article>>('/articles/', { params });

  return response.data;
};

export default apiClient;