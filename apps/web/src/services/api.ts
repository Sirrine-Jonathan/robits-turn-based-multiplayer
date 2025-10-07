import axios from 'axios';
import { 
  ApiResponse, 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  AuthUser,
  GameState,
  Command
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  console.log('🔑 API Request:', {
    url: config.url,
    method: config.method,
    hasToken: !!token,
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'none'
  });
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', {
      url: response.config.url,
      status: response.status,
      success: response.data?.success
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.error || error.message
    });
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  register: async (userData: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<AuthUser>> => {
    const response = await api.get('/api/auth/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<AuthUser>): Promise<ApiResponse<AuthUser>> => {
    const response = await api.put('/api/auth/profile', data);
    return response.data;
  },

  forgotPassword: async (email: string): Promise<ApiResponse> => {
    const response = await api.post('/api/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token: string, password: string): Promise<ApiResponse> => {
    const response = await api.post('/api/auth/reset-password', { token, password });
    return response.data;
  },
};

// Games API
export const gamesApi = {
  create: async (gameData: any): Promise<ApiResponse<GameState>> => {
    const response = await api.post('/api/games', gameData);
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<GameState>> => {
    const response = await api.get(`/api/games/${id}`);
    return response.data;
  },

  join: async (id: string): Promise<ApiResponse> => {
    console.log('🔗 CLIENT API: Calling join game endpoint:', id);
    const response = await api.post(`/api/games/${id}/join`);
    console.log('🔗 CLIENT API: Join game response:', response.data);
    return response.data;
  },

  submitMoves: async (id: string, moves: Command[]): Promise<ApiResponse> => {
    const response = await api.post(`/api/games/${id}/moves`, { moves });
    return response.data;
  },

  lockMoves: async (id: string): Promise<ApiResponse> => {
    const response = await api.post(`/api/games/${id}/lock`);
    return response.data;
  },

  getPublicGames: async (page = 1, limit = 20): Promise<ApiResponse> => {
    const response = await api.get(`/api/games/public/browse?page=${page}&limit=${limit}`);
    return response.data;
  },

  getMyCreatedGames: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/games/my/created');
    return response.data;
  },

  getMyActiveGames: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/games/my/active');
    return response.data;
  },



  deleteGame: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/api/games/${id}`);
    return response.data;
  },

  sendInvite: async (gameId: string, data: { email?: string; username?: string }): Promise<ApiResponse> => {
    const response = await api.post(`/api/games/${gameId}/invite`, data);
    return response.data;
  },

  getInvitations: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/games/invitations');
    return response.data;
  },

  respondToInvite: async (inviteId: string, action: 'accept' | 'reject'): Promise<ApiResponse> => {
    const response = await api.post(`/api/games/invitations/${inviteId}/${action}`);
    return response.data;
  },

  getUserGames: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/games/my/all');
    return response.data;
  },

  leaveGame: async (id: string): Promise<ApiResponse> => {
    const response = await api.post(`/api/games/${id}/leave`);
    return response.data;
  },
};

// Users API
export const usersApi = {
  search: async (query: string, limit = 10): Promise<ApiResponse> => {
    const response = await api.get(`/api/users/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data;
  },

  getProfile: async (id: string): Promise<ApiResponse> => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  getProfileByUsername: async (username: string): Promise<ApiResponse> => {
    const response = await api.get(`/api/users/profile/${username}`);
    return response.data;
  },

  getStats: async (id: string): Promise<ApiResponse> => {
    const response = await api.get(`/api/users/${id}/stats`);
    return response.data;
  },
};

// Friends API
export const friendsApi = {
  getFriends: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/friends');
    return response.data;
  },

  getFriendRequests: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/friends/requests');
    return response.data;
  },

  sendFriendRequest: async (userId: string): Promise<ApiResponse> => {
    const response = await api.post('/api/friends/request', { userId });
    return response.data;
  },

  acceptFriendRequest: async (friendshipId: string): Promise<ApiResponse> => {
    const response = await api.post('/api/friends/accept', { friendshipId });
    return response.data;
  },

  declineFriendRequest: async (friendshipId: string): Promise<ApiResponse> => {
    const response = await api.post('/api/friends/decline', { friendshipId });
    return response.data;
  },

  removeFriend: async (friendshipId: string): Promise<ApiResponse> => {
    const response = await api.delete(`/api/friends/${friendshipId}`);
    return response.data;
  },
};

// Notifications API
export const notificationsApi = {
  getNotifications: async (): Promise<ApiResponse> => {
    const response = await api.get('/api/notifications');
    return response.data;
  },

  markAsRead: async (id: string): Promise<ApiResponse> => {
    const response = await api.put(`/api/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async (): Promise<ApiResponse> => {
    const response = await api.put('/api/notifications/read-all');
    return response.data;
  },

  updatePushSubscription: async (subscription: PushSubscription | null): Promise<ApiResponse> => {
    const response = await api.post('/api/notifications/push-subscription', { subscription });
    return response.data;
  },
};
