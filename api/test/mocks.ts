// packages
import { vi } from 'vitest';
import type { Request, Response } from 'express';

// types
import type { EventService } from '../services/event.ts';
import type { EventsRepository } from '../database/repository/events.ts';
import type { OrdersRepository } from '../database/repository/orders.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
import type { ReservationService } from '../services/reservations.ts';
import type { ReservationsRepository } from '../database/repository/reservations.ts';
import type { TierRepository } from '../database/repository/tier.ts';

// Each factory returns a fresh mock typed as the real class.
// Stub per test with vi.mocked: vi.mocked(repo.findById).mockResolvedValue(eventFixture);

// prisma: only the delegates the repositories call
export const mockPrisma = () => {
  const db = {
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
    event: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    order: {
      aggregate: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      groupBy: vi.fn(),
    },
    tier: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
  };
  // interactive transactions run the callback with the same mock as `tx`
  db.$transaction.mockImplementation((fn: (tx: typeof db) => unknown) => fn(db));
  return db as unknown as PrismaClient;
};

// repositories (service tests)
export const mockEventsRepository = () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
}) as unknown as EventsRepository;

export const mockOrdersRepository = () => ({
  createOrder: vi.fn(),
  findAll: vi.fn(),
  findById: vi.fn(),
  getOrdersConfirmedByTier: vi.fn(),
  getOrdersConfirmedByTiers: vi.fn(),
}) as unknown as OrdersRepository;

export const mockReservationsRepository = () => ({
  cancel: vi.fn(),
  confirm: vi.fn(),
  create: vi.fn(),
  getReservationById: vi.fn(),
  getReservationNotExpired: vi.fn(),
  totalReservationsHeldByTier: vi.fn(),
  totalReservationsHeldByTiers: vi.fn(),
}) as unknown as ReservationsRepository;

export const mockTierRepository = () => ({
  getTierById: vi.fn(),
  getTierCapacity: vi.fn(),
  withTierLock: vi.fn(),
}) as unknown as TierRepository;

// services (controller tests)
export const mockEventService = () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
}) as unknown as EventService;

export const mockReservationService = () => ({
  cancelReservation: vi.fn(),
  checkReservationAvailability: vi.fn(),
  confirmReservation: vi.fn(),
  createReservation: vi.fn(),
}) as unknown as ReservationService;

// express (controller and middleware tests)
export const mockRequest = <P extends object = object, B = unknown>(
  overrides: { params?: P; body?: B; headers?: Record<string, string> } = {},
) => {
  const headers = overrides.headers ?? {};
  return {
    body: overrides.body ?? {},
    get: vi.fn((name: string) => headers[name.toLowerCase()]),
    params: overrides.params ?? {},
  } as unknown as Request<P, unknown, B>;
};

// status() and json() return res so chained calls work: res.status(404).json(...)
export const mockResponse = () => {
  const res = {
    headersSent: false,
    json: vi.fn(),
    locals: {},
    setHeader: vi.fn(),
    status: vi.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response;
};

export const mockNext = () => vi.fn();
