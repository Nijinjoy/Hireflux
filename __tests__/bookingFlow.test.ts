import {
  bookingService,
  isActive,
  VISIT_FEE,
  workerService,
} from '../src/services';

jest.setTimeout(15000);

describe('workerService', () => {
  it('filters by skill and search text', async () => {
    const plumbers = await workerService.list({ skill: 'Plumber' });
    expect(plumbers.length).toBeGreaterThan(0);
    expect(plumbers.every(w => w.skills.includes('Plumber'))).toBe(true);

    const byName = await workerService.list({ search: 'rajesh' });
    expect(byName.map(w => w.name)).toEqual(['Rajesh Kumar']);
  });

  it('sorts by price and distance', async () => {
    const byPrice = await workerService.list({ sort: 'price' });
    const prices = byPrice.map(w => w.ratePerHour);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    const byDistance = await workerService.list({ sort: 'distance' });
    const km = byDistance.map(w => w.distanceKm);
    expect(km).toEqual([...km].sort((a, b) => a - b));
  });

  it('adding a review updates the worker rating and count', async () => {
    const before = (await workerService.get('w8'))!;
    await workerService.addReview({
      workerId: 'w8',
      author: 'Test',
      rating: 1,
      tags: [],
      comment: '',
    });
    const after = (await workerService.get('w8'))!;
    expect(after.reviewCount).toBe(before.reviewCount + 1);
    expect(after.rating).toBeLessThan(before.rating);
    const reviews = await workerService.reviews('w8');
    expect(reviews[0].author).toBe('Test');
  });
});

describe('bookingService', () => {
  const input = {
    workerId: 'w1',
    customerPhone: '9123456789',
    dayLabel: 'Today',
    slot: '5:00 PM',
    hours: 2,
    address: '12 MG Road, Kochi',
    notes: '',
  };

  it('creates a booking with the right estimate', async () => {
    const worker = (await workerService.get('w1'))!;
    const b = await bookingService.create(input);
    expect(b.status).toBe('requested');
    expect(b.workerName).toBe(worker.name);
    expect(b.estimate).toBe(worker.ratePerHour * 2 + VISIT_FEE);

    const list = await bookingService.list('9123456789');
    expect(list.map(x => x.id)).toContain(b.id);
  });

  it('moves through tracking stages over time, then completes', async () => {
    const b = await bookingService.create(input);
    const now = jest.spyOn(Date, 'now');
    try {
      now.mockReturnValue(b.createdAt + 13_000);
      expect((await bookingService.get(b.id))!.status).toBe('on_the_way');

      now.mockReturnValue(b.createdAt + 60_000);
      const done = (await bookingService.get(b.id))!;
      expect(done.status).toBe('completed');
      expect(isActive(done)).toBe(false);
    } finally {
      now.mockRestore();
    }
  });

  it('cancelled bookings stay cancelled', async () => {
    const b = await bookingService.create(input);
    await bookingService.cancel(b.id);
    const now = jest.spyOn(Date, 'now');
    try {
      now.mockReturnValue(b.createdAt + 60_000);
      expect((await bookingService.get(b.id))!.status).toBe('cancelled');
    } finally {
      now.mockRestore();
    }
  });

  it('marks a booking reviewed', async () => {
    const b = await bookingService.create(input);
    await bookingService.markReviewed(b.id);
    expect((await bookingService.get(b.id))!.reviewed).toBe(true);
  });
});
