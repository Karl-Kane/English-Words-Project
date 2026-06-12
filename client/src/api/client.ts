import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

/**
 * Access-токен живёт ТОЛЬКО в памяти (не в localStorage) — так его
 * не украсть через XSS. После перезагрузки страницы восстанавливается
 * через POST /auth/refresh (refresh-токен в httpOnly cookie).
 */
let accessToken: string | null = null;

export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};

export const getAccessToken = (): string | null => accessToken;

export const api = axios.create({
  baseURL,
  withCredentials: true, // отправлять cookies (refresh token)
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

/**
 * Дедупликация: если несколько запросов одновременно получили 401,
 * refresh выполняется один раз, остальные ждут его результат.
 */
let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= axios
    .post<{ accessToken: string }>(`${baseURL}/auth/refresh`, null, {
      withCredentials: true,
    })
    .then(({ data }) => {
      setAccessToken(data.accessToken);
      return data.accessToken;
    })
    .catch(() => {
      setAccessToken(null);
      return null;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const isAuthEndpoint = config?.url?.includes('/auth/') ?? false;

    if (status === 401 && config && !config._retried && !isAuthEndpoint) {
      config._retried = true;
      const token = await refreshAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        return api(config);
      }
    }

    return Promise.reject(error);
  },
);
