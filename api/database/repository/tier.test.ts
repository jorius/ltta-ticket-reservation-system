// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// repositories
import { TierRepository } from './tier.ts';

// fixtures
import { tierFixture } from '../../test/fixtures.ts';

// mocks
import { mockPrisma } from '../../test/mocks.ts';

describe('TierRepository', () => {
  let db: ReturnType<typeof mockPrisma>;
  let repository: TierRepository;

  beforeEach(() => {
    db = mockPrisma();
    repository = new TierRepository(db);
  });

  it('getTierCapacity should return the tier capacity', async () => {
    vi.mocked(db.tier.findUnique).mockResolvedValue(tierFixture as never);

    expect(await repository.getTierCapacity(tierFixture.id)).toBe(tierFixture.fixedCapacity);
  });

  it('getTierCapacity should return 0 for a tier it does not know', async () => {
    vi.mocked(db.tier.findUnique).mockResolvedValue(null);

    expect(await repository.getTierCapacity(tierFixture.id)).toBe(0);
  });

  it('withTierLock should lock the tier row and run the callback inside a transaction', async () => {
    const fn = vi.fn().mockResolvedValue('done');

    expect(await repository.withTierLock(tierFixture.id, fn)).toBe('done');
    expect(db.$transaction).toHaveBeenCalled();
    expect(db.$queryRaw).toHaveBeenCalled();
    expect(fn).toHaveBeenCalledWith(db);
  });
});
