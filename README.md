# EventHub

Event management application built with Spring Boot and PostgreSQL.

## Stack

- **Backend:** Java 17, Spring Boot, Spring Security with JWT, Spring Data JPA
- **Database:** PostgreSQL with Flyway migrations
- **Frontend:** React 19, Vite, React Router, TanStack Query
- **Docs:** Swagger / OpenAPI and Actuator health endpoints

## Project structure

```
src/main/java/com/bilal/eventhub/eventhub
├── Configuration   # Security, CORS, Swagger
├── Controllers     # REST endpoints
├── DTOs            # Request / response payloads
├── Filters         # JWT filter
├── Models          # JPA entities
├── Repositories    # Spring Data repositories
├── Services        # Business logic
└── Utils           # Shared helpers

src/main/resources/db/migration   # Flyway migrations
frontend/                         # React client
docs/                             # API reference
```

## Getting started

### Prerequisites

- JDK 17+
- Maven (or the included `mvnw` wrapper)
- PostgreSQL running locally
- Node.js 20+

### Backend

```bash
./mvnw spring-boot:run
```

The API starts on `http://localhost:8080`. Database settings live in `src/main/resources/application.properties`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Endpoints

See `docs/endpoints.md` for the full list, or run the app and open Swagger UI.
