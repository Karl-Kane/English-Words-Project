import axios from 'axios';

import type { ApiErrorBody } from '@/types';

const FALLBACK = 'Что-то пошло не так. Попробуйте ещё раз.';

/** Известные коды ошибок бэкенда → русские сообщения для UI */
const KNOWN_CODES: Record<string, string> = {
  EmailTaken: 'Этот email уже зарегистрирован',
  InvalidCredentials: 'Неверный email или пароль',
  EmailNotVerified: 'Email в Google-аккаунте не подтверждён',
  ValidationError: 'Проверьте правильность заполнения полей',
};

export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(err)) {
    if (err.code === 'ERR_NETWORK') {
      return 'Сервер недоступен. Проверьте соединение.';
    }
    if ((err.response?.status ?? 0) >= 500) {
      return 'Ошибка на сервере. Проверьте, что база данных запущена, и попробуйте ещё раз.';
    }
    const body = err.response?.data;
    if (body?.error && KNOWN_CODES[body.error]) {
      return KNOWN_CODES[body.error];
    }
    if (body?.issues) {
      const first = Object.values(body.issues).flat()[0];
      if (first) return first;
    }
    if (body?.message) return body.message;
  }
  return FALLBACK;
}
