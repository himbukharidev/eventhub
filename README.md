# EventHub

EventHub is a full-stack event management application. Organizers publish events, attendees discover and book seats, and administrators oversee users, events and bookings.

The backend is a stateless REST API built with Spring Boot and PostgreSQL. The frontend is a single-page React application. Access control combines role-based permissions with per-resource ownership checks, and every API response is DTO-based so entities and password hashes never leave the server.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Roles and Permissions](#roles-and-permissions)
- [Domain Model](#domain-model)
- [Authentication and JWT](#authentication-and-jwt)
- [Authorization and Ownership](#authorization-and-ownership)
- [Booking Lifecycle and Transactions](#booking-lifecycle-and-transactions)
- [Validation and Error Handling](#validation-and-error-handling)
- [Database and Migrations](#database-and-migrations)
- [Getting Started](#getting-started)
- [Admin Account](#admin-account)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment Notes](#deployment-notes)
- [Project Structure](#project-structure)
- [Known Limitations and Future Work](#known-limitations-and-future-work)

---

## Features

- User registration and login with BCrypt password hashing
- Stateless JWT authentication
- Role-based access control (`USER`, `ORGANIZER`, `ADMIN`) with ownership checks
- Event creation, update and deletion by organizers; admin override
- Event listing with pagination, sorting, category filter and name search
- Event detail with organizer information
- Seat booking with live remaining-seat tracking and capacity enforcement
- Booking cancellation that releases seats back to the event
- User profile management (view, update, delete own account)
- Admin user listing and user management
- Global exception handling with a consistent JSON error format
- Bean Validation on request DTOs
- Flyway-managed database schema with unique indexes and foreign keys
- OpenAPI / Swagger documentation and Actuator endpoints
- React SPA with protected routes, token expiry handling and React Query caching

---

## Tech Stack

### Backend

| Technology | Purpose |
| --- | --- |
| Java 17 | Language |
| Spring Boot 4.2 | Application framework |
| Spring Web MVC | REST controllers |
| Spring Security | Authentication and route protection |
| JJWT 0.13 | JWT creation and validation |
| Spring Data JPA / Hibernate | Persistence |
| PostgreSQL | Database |
| Flyway | Versioned schema migrations |
| Bean Validation | Request validation |
| Lombok | Boilerplate reduction |
| Springdoc OpenAPI | Swagger UI |
| Spring Boot Actuator | Health and metrics endpoints |
| Maven Wrapper | Reproducible builds |

### Frontend

| Technology | Purpose |
| --- | --- |
| React 19 | UI framework |
| Vite 8 | Dev server and build tool |
| React Router 7 | Client-side routing |
| TanStack Query 5 | Server-state fetching and caching |
| Tailwind CSS 4 | Styling |
| Lucide React | Icons |

---

## Architecture

```text
┌──────────────────────┐        /api (HTTP/JSON)        ┌───────────────────────────┐
│  React SPA (Vite)    │ ─────────────────────────────► │  Spring Boot REST API     │
│  React Query cache   │ ◄───────────────────────────── │  JWT filter + Security   │
└──────────────────────┘         Bearer token           │  Controllers → Services   │
                                                         │  Repositories → JPA       │
                                                         └─────────────┬─────────────┘
                                                                       │
                                                                 ┌─────▼─────┐
                                                                 │ PostgreSQL │
                                                                 │  (Flyway)  │
                                                                 └───────────┘
```

- The backend is stateless: no HTTP session is created and no server-side token store exists.
- Controllers handle HTTP concerns only, services hold business rules and access checks, repositories handle persistence.
- Entities are never returned directly by the API; responses use DTOs.

---

## Roles and Permissions

| Action | USER | ORGANIZER | ADMIN |
| --- | :---: | :---: | :---: |
| Browse and view events | Yes | Yes | Yes |
| Book seats | Yes | Yes | Yes |
| View / cancel own bookings | Yes | Yes | Yes |
| View / update / delete own account | Yes | Yes | Yes |
| Create events | No | Yes | No |
| Update / delete events | No | Own events only | Any event |
| View all users (`GET /api/auth/getall`) | No | No | Yes |
| View / update / delete other users | No | No | Yes |
| Change a user's role | No | No | Yes |
| Cancel other users' bookings | No | No | Yes |

Registration creates only `USER` or `ORGANIZER` accounts. Self-registration as `ADMIN` is rejected.

Permissions are enforced at two layers:

1. **Route layer** (`SecurityConfiguration`) checks the role required for an endpoint pattern.
2. **Service layer** verifies ownership by comparing the authenticated user's ID with the resource owner. Ownership checks cannot be expressed as static path rules, so they live in services.

---

## Domain Model

### User (`all_users`)

| Field | Notes |
| --- | --- |
| `userId` | Primary key |
| `userName` | 5–25 characters, unique (case-insensitive) |
| `userEmail` | Valid email, unique (case-insensitive) |
| `userPassword` | BCrypt hash, write-only in JSON |
| `role` | `USER`, `ORGANIZER`, `ADMIN` |
| `createdAt`, `updatedAt` | Automatic timestamps |

### Event (`event_model`)

| Field | Notes |
| --- | --- |
| `eventId` | Primary key |
| `eventName` | 1–40 characters |
| `eventDescription` | 10–40 characters |
| `eventVenue` | Non-blank |
| `eventCategory` | `CONCERT`, `CONFERENCE`, `WORKSHOP`, `SPORTS`, `EXHIBITION` |
| `eventStartTime` | Must be in the future |
| `eventCapacity` | 2–50000 |
| `eventPrice` | 200–20000 |
| `eventRemainingSeats` | Starts equal to capacity, updated by bookings |
| `eventOrganizerId` | Many-to-one `User` |
| `eventCreatedAt` | Automatic timestamp |

### Booking (`booking_model`)

| Field | Notes |
| --- | --- |
| `bookingId` | Primary key |
| `bookingQuantity` | 1–10 seats per booking |
| `attendee` | Many-to-one `User` |
| `event` | Many-to-one `Event` |
| `status` | `CONFIRMED` or `CANCELLED` |
| `createdAt` | Automatic timestamp |

A user can have many bookings; an event can have many bookings. Deleting a user who still owns events or has bookings is blocked, as is deleting an event that already has bookings, preserving foreign-key integrity.

---

## Authentication and JWT

### Registration

`POST /api/auth/register` validates the payload, checks for duplicate username/email (case-insensitive), hashes the password with BCrypt and stores the user. Only `USER` and `ORGANIZER` roles are accepted.

### Login

`POST /api/auth/login` authenticates credentials through Spring Security's `AuthenticationManager` and `DaoAuthenticationProvider`. On success, a JWT is generated and returned as a plain string.

### Token contents

The token is signed with HMAC using a Base64-encoded secret from configuration:

| Claim | Value |
| --- | --- |
| `sub` | Username |
| `role` | User role (`USER`, `ORGANIZER`, `ADMIN`) |
| `iat` | Issue time |
| `exp` | Expiry time (default 1 hour via `jwt.expiration`) |

### Request authentication flow

1. Client sends `Authorization: Bearer <token>`.
2. `JwtFilter` extracts the token, verifies the signature and expiry, and reads the username.
3. `MyUserDetailsService` loads the current user from the database, so deleted users and role changes take effect immediately on the backend.
4. A `UsernamePasswordAuthenticationToken` is placed in the `SecurityContext` with authority `ROLE_<role>`.
5. Invalid or expired tokens clear the context and the request proceeds unauthenticated, resulting in `401` on protected routes.

Sessions are stateless (`SessionCreationPolicy.STATELESS`) and CSRF is disabled because authentication is carried in the `Authorization` header rather than cookies.

### Frontend token handling

The frontend stores the token, decodes the username/role/expiry for UI state, automatically signs the user out when the token expires or a `401` is received, and sends the token on every authenticated request.

---

## Authorization and Ownership

- Event creation requires `ORGANIZER` at the route and service level; event update/delete require `ORGANIZER` or `ADMIN` at the route level, and the service then allows only the event's organizer or an `ADMIN`.
- Booking cancellation allows only the booking's attendee or an `ADMIN`.
- User endpoints allow only the account owner or an `ADMIN`; only `ADMIN` may change roles.
- Non-admin users cannot promote themselves or edit another account.
- Ownership failures return `403`, missing resources return `404`.

Passwords are never serialized: user endpoints return DTOs, event responses use organizer summaries containing only `userId` and `userName`, and `UserModel.userPassword` is annotated write-only as a safety net.

---

## Booking Lifecycle and Transactions

```text
Event created (remaining = capacity)
        │
        ▼
Booking requested ──► seats available? ──No──► 409 Conflict
        │ Yes
        ▼
@Transactional: decrement remaining seats + save booking (CONFIRMED)
        │
        ▼
Cancel requested ──► already cancelled? ──Yes──► 409 Conflict
        │ No
        ▼
@Transactional: mark booking (CANCELLED) + add seats back to event
```

- `BookingService.addBooking()` runs in a transaction. It loads the event, checks `eventRemainingSeats >= bookingQuantity`, decrements the seats, saves the event and saves the booking. If either save fails, both roll back.
- `BookingService.cancelBooking()` runs in a transaction. It verifies ownership, rejects double cancellation, marks the booking `CANCELLED`, saves it and returns the seats to the event.
- Event updates recalculate remaining seats as `newCapacity - activeBookedSeats` and reject a capacity smaller than already-booked seats.
- Insufficient seats, invalid capacity reduction, double cancellation and duplicate registrations return `409 Conflict`.

Current concurrency model: seat changes are transactional but do not use pessimistic/optimistic locking, so two simultaneous requests for the last seat could theoretically race. This is listed under future work.

---

## Validation and Error Handling

Request DTOs use Bean Validation (`@NotBlank`, `@Size`, `@Email`, `@Future`, `@Min`, `@Max`, `@NotNull`) and controllers apply `@Valid`.

`ApiExceptionHandler` extends `ResponseEntityExceptionHandler` and handles:

| Exception | Status |
| --- | --- |
| `ResponseStatusException` (service access/conflict errors) | As thrown (400/401/403/404/409) |
| `MethodArgumentNotValidException`, `ConstraintViolationException` | 400 with field errors |
| Malformed JSON, type mismatch, missing parameters (standard MVC errors) | 400 |
| `AuthenticationException` | 401 |
| `AccessDeniedException` | 403 |
| `DataIntegrityViolationException` | 409 |
| Any unhandled exception | 500 |

All errors use one JSON shape:

```json
{
  "timestamp": "2026-12-19T11:44:50.316",
  "status": 400,
  "error": "Bad Request",
  "message": "size must be between 10 and 40",
  "path": "/api/events",
  "errors": [
    { "field": "eventDescription", "defaultMessage": "size must be between 10 and 40" }
  ]
}
```

Internal exception details and stack traces are logged server-side and never returned to clients.

---

## Database and Migrations

Flyway migrations live in `src/main/resources/db/migration` and run automatically at startup:

| Version | Purpose |
| --- | --- |
| V2–V5 | Core tables, event model alignment, bookings schema |
| V6 | Deduplicate users and add case-insensitive unique indexes on username and email |
| V7 | Backfill remaining seats for existing events and normalize null booking statuses |

Hibernate is configured with `ddl-auto=validate`, so the schema is owned by Flyway and Hibernate only verifies it matches the entities.

---

## Getting Started

### Prerequisites

- Java 17
- PostgreSQL running on `localhost:5432` with a database named `eventhub`
- Node.js and npm (for the frontend)
- Docker (only for running the backend test suite)

### Backend configuration

Development settings are in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/eventhub
spring.datasource.username=postgres
spring.datasource.password=bilal
jwt.secret=<base64-encoded HMAC key>
jwt.expiration=3600000
```

For non-local environments, override these with environment variables such as `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET` and `JWT_EXPIRATION` instead of editing the file.

### Run the backend

```powershell
.\mvnw.cmd spring-boot:run
```

The API starts on `http://localhost:8080`. Flyway applies migrations on startup.

Other useful commands:

```powershell
.\mvnw.cmd -DskipTests compile     # compile only
.\mvnw.cmd -DskipTests package     # build executable jar
.\mvnw.cmd test                    # run tests (needs Docker)
```

### Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` to `http://localhost:8080`.

### CORS

CORS is configured for localhost origins only (`http://localhost:*`, `http://127.0.0.1:*`) for development. Update `CorsConfig` when deploying to a public URL, or serve the frontend and API from the same origin behind a reverse proxy.

---

## Admin Account

Registration cannot create `ADMIN` users. To promote an existing account:

```sql
UPDATE all_users
SET role = 'ADMIN'
WHERE user_name = 'your_username';
```

Log out and log in again so the frontend picks up the new role from a fresh token. The backend reads the current role from the database on every request.

---

## API Documentation

- Full endpoint reference: [docs/endpoints.md](docs/endpoints.md)
- Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

Summary of routes:

| Method | Path | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/getall` | ADMIN |
| `GET` | `/api/users/me` | Logged in |
| `PUT` | `/api/users/me` | Logged in |
| `DELETE` | `/api/users/me` | Logged in |
| `GET` | `/api/users/{id}` | Owner or ADMIN |
| `PUT` | `/api/users/{id}` | Owner or ADMIN |
| `DELETE` | `/api/users/{id}` | Owner or ADMIN |
| `GET` | `/api/events` | Logged in |
| `GET` | `/api/events/{id}` | Logged in |
| `POST` | `/api/events` | ORGANIZER |
| `PUT` | `/api/events/{id}` | Owner or ADMIN |
| `DELETE` | `/api/events/{id}` | Owner or ADMIN |
| `POST` | `/api/events/{eventId}/bookings` | Logged in |
| `GET` | `/api/bookings/me` | Logged in |
| `PATCH` | `/api/bookings/{id}/cancel` | Booking owner or ADMIN |

---

## Testing

The project currently contains a Spring Boot context-load test using Testcontainers with PostgreSQL.

```powershell
.\mvnw.cmd test
```

Docker Desktop (or another Docker-compatible engine) must be running for Testcontainers. Automated coverage for authentication, ownership rules, booking transactions and exception responses is planned.

---

## Deployment Notes

- The application is not yet containerized; a Dockerfile and compose file can be added for the backend, frontend and PostgreSQL.
- Replace the local database URL, credentials and JWT secret with environment-specific values.
- Configure CORS for the deployed frontend origin, or serve both under one origin.
- A cloud deployment does not require a custom domain; an EC2 public IP or an App Runner/ALB URL works, and can be added to CORS or used as the same origin.
- The JWT secret must be a sufficiently strong Base64-encoded key (at least 256 bits for HS256).

---

## Project Structure

```text
eventhub/
├── docs/
│   └── endpoints.md                  # API reference
├── frontend/                         # React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── components/               # UI components
│   │   ├── context/                  # Auth and toast providers
│   │   ├── hooks/                    # Query and form hooks
│   │   ├── lib/                      # API client, normalizers, validators
│   │   ├── pages/                    # Route pages
│   │   └── styles/
│   └── vite.config.js                # Dev proxy to backend
├── src/
│   ├── main/
│   │   ├── java/com/bilal/eventhub/eventhub/
│   │   │   ├── Configuration/        # Security, CORS, Swagger
│   │   │   ├── Controllers/          # REST endpoints
│   │   │   ├── DTOs/                 # Request/response objects and error model
│   │   │   ├── Enums/                # UserRole, EventCategory
│   │   │   ├── Exceptions/           # Global exception handler
│   │   │   ├── Filters/              # JWT filter
│   │   │   ├── Models/               # JPA entities
│   │   │   ├── Principles/           # UserDetails implementation
│   │   │   ├── Repositories/         # Spring Data JPA repositories
│   │   │   └── Services/             # Business logic and access checks
│   │   └── resources/
│   │       ├── application.properties
│   │       └── db/migration/         # Flyway migrations
│   └── test/                         # Context test and Testcontainers config
├── mvnw / mvnw.cmd                   # Maven wrapper
└── pom.xml
```

---

## Known Limitations and Future Work

- **Automated tests**: only the context-load test exists; controller and service tests for auth, ownership, bookings and error handling are needed.
- **Seat concurrency**: transactional seat updates are not lock-protected against simultaneous last-seat bookings; pessimistic locking or atomic conditional updates would close this gap.
- **Token lifecycle**: tokens are valid until expiry with no refresh tokens, rotation or server-side revocation list.
- **Production CORS**: currently localhost-only; must be configured for the deployed origin.
- **Containerization and CI/CD**: Dockerfiles, compose setup and a deployment pipeline are not included yet.
- **Payments and notifications**: event price is stored and displayed but no payment flow or email notifications exist.
- **Password policy**: password rules are enforced by the frontend; backend password length constraints are currently disabled.
