// packages
import type { Tier } from '../../contracts/domain/tier.ts';
import type { Prisma, PrismaClient } from '../../src/generated/prisma/client.ts';

export class TierRepository {
  private readonly db: PrismaClient;
  constructor(db: PrismaClient) {
    this.db = db;
  }

  async getTierById (tierId: string): Promise<Tier | null> {
    const tier = await this.db.tier.findUnique({ where: { id: tierId } });
    return tier ? { ...tier, price: tier.price.toNumber() } : null;
  }

  async getTierCapacity (tierId: string, db: Prisma.TransactionClient = this.db): Promise<number /*| { tierNotFound: boolean }*/> {
    const tier = await db.tier.findUnique({ where: { id: tierId } });

    if (!tier) {
      return 0;
      // return { tierNotFound: true };
    }

    return tier?.fixedCapacity;
  }

  withTierLock<T>(tierId: string, fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM tiers WHERE id = ${tierId}::uuid FOR UPDATE`;
      return fn(tx);
    });
  }
}
