import type { Review, Worker } from '../types';

/**
 * MOCK worker directory. In-memory seed data; replace with API calls once the
 * backend exists.
 */

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const DAY = 24 * 60 * 60 * 1000;

const workers: Worker[] = [
  {
    id: 'w1',
    name: 'Rajesh Kumar',
    skill: 'Electrician',
    skills: ['Electrician', 'AC Repair'],
    experience: '5+ yrs',
    rating: 4.8,
    reviewCount: 126,
    jobsDone: 340,
    ratePerHour: 350,
    distanceKm: 1.2,
    verified: true,
    about:
      'Licensed electrician handling wiring, fan and light fitting, inverter setup and fault repairs for homes and shops.',
    languages: ['Malayalam', 'English', 'Hindi'],
  },
  {
    id: 'w2',
    name: 'Suresh Babu',
    skill: 'Plumber',
    skills: ['Plumber'],
    experience: '3–5 yrs',
    rating: 4.6,
    reviewCount: 89,
    jobsDone: 210,
    ratePerHour: 300,
    distanceKm: 2.0,
    verified: true,
    about:
      'Leak fixing, tap and pipe replacement, bathroom fittings and motor pump connections.',
    languages: ['Malayalam', 'Tamil'],
  },
  {
    id: 'w3',
    name: 'Anil Thomas',
    skill: 'Painter',
    skills: ['Painter'],
    experience: '5+ yrs',
    rating: 4.9,
    reviewCount: 64,
    jobsDone: 150,
    ratePerHour: 400,
    distanceKm: 3.4,
    verified: true,
    about:
      'Interior and exterior painting, texture finishes and waterproof coating. Brings own tools.',
    languages: ['Malayalam', 'English'],
  },
  {
    id: 'w4',
    name: 'Biju Varghese',
    skill: 'Carpenter',
    skills: ['Carpenter'],
    experience: '5+ yrs',
    rating: 4.7,
    reviewCount: 102,
    jobsDone: 260,
    ratePerHour: 380,
    distanceKm: 2.7,
    verified: true,
    about:
      'Furniture repair, door and window fixing, modular kitchen work and custom shelves.',
    languages: ['Malayalam'],
  },
  {
    id: 'w5',
    name: 'Lakshmi Devi',
    skill: 'Cleaner',
    skills: ['Cleaner'],
    experience: '1–3 yrs',
    rating: 4.8,
    reviewCount: 58,
    jobsDone: 120,
    ratePerHour: 250,
    distanceKm: 0.9,
    verified: true,
    about:
      'Deep cleaning for homes, kitchens and bathrooms. Move-in and move-out cleaning.',
    languages: ['Malayalam', 'Tamil'],
  },
  {
    id: 'w6',
    name: 'Manoj P',
    skill: 'Mason',
    skills: ['Mason'],
    experience: '5+ yrs',
    rating: 4.5,
    reviewCount: 41,
    jobsDone: 95,
    ratePerHour: 420,
    distanceKm: 4.1,
    verified: false,
    about:
      'Brick and block work, plastering, tiling and small renovation jobs.',
    languages: ['Malayalam', 'Hindi'],
  },
  {
    id: 'w7',
    name: 'Faisal Rahman',
    skill: 'AC Repair',
    skills: ['AC Repair', 'Electrician'],
    experience: '3–5 yrs',
    rating: 4.7,
    reviewCount: 77,
    jobsDone: 180,
    ratePerHour: 450,
    distanceKm: 1.8,
    verified: true,
    about:
      'Split and window AC service, gas refilling, installation and uninstallation.',
    languages: ['Malayalam', 'English', 'Hindi'],
  },
  {
    id: 'w8',
    name: 'Joseph Mathew',
    skill: 'Gardener',
    skills: ['Gardener'],
    experience: '1–3 yrs',
    rating: 4.4,
    reviewCount: 23,
    jobsDone: 48,
    ratePerHour: 220,
    distanceKm: 3.0,
    verified: true,
    about: 'Garden setup, lawn mowing, hedge trimming and coconut tree care.',
    languages: ['Malayalam'],
  },
  {
    id: 'w9',
    name: 'Shibu K',
    skill: 'Plumber',
    skills: ['Plumber', 'Mason'],
    experience: '5+ yrs',
    rating: 4.9,
    reviewCount: 150,
    jobsDone: 410,
    ratePerHour: 340,
    distanceKm: 3.6,
    verified: true,
    about:
      'Complete plumbing for new houses, water tank cleaning and drainage work.',
    languages: ['Malayalam', 'English'],
  },
  {
    id: 'w10',
    name: 'Priya S',
    skill: 'Cleaner',
    skills: ['Cleaner'],
    experience: '3–5 yrs',
    rating: 4.6,
    reviewCount: 45,
    jobsDone: 100,
    ratePerHour: 260,
    distanceKm: 2.2,
    verified: true,
    about: 'Regular home cleaning, sofa and carpet cleaning, office cleaning.',
    languages: ['Malayalam', 'English'],
  },
  {
    id: 'w11',
    name: 'Vinod Pillai',
    skill: 'Electrician',
    skills: ['Electrician'],
    experience: '1–3 yrs',
    rating: 4.3,
    reviewCount: 19,
    jobsDone: 40,
    ratePerHour: 280,
    distanceKm: 4.8,
    verified: false,
    about: 'Switchboard repair, new points, CCTV and doorbell installation.',
    languages: ['Malayalam'],
  },
];

const SAMPLE_REVIEWS: Omit<Review, 'id' | 'workerId' | 'createdAt'>[] = [
  {
    author: 'Meera M',
    rating: 5,
    comment: 'Came on time and finished the work neatly. Very polite.',
    tags: ['On time', 'Professional'],
  },
  {
    author: 'Rahul K',
    rating: 4,
    comment: 'Good work, slightly costlier than expected but worth it.',
    tags: ['Quality work'],
  },
  {
    author: 'Anjali R',
    rating: 5,
    comment: 'Explained the problem clearly and fixed it quickly.',
    tags: ['Friendly', 'Quality work'],
  },
];

const reviews: Review[] = workers.flatMap((w, wi) =>
  SAMPLE_REVIEWS.map((r, ri) => ({
    ...r,
    id: `r-${w.id}-${ri}`,
    workerId: w.id,
    createdAt: Date.now() - (wi + ri * 6 + 2) * DAY,
  })),
);

export type WorkerSort = 'recommended' | 'rating' | 'distance' | 'price';

export type WorkerQuery = {
  skill?: string;
  search?: string;
  sort?: WorkerSort;
};

const SORTERS: Record<WorkerSort, (a: Worker, b: Worker) => number> = {
  // Simple blend of rating and distance.
  recommended: (a, b) =>
    b.rating * 2 - b.distanceKm * 0.3 - (a.rating * 2 - a.distanceKm * 0.3),
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  distance: (a, b) => a.distanceKm - b.distanceKm,
  price: (a, b) => a.ratePerHour - b.ratePerHour,
};

export const workerService = {
  async list({
    skill,
    search,
    sort = 'recommended',
  }: WorkerQuery = {}): Promise<Worker[]> {
    await wait(300);
    const q = search?.trim().toLowerCase();
    return workers
      .filter(w => !skill || w.skills.includes(skill))
      .filter(
        w =>
          !q ||
          w.name.toLowerCase().includes(q) ||
          w.skills.some(s => s.toLowerCase().includes(q)),
      )
      .sort(SORTERS[sort])
      .map(w => ({ ...w }));
  },

  async get(id: string): Promise<Worker | undefined> {
    await wait(150);
    const w = workers.find(x => x.id === id);
    return w && { ...w };
  },

  async reviews(workerId: string): Promise<Review[]> {
    await wait(150);
    return reviews
      .filter(r => r.workerId === workerId)
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async addReview(input: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
    await wait(500);
    const review: Review = {
      ...input,
      id: `r-${Date.now()}`,
      createdAt: Date.now(),
    };
    reviews.push(review);

    // Keep the worker's average up to date.
    const w = workers.find(x => x.id === input.workerId);
    if (w) {
      const total = w.rating * w.reviewCount + input.rating;
      w.reviewCount += 1;
      w.rating = Math.round((total / w.reviewCount) * 10) / 10;
    }
    return review;
  },
};
