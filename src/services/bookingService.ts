import type { Booking, BookingStatus, NewBooking } from '../types';
import { workerService } from './workerService';

/**
 * MOCK bookings. In-memory. Until there is a backend and a real worker app
 * accepting jobs, a booking moves through the tracking stages by itself,
 * based on time since it was created (see STAGES).
 */

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Flat visit charge added to every booking. */
export const VISIT_FEE = 49;

/** Demo timeline: status reached after N seconds. */
const STAGES: { status: BookingStatus; after: number }[] = [
  { status: 'requested', after: 0 },
  { status: 'accepted', after: 6 },
  { status: 'on_the_way', after: 12 },
  { status: 'arrived', after: 24 },
  { status: 'in_progress', after: 30 },
  { status: 'completed', after: 42 },
];

export const TRACK_STEPS: { status: BookingStatus; label: string }[] = [
  { status: 'requested', label: 'Booking requested' },
  { status: 'accepted', label: 'Worker accepted' },
  { status: 'on_the_way', label: 'On the way' },
  { status: 'arrived', label: 'Arrived' },
  { status: 'in_progress', label: 'Work in progress' },
  { status: 'completed', label: 'Completed' },
];

export const STATUS_LABEL: Record<BookingStatus, string> = {
  requested: 'Requested',
  accepted: 'Accepted',
  on_the_way: 'On the way',
  arrived: 'Arrived',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const isActive = (b: Booking) =>
  b.status !== 'completed' && b.status !== 'cancelled';

const bookings = new Map<string, Booking>();

/** Applies the demo timeline to a stored booking. */
const withLiveStatus = (b: Booking): Booking => {
  if (b.status === 'cancelled' || b.status === 'completed') {
    return { ...b };
  }
  const elapsed = (Date.now() - b.createdAt) / 1000;
  const reached = STAGES.filter(s => elapsed >= s.after).pop();
  const next = { ...b, status: reached?.status ?? b.status };
  bookings.set(b.id, next);
  return { ...next };
};

/** Minutes until the worker arrives, for the tracking card. */
export const etaMinutes = (b: Booking) => {
  if (b.status !== 'on_the_way' && b.status !== 'accepted') {
    return 0;
  }
  const arriveAt = b.createdAt + 24 * 1000;
  // Demo: 1 real second ≈ 1 minute.
  return Math.max(1, Math.ceil((arriveAt - Date.now()) / 1000));
};

export const bookingService = {
  async create(input: NewBooking): Promise<Booking> {
    await wait(700);
    const worker = await workerService.get(input.workerId);
    if (!worker) {
      throw new Error('Worker not available');
    }
    const booking: Booking = {
      ...input,
      id: `b${Date.now()}`,
      workerName: worker.name,
      skill: worker.skill,
      estimate: worker.ratePerHour * input.hours + VISIT_FEE,
      status: 'requested',
      createdAt: Date.now(),
      reviewed: false,
    };
    bookings.set(booking.id, booking);
    return { ...booking };
  },

  async list(customerPhone: string): Promise<Booking[]> {
    await wait(200);
    return [...bookings.values()]
      .filter(b => b.customerPhone === customerPhone)
      .map(withLiveStatus)
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  /** No delay: polled by the tracking screen. */
  async get(id: string): Promise<Booking | undefined> {
    const b = bookings.get(id);
    return b && withLiveStatus(b);
  },

  async cancel(id: string): Promise<Booking> {
    await wait(400);
    const b = bookings.get(id);
    if (!b) {
      throw new Error('Booking not found');
    }
    const next: Booking = { ...withLiveStatus(b), status: 'cancelled' };
    bookings.set(id, next);
    return { ...next };
  },

  async markReviewed(id: string): Promise<void> {
    const b = bookings.get(id);
    if (b) {
      bookings.set(id, { ...b, reviewed: true });
    }
  },
};
