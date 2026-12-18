export type Mode = 'customer' | 'worker';

export type CustomerProfile = {
  createdAt: number;
};

export type WorkerProfile = {
  skills: string[];
  experience: string;
  verified: boolean;
  createdAt: number;
};

/**
 * One account per phone number. Customer and worker are optional profiles on
 * the same account, so one person can use both modes.
 */
export type User = {
  id: string;
  phone: string;
  name: string;
  email?: string;
  customer?: CustomerProfile;
  worker?: WorkerProfile;
  lastMode: Mode;
};

export type RegisterInput = {
  mode: Mode;
  name: string;
  phone: string;
  email: string;
  /** Worker mode only. */
  skills: string[];
  /** Worker mode only. */
  experience?: string;
};
