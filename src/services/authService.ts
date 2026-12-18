import type { Mode, RegisterInput, User, WorkerProfile } from '../types';

/**
 * MOCK auth service. Keeps users in memory, keyed by phone number, so one
 * number = one account that can hold both a customer and a worker profile.
 * Replace each function body with a real API call once the backend exists;
 * the signatures are what the screens rely on.
 */

/** Demo OTP accepted for every number. */
export const DEMO_OTP = '123456';

export class AuthError extends Error {}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const now = () => Date.now();

const users = new Map<string, User>([
  [
    '9876543210',
    {
      id: 'u1',
      phone: '9876543210',
      name: 'Arjun Nair',
      customer: { createdAt: now() },
      worker: {
        skills: ['Electrician'],
        experience: '3–5 yrs',
        verified: true,
        createdAt: now(),
      },
      lastMode: 'customer',
    },
  ],
  [
    '9123456789',
    {
      id: 'u2',
      phone: '9123456789',
      name: 'Meera Menon',
      customer: { createdAt: now() },
      lastMode: 'customer',
    },
  ],
]);

const save = (user: User) => {
  users.set(user.phone, user);
  return { ...user };
};

export const authService = {
  async sendOtp(phone: string): Promise<void> {
    await wait(600);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      throw new AuthError('Enter a valid 10-digit mobile number');
    }
  },

  /** Returns the account for this number, or null if it is a new number. */
  async verifyOtp(phone: string, code: string): Promise<User | null> {
    await wait(700);
    if (code !== DEMO_OTP) {
      throw new AuthError('Incorrect code. Please try again.');
    }
    const user = users.get(phone);
    return user ? { ...user } : null;
  },

  /**
   * Creates the account, or adds the chosen profile to an existing account
   * with the same phone number.
   */
  async register(input: RegisterInput): Promise<User> {
    await wait(500);
    const existing = users.get(input.phone);
    const user: User = existing
      ? { ...existing }
      : {
          id: `u${users.size + 1}`,
          phone: input.phone,
          name: input.name,
          email: input.email || undefined,
          lastMode: input.mode,
        };

    if (!user.email && input.email) {
      user.email = input.email;
    }
    if (input.mode === 'customer' && !user.customer) {
      user.customer = { createdAt: now() };
    }
    if (input.mode === 'worker' && !user.worker) {
      user.worker = {
        skills: input.skills,
        experience: input.experience ?? '',
        verified: false,
        createdAt: now(),
      };
    }
    user.lastMode = input.mode;
    return save(user);
  },

  async addWorkerProfile(
    phone: string,
    profile: Pick<WorkerProfile, 'skills' | 'experience'>,
  ): Promise<User> {
    await wait(500);
    const user = users.get(phone);
    if (!user) {
      throw new AuthError('Account not found');
    }
    return save({
      ...user,
      worker: { ...profile, verified: false, createdAt: now() },
      lastMode: 'worker',
    });
  },

  async addCustomerProfile(phone: string): Promise<User> {
    await wait(300);
    const user = users.get(phone);
    if (!user) {
      throw new AuthError('Account not found');
    }
    return save({
      ...user,
      customer: { createdAt: now() },
      lastMode: 'customer',
    });
  },

  async setLastMode(phone: string, mode: Mode): Promise<void> {
    const user = users.get(phone);
    if (user) {
      users.set(phone, { ...user, lastMode: mode });
    }
  },
};
