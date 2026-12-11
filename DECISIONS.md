# DECISIONS.md

## 1. PostgreSQL vs MongoDB

**Decision:** `events`, `tiers` and `orders` live in `postgresql`. `reservations` (the "temporary" 10 min holds) live in `mongodb`.

**Why:**

- I choose `postgresql` database to store `events`, `tiers` and `orders` due I think are well defined schemas and are also going to store permanent data that needs to be complete relational and that needs to persist through time.

- A reservation on the other hand is temporary, a lot of reservations could write into the database with a short period of life, created, then confirmed, cancelled or expired. Storing these out of postgres database keeps the permanent and persistent tables clean, and old holds can be cleaned up later without touching anything financial.

**Alternatives considered:**

- My first alternative is to store everything in postgres database, I don't see particularly the need to store something in mongodb but the technical assessment document required the usage of both
- I also think that `tiers` could be store in mongodb, these might be more flexible, dynamic and changing type of contract that events, they might be needed to be created on demand, with custom and different traits or properties.

**Trade-off:**

- Reservations and orders lives in different databases sources, so confirming cannot be a single transaction.

## 2. How I handle the flow from temporary reservation to permanent order across databases

**Decision:** confirming a reservation runs these steps in order, under the same transaction lock to avoid overselling and check availability:

1. Check the reservation is `HELD` and is not `expired`.
2. Lock the `tier` so no other request/transaction updates it in parallel.
3. Update the reservation status from `HELD` to `CONFIRMED` if nothing was modified another request already won, so I stop there.
4. Create the `order` in the `postgresql` database.
5. Update again from `CONFIRMED` to `HELD` the reservation in mongodb if insert order failed.

**Why:**

- Using the `tier` lock during the status updates closes the gap that might allow an the flip and the insert those tickets count as neither held nor sold, so a reservation running at that moment could see more availability than there is.

**Alternatives considered:**

- Create the `order` first, then update the status, if the `update` fails: a sold order + a reservation would be still `HELD` and is definitely a worse approach.
- Keep reservations in `postgresql` -> one single transaction, but loses the required usage of both databases.

## 3. Reservation expiration

**Decision:**

- `expiresAt` = (`createdAt` + **10 min**), nothing in the background.
- active hold = status: `HELD` + `expiresAt` > now

**Why:**

- No cronjob or worker to run and keep in sync or cleanup expired reservations.
- Confirm reservation and cancel reservation use the same filter in a conditional update -> expired hold can't be confirmed

**Alternatives considered:**

- I think a cronjob updating status to `EXPIRED` between runs would be a better approach

## 4. Computing availability

**Decision:**

1. Availability isn't something that needs to be stored but rather calculated and computed on the fly, hence, the calculated on read follows the provided rule from the technical assessment doc: `fixedCapacity − confirmed orders − active holds`

2. Grouped queries for all tiers: postgresql groupBy (orders) + mongo $group (holds), merged with Maps
`/events` and `/events/:id` share `withAvailability`

**Why:**

- I don't save the available tickets numbers anywhere, as I previously stated, I count them every time from the real orders and holds, so the number is always accurate.
- I don't run a query for each tier, I run one query in `postgresql` for all the `orders` and one in `mongo` for all the holds, so it's always 2 queries no matter how many events there are.

**Alternatives considered:**

- A query tier by tier but this will definitely will create the typical query N+1 problem

## 5. Preventing overselling

**Decision:**

- `withTierLock` is a method in the `tier.ts` repository file that creates a transaction such as: `SELECT … FROM tiers WHERE id = … FOR UPDATE`
- Inside the lock the availability is calculated, then insert hold or answer (`currentAvailability`, `requestedQuantity`)

**Why:**

- Overselling tickets has clearly a race condition where two buyers could share a scenario like: read "5 left", both reserve 5 -> lock makes them run one at a time.
- postgresql owns capacity + orders -> source of truth, lock lives there even though hold goes to mongo

**Alternatives considered:**

- A more strong and solid optimistic approach with version column + retry but this would've need more time that I didn't have.

**Trade-off:**

- Due the scale of this technical assessment I think the approach done was the correct, the optimistic path would be a more strong choice given a bigger capacity.
