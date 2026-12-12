import axios from 'axios';
import type {
  AuthResponse,
  Booking,
  Event,
  EventFilters,
  EventPayload,
  User,
} from './types';

const baseURL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api';

export const TOKEN_KEY = 'encore.token';

export const tokenStore = {
  get(): string | null {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    window.localStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    window.localStorage.removeItem(TOKEN_KEY);
  },
};

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? '';
      const isAuthAttempt =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

      if (!isAuthAttempt && tokenStore.get()) {
        tokenStore.clear();
        onUnauthorized?.();
      }
    }

    return Promise.reject(error);
  },
);

function toQuery(filters: EventFilters): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params[key] = String(value).trim();
    }
  }
  return params;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', input);
  return data;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', input);
  return data;
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get<{ user: User }>('/auth/me');
  return data.user;
}

export async function fetchEvents(filters: EventFilters = {}): Promise<Event[]> {
  const { data } = await api.get<{ events: Event[] }>('/events', { params: toQuery(filters) });
  return data.events;
}

export async function fetchAdminEvents(): Promise<Event[]> {
  const { data } = await api.get<{ events: Event[] }>('/events', {
    params: { includePast: 'true' },
  });
  return data.events;
}

export async function createEvent(payload: EventPayload): Promise<Event> {
  const { data } = await api.post<{ event: Event }>('/events', payload);
  return data.event;
}

export async function updateEvent(
  id: string,
  payload: Partial<EventPayload>,
): Promise<Event> {
  const body = { ...payload };
  delete body.seatsAvailable;
  const { data } = await api.put<{ event: Event }>(`/events/${id}`, body);
  return data.event;
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}

export async function addEventSeats(id: string, seats: number): Promise<Event> {
  const { data } = await api.post<{ event: Event }>(`/events/${id}/add-seats`, { seats });
  return data.event;
}

export async function bookEvent(id: string, tickets: number): Promise<Booking> {
  const { data } = await api.post<{ booking: Booking }>(`/events/${id}/book`, { tickets });
  return data.booking;
}

export async function fetchMyBookings(): Promise<Booking[]> {
  const { data } = await api.get<{ bookings: Booking[] }>('/bookings/me');
  return data.bookings;
}

export async function cancelBooking(id: string): Promise<Booking> {
  const { data } = await api.post<{ booking: Booking }>(`/bookings/${id}/cancel`);
  return data.booking;
}

interface ErrorBody {
  message?: string;
  code?: string;
  details?: Array<{ field: string; message: string }>;
}

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ErrorBody | undefined;
    if (body?.details?.length) {
      return body.details[0]?.message ?? body.message ?? 'Please check the form and try again.';
    }
    if (body?.message) return body.message;
    if (error.code === 'ERR_NETWORK') {
      return 'Cannot reach the API. Check that the server is running.';
    }
  }

  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

export function apiErrorCode(error: unknown): string | undefined {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as ErrorBody | undefined)?.code;
  }
  return undefined;
}
