/** A worker as customers see them in search and on the profile. */
export type Worker = {
  id: string;
  name: string;
  /** Main skill, shown on cards. */
  skill: string;
  skills: string[];
  experience: string;
  rating: number;
  reviewCount: number;
  jobsDone: number;
  ratePerHour: number;
  distanceKm: number;
  verified: boolean;
  about: string;
  languages: string[];
};

export type Review = {
  id: string;
  workerId: string;
  author: string;
  rating: number;
  comment: string;
  tags: string[];
  createdAt: number;
};

export type BookingStatus =
  | 'requested'
  | 'accepted'
  | 'on_the_way'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type Booking = {
  id: string;
  workerId: string;
  workerName: string;
  skill: string;
  customerPhone: string;
  /** Day label as shown to the user, e.g. "Today" or "Mon, 21 Dec". */
  dayLabel: string;
  slot: string;
  hours: number;
  address: string;
  notes: string;
  estimate: number;
  status: BookingStatus;
  createdAt: number;
  reviewed: boolean;
};

export type NewBooking = Pick<
  Booking,
  | 'workerId'
  | 'customerPhone'
  | 'dayLabel'
  | 'slot'
  | 'hours'
  | 'address'
  | 'notes'
>;
