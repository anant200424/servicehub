import { encryptAES, decryptAES } from '../utils/crypto.js';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
  error?: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export const RAW_API_HOST = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const API_BASE_URL = RAW_API_HOST ? `${RAW_API_HOST}/api/v1` : '/api/v1';

let inMemoryAccessToken: string | null = null;
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

export function setAccessToken(token: string | null) {
  inMemoryAccessToken = token;
  if (token) {
    sessionStorage.setItem('sh_token', token);
  } else {
    sessionStorage.removeItem('sh_token');
  }
}

export function getAccessToken(): string | null {
  if (!inMemoryAccessToken) {
    inMemoryAccessToken = sessionStorage.getItem('sh_token');
  }
  return inMemoryAccessToken;
}

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  let url: string;
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    url = endpoint;
  } else if (endpoint.startsWith('/api')) {
    url = RAW_API_HOST ? `${RAW_API_HOST}${endpoint}` : endpoint;
  } else {
    url = `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  }
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Enterprise AES-256-GCM Network Payload Protection
  // Encrypt sensitive authentication and credential payloads so DevTools network inspect shows only ciphertexts
  const isAuthSensitive =
    endpoint.includes('/auth/login') ||
    endpoint.includes('/auth/register') ||
    endpoint.includes('/auth/reset-password') ||
    endpoint.includes('/auth/forgot-password');

  let reqBody = options.body;
  if (isAuthSensitive && typeof reqBody === 'string') {
    try {
      const cipher = await encryptAES(reqBody);
      reqBody = JSON.stringify({ payload: cipher, encrypted: true });
    } catch (e) {
      console.warn('AES encryption notice:', e);
    }
  }

  const token = getAccessToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    body: reqBody,
    headers,
    credentials: 'include', // Include HttpOnly cookies for refresh token
  };

  try {
    const response = await fetch(url, config);
    const result: ApiResponse<T> = await response.json().catch(() => ({
      success: false,
      error: { code: 'PARSE_ERROR', message: 'Failed to parse JSON response' },
    }));

    // Auto-refresh interceptor on 401 TOKEN_EXPIRED
    if (response.status === 401 && result.error?.code === 'TOKEN_EXPIRED') {
      if (isRefreshing) {
        return new Promise<ApiResponse<T>>((resolve, reject) => {
          failedQueue.push({
            resolve: (newToken) => {
              headers.set('Authorization', `Bearer ${newToken}`);
              resolve(apiRequest<T>(endpoint, { ...options, headers }));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const refreshData = await refreshRes.json();

        if (refreshData.success) {
          if (refreshData.data?.accessToken) {
            setAccessToken(refreshData.data.accessToken);
            headers.set('Authorization', `Bearer ${refreshData.data.accessToken}`);
          }
          processQueue(null, refreshData.data?.accessToken || null);
          isRefreshing = false;
          return apiRequest<T>(endpoint, { ...options, headers });
        } else {
          setAccessToken(null);
          processQueue(new Error('Refresh failed'), null);
          isRefreshing = false;
          window.dispatchEvent(new CustomEvent('auth:expired'));
        }
      } catch (err) {
        setAccessToken(null);
        processQueue(err, null);
        isRefreshing = false;
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
    }

    return result;
  } catch (error: any) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error.message || 'Network communication error. Please check your connection.',
      },
    };
  }
}
