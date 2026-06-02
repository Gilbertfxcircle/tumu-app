import axios from 'axios';

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function transformKeys(obj: unknown, transformer: (key: string) => string): unknown {
  if (Array.isArray(obj)) {
    return obj.map((item) => transformKeys(item, transformer));
  }
  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.keys(obj as Record<string, unknown>).reduce((acc, key) => {
      acc[transformer(key)] = transformKeys((obj as Record<string, unknown>)[key], transformer);
      return acc;
    }, {} as Record<string, unknown>);
  }
  return obj;
}

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('scholargrid-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Convert request body keys from camelCase to snake_case
    if (config.data && typeof config.data === 'object') {
      config.data = transformKeys(config.data, camelToSnake);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    // Convert response data keys from snake_case to camelCase
    if (response.data && typeof response.data === 'object') {
      response.data = transformKeys(response.data, snakeToCamel);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('scholargrid-refresh-token');
      if (refreshToken) {
        try {
          const response = await axios.post('/api/v1/auth/refresh', {
            refresh_token: refreshToken,
          });

          const { access_token, refresh_token: newRefreshToken } = response.data;
          localStorage.setItem('scholargrid-token', access_token);
          localStorage.setItem('scholargrid-refresh-token', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('scholargrid-token');
          localStorage.removeItem('scholargrid-refresh-token');
          window.location.href = '/login';
          return Promise.reject(error);
        }
      } else {
        localStorage.removeItem('scholargrid-token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
