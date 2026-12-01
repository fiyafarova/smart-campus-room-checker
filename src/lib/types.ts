export interface Booking {
  id: string;
  title: string;
  start: number; // minutes from midnight
  end: number;   // minutes from midnight
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
  bookings: Booking[];
}

export type Decision = 'available' | 'unavailable';

export interface ValidationResult {
  decision: Decision;
  reasons: string[];
}

export interface Interval {
  start: number;
  end: number;
}
