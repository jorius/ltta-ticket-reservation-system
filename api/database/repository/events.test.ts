// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// repositories
import { EventsRepository } from './events.ts';

// fixtures
import { eventFixture, tierFixture } from '../../test/fixtures.ts';

// mocks
import { mockPrisma } from '../../test/mocks.ts';

const row = {
  ...eventFixture,
  tiers: [{ ...tierFixture, price: { toNumber: () => tierFixture.price } }],
};

describe('EventsRepository', () => {
  let db: ReturnType<typeof mockPrisma>;
  let repository: EventsRepository;

  beforeEach(() => {
    db = mockPrisma();
    repository = new EventsRepository(db);
  });

  it('findAll should turn rows into events with plain number prices', async () => {
    vi.mocked(db.event.findMany).mockResolvedValue([row] as never);

    expect(await repository.findAll()).toEqual([eventFixture]);
  });

  it('findById should return the event with plain number prices', async () => {
    vi.mocked(db.event.findUnique).mockResolvedValue(row as never);

    expect(await repository.findById(eventFixture.id)).toEqual(eventFixture);
  });

  it('findById should return null when nothing matches', async () => {
    vi.mocked(db.event.findUnique).mockResolvedValue(null);

    expect(await repository.findById(eventFixture.id)).toBeNull();
  });
});
