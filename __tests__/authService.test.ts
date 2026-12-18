import { AuthError, authService, DEMO_OTP } from '../src/services';

jest.setTimeout(15000);

describe('authService: one phone number, two profiles', () => {
  it('rejects a wrong OTP', async () => {
    await expect(
      authService.verifyOtp('9123456789', '000000'),
    ).rejects.toBeInstanceOf(AuthError);
  });

  it('returns null for a new number', async () => {
    expect(await authService.verifyOtp('9000000001', DEMO_OTP)).toBeNull();
  });

  it('adds a worker profile to an existing customer account (same id)', async () => {
    const before = await authService.verifyOtp('9123456789', DEMO_OTP);
    expect(before?.customer).toBeDefined();
    expect(before?.worker).toBeUndefined();

    const after = await authService.register({
      mode: 'worker',
      name: 'Ignored For Existing Account',
      phone: '9123456789',
      email: '',
      skills: ['Plumber'],
      experience: '1–3 yrs',
    });

    expect(after.id).toBe(before?.id);
    expect(after.name).toBe('Meera Menon');
    expect(after.customer).toBeDefined();
    expect(after.worker?.skills).toEqual(['Plumber']);
    expect(after.lastMode).toBe('worker');
  });

  it('creates a new account, then adds the other profile without re-registering', async () => {
    const created = await authService.register({
      mode: 'customer',
      name: 'Rahul K',
      phone: '9000000002',
      email: 'rahul@example.com',
      skills: [],
    });
    expect(created.customer).toBeDefined();
    expect(created.worker).toBeUndefined();

    const both = await authService.addWorkerProfile('9000000002', {
      skills: ['Electrician', 'AC Repair'],
      experience: '5+ yrs',
    });
    expect(both.id).toBe(created.id);
    expect(both.customer).toBeDefined();
    expect(both.worker?.verified).toBe(false);

    const loggedIn = await authService.verifyOtp('9000000002', DEMO_OTP);
    expect(loggedIn?.worker).toBeDefined();
    expect(loggedIn?.customer).toBeDefined();
  });
});
