# EventHub Backend Integration Audit

This document records the Spring backend behavior that the frontend integrates with. The backend was inspected read-only and was not modified.

Path references below are relative to the backend source root:

`eventhub/src/main/java/com/bilal/eventhub/eventhub`

## Endpoint map

| Method | Path | Authentication | Frontend use |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create attendee or organizer |
| `POST` | `/api/auth/login` | Public | Returns a raw JWT string |
| `GET` | `/api/auth/getall` | Authenticated | Not used |
| `GET` | `/api/events` | Authenticated | Event calendar and homepage categories |
| `GET` | `/api/events/{id}` | Authenticated | Event detail and edit prefill |
| `POST` | `/api/events` | `ORGANIZER` | Publish event |
| `PUT` | `/api/events/{id}` | `ORGANIZER` + ownership check in service | Update event |
| `DELETE` | `/api/events/{id}` | `ORGANIZER` + ownership check in service | Delete event |
| `POST` | `/api/events/{eventId}/bookings` | Authenticated | Reserve seats |
| `GET` | `/api/bookings/me` | Authenticated | Dashboard tickets |
| `PATCH` | `/api/bookings/{id}/cancel` | Authenticated | Not used; endpoint is unimplemented |

## Critical integration blockers

### 1. Event create/update bodies are not bound by Spring

`Controllers/EventController.java` imports:

```java
import io.swagger.v3.oas.annotations.parameters.RequestBody;
```

instead of Spring's `org.springframework.web.bind.annotation.RequestBody`.

The Swagger annotation documents the parameter but does not tell Spring MVC to deserialize the JSON request body. Without Spring's annotation, the DTO is treated as a model attribute backed by request parameters. A JSON body therefore leaves the DTO fields empty.

- `POST /api/events`: body binding fails.
- `PUT /api/events/{id}`: body binding fails.
- Frontend impact: the UI sends the correct JSON payload and displays the server error, but event creation and updates cannot succeed until the import is corrected.
- Recommended backend fix: replace the import with Spring's `RequestBody`.
- Also recommended: add `@Valid` to event request parameters so the existing Bean Validation annotations are enforced.

### 2. Booking path variable name mismatch

`Controllers/BookingsController.java` declares:

```java
@PostMapping("/api/events/{eventId}/bookings")
public BookingResponseDto bookEvent(@PathVariable Long id, @RequestBody BookingRequestDto dto)
```

The URI template uses `{eventId}`, but the method binds a path variable named `id`. The framework cannot resolve the `id` path variable, so booking creation is expected to fail before the service call.

- Frontend impact: `POST /api/events/{eventId}/bookings` is sent with `{ "bookingQuantity": n }`; the UI surfaces the failure.
- Recommended fix: rename the path variable to `{id}` or change the parameter to `@PathVariable("eventId") Long id`.
- The booking DTO also uses Swagger's `RequestBody` annotation, so it needs the same import fix.
- Add `@Valid` to enforce `bookingQuantity` limits.

### 3. Booking cancellation is unimplemented

`PATCH /api/bookings/{id}/cancel` calls:

```java
service.statusUpdated();
```

`BookingService.statusUpdated()` currently throws `UnsupportedOperationException`.

- Frontend impact: no cancellation controls are rendered. This is deliberate, because exposing an action that always fails would be misleading.

## Data and behavior issues

### Event list is capped and unsorted

`EventService.getAll()` calls `eventRepository.findAll(PageRequest.of(0, 10))`. It always returns page 0 with 10 records and no explicit ordering.

- The UI labels the limitation and performs search, category filtering and sorting locally.
- Events beyond the latest 10 cannot be reached through the interface.

### Event detail lacks ID and organizer

`GET /api/events/{id}` returns `CreateEventResponseDto`, which contains no event ID and no organizer information.

- The frontend substitutes the route ID.
- Organizer metadata is filled from the cached list response when available.
- Direct detail loads with no list cache cannot determine ownership, so owner-only detail actions remain hidden.
- The edit route allows the form when ownership cannot be proven; the backend remains the enforcement point.

### Event ownership

`EventService.update()` and `deleteEvent()` compare the authenticated user's `userId` with the event organizer. This is the correct authority check.

- The frontend also hides edit/delete controls when the organizer username is known and does not match.
- JWT claims contain username and role, not user ID, so UI ownership checks use usernames.

### Booking response shape

`BookingResponseDto` returns `bookingId`, `eventId`, `quantity`, `status` and `createdAt`. The frontend normalizer accepts these fields and also tolerates alternate property names.

### Booking status

`BookingModel.status` is never set when a booking is created. It is serialized as `null`, and no cancellation transition exists.

### Remaining seats

`EventModel.eventRemainingSeats` exists and is `NOT NULL` in the schema, but event creation never assigns it. Because it is a primitive `int`, inserts default to `0`.

- Booking creation does not check capacity or decrement remaining seats.
- The frontend does not display or use remaining-seat values.

### Booking list is not user-scoped

`GET /api/bookings/me` calls `repository.findAll()` and maps every booking in the database. It does not filter by the authenticated attendee.

- Frontend impact: the dashboard can show bookings belonging to other users.
- This must be fixed server-side; the response does not identify the attendee, so the client cannot safely filter it.
- Recommended fix: query by attendee ID from the authenticated principal.

### No CORS configuration

No CORS policy is defined in `SecurityConfiguration`. The frontend uses the Vite proxy in development:

```text
/api -> http://localhost:8080
```

For production, serve the SPA and backend behind the same origin or configure CORS/reverse-proxy rules. This is not classified as a frontend blocker.

## Security findings

### Password hashes are exposed

- `GET /api/events` returns `Page<EventModel>`. `EventModel.eventOrganizerId` is a `UserModel`, which includes `userPassword`.
- `GET /api/auth/getall` returns `List<UserModel>` directly, including password hashes.
- The frontend normalizer strips organizer objects down to `{ id, userName }`, so hashes are not placed into view models or rendered.
- The endpoints still leak hashes to any authenticated client and should return DTOs.

### Role handling

JWT generation adds the role claim, and route guards read it. The backend uses Spring Security matchers for organizer-only event mutations. Frontend role checks are a UX layer, not the security boundary.

### Login response

`POST /api/auth/login` returns a `String` JWT with HTTP 200 rather than a JSON object. The frontend accepts plain text, JSON-encoded strings and an optional `Bearer ` prefix.

### Validation

Bean Validation annotations exist on request DTOs but are only enforced where the controller uses `@Valid`. Event and booking controllers currently do not. The frontend mirrors the documented limits to reduce failed requests:

- Username: 5–25 characters
- Event name: 1–40 characters
- Event description: 10–40 characters
- Capacity: 2–50000
- Price: 200–20000
- Booking quantity: 1–10

## Frontend mitigation summary

- Normalizers defend against missing, null and alternate field names.
- Event IDs fall back to route IDs.
- Organizer password hashes are discarded.
- Booking arrays and events pages are normalized defensively.
- Guest states replace hard redirects on public event routes.
- Search and filtering are local because the API exposes no filter parameters.
- Failed mutations surface server errors with retry paths instead of optimistic success.
- Cancellation is intentionally absent until the backend implements it.
- No backend files were edited.

## Suggested backend order of work

1. Replace Swagger `RequestBody` imports with Spring's annotation on event and booking controllers.
2. Fix booking path variable binding and implement cancellation.
3. Scope `/api/bookings/me` to the authenticated user.
4. Return DTOs for user and event list responses so password hashes never leave the server.
5. Add `@Valid`, set `eventRemainingSeats`, and enforce capacity during booking.
6. Add event list pagination, filtering and sorting to replace the fixed page-0 response.
7. Add CORS or deploy SPA and API behind one origin.
