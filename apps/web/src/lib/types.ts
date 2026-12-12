export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  imageUrl: string | null;
  soldOut: boolean;
  hasStarted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    seatsAvailable: number;
    imageUrl: string | null;
  };
}

export interface EventFilters {
  q?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  imageUrl?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}
