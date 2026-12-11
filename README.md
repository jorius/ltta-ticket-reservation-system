# README.md

## (Lean Tech, Technical Assessment) Ticket Reservation System

### How to run

```bash
docker compose up
```

At startup, docker images are pulled and a stack called `ltta-ticket-reservation-system` is created, with 4 services running in parallel, PostgreSQL database schema is created, migrations are run and database should be seeded, if the stack is re-created the `seed.ts` checks if the data is already in place in order to not override it.

| Service    | URL                   | Auth                                |
|------------|-----------------------| ----------------------------------- |
| Frontend   | http://localhost:5173 | N/A                                 |
| Backend    | http://localhost:3000 | N/A                                 |
| PostgreSQL | localhost:5432        | Check `compose.yml` file for details |
| MongoDB    | localhost:27017       | N/A                                 |


### Architecture overview

Monolith repository with `api/` and `app/` domains in charge of backend services and frontend web app ui respectively.

Use of `npm workspaces` for commands like `lint` and `test` to be ran from the root, along with some personal `eslint` rules from my own preference, and `.nvmrc` file to use the same `node` and `npm` versions across both projects for better compatibility.

I usee `uuid` for `pk` and `fk` rather than auto incremental ids for scalability and security reasons.

> Due the deadline for this technical assessment I decided to simplify the folder structure in both projects, nothing fancy but pragmatic and practical overall.

#### Backend Services (`api/`)

- `contracts` folder stores interfaces, types, enums and those type of objects split into domain and http responsibilities.
- `controllers` folder storing HTTP controllers.
- `core` folder stores shared middlewares across different routes and a single `constants.ts` file.
- `database` folder is in charge of the **DAL** through the `repository` folder, mongodb schemas and custom prisma shared instance.
- `prisma` folder is in charge of the PostgreSQL schemas, migrations and seed.
- `routes` exports the `router.ts` which bundle all the routes through the `buildRoutes` method.
- `services` logic business layer.
- `test` test factory store with fixtures and global mocks.

| Method | Path                       | Description                                                            |
|--------|----------------------------|------------------------------------------------------------------------|
| GET    | `/events`                  | List all events with their respectively availability, no pagination.   |
| GET    | `/events/:id`              | Get a single event by id with its respectively availability.           |
| POST   | `/reservations`            | Create a new temporary reservation.                                    |
| POST   | `/reservations/:id/confirm` | Confirm an existing temporary reservation and creates and order for it. |
| DELETE | `/reservations/:id`        | Cancel a temporary reservation.                                        |

#### Frontend Web App UI (`app/`)

- `assets` scaffold folder from vite.
- `components` shared components with their tests.
- `core` folder that stores constants, HTTP axios singleton. instance, validation schemas and custom global theme.
- `hooks` custom hooks that handles data layer with redux.
- `pages` presentational pages with their respective custom components for each.
- `public` scaffold folder from vite.
- `store` redux store, slices, action creators.
- `test` test factory store with fixtures and global mocks.
- `utils` some needed util functions to format date and prices values.

### Setup notes

`docker compose up` Rely partially on environments variables from an `.env` file, however, each environment variable has a hard-coded fallback wrote in the `compose.yml`, I discourage this kind of hard-coded credentials anywhere, I did it this way due the requirement to just run `docker compose up` and everything should be up without pre-requisites or prior steps.

### Known limitations

- There's no pagination as requested, however, `metadata` middleware could be scaled with a more robust object that allows properties such as `totalItems`, `nextPage`, `previousPage` and so on.
- The reservation flow works end-to-end if the user doesn't refresh the reservation page as there's currently no `GET /reservations/:id` endpoint, I didn't build it to stick to the scope but that's an improvement it could be done.
