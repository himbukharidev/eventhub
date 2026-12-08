# Architecture

EventHub is split into a Spring Boot REST API and a React single-page application.

## Backend

- **Controllers** expose REST endpoints and delegate to services.
- **Services** hold business rules such as booking ownership, capacity checks and authentication.
- **Repositories** are Spring Data JPA interfaces backed by PostgreSQL.
- **Models** map to tables created by Flyway migrations.
- **Security** uses stateless JWT authentication through `JwtFilter` and `SecurityConfiguration`.
- **DTOs** keep the API contract separate from persistence entities.

## Database

Schema changes are versioned under `src/main/resources/db/migration` and applied by Flyway on startup. Hibernate runs with `ddl-auto=validate`, so entities and migrations must stay in sync.

## Frontend

The React app (Vite) talks to the API over HTTP. Routing is handled by React Router, and server state is cached with TanStack Query. Styles are split by feature under `frontend/src/styles`.

## Request flow

1. The client sends a request with a bearer token.
2. `JwtFilter` validates the token and populates the security context.
3. The controller maps the request to a DTO and calls a service.
4. The service applies business rules and uses repositories to read or write data.
5. The response is serialized back as JSON.
