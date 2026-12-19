# EventHub API Endpoints

Base URL (development): `http://localhost:8080`

All protected endpoints need this header:

```text
Authorization: Bearer <token>
```

Get the token from `POST /api/auth/login`.

## Roles

| Role | What it can do |
| --- | --- |
| `USER` | Browse events, book seats, cancel own bookings, manage own account |
| `ORGANIZER` | Everything a `USER` can do, plus create events and update/delete own events |
| `ADMIN` | Everything, plus view all users, manage any user, update/delete any event, cancel any booking |

You cannot register as `ADMIN`. Register a normal account, then promote it with SQL (see the README).

## Error format

Every error looks like this:

```json
{
  "timestamp": "2026-12-19T11:44:48.781",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/events",
  "errors": [
    { "field": "eventDescription", "defaultMessage": "size must be between 10 and 40" }
  ]
}
```

`errors` is only present for validation errors.

| Status | Meaning |
| --- | --- |
| 400 | Bad input / validation failed |
| 401 | Not logged in or wrong login details |
| 403 | Logged in but not allowed (wrong role or not the owner) |
| 404 | Resource not found |
| 409 | Conflict (duplicate user, not enough seats, already cancelled, etc.) |
| 500 | Something unexpected went wrong |

## Auth / Users

### `POST /api/auth/register` (public)

```json
{
  "userName": "bilal22",
  "userEmail": "bilal@example.com",
  "userPassword": "Password123",
  "role": "USER"
}
```

- `userName`: 5–25 characters, unique (case-insensitive)
- `userEmail`: valid email, unique (case-insensitive)
- `role`: `USER` or `ORGANIZER` only

Returns `201` with the new user (`userId`, `userName`, `userEmail`, `role`, timestamps).

### `POST /api/auth/login` (public)

```json
{
  "userName": "bilal22",
  "userPassword": "Password123"
}
```

Returns the raw JWT string as plain text.

### `GET /api/auth/getall` (ADMIN)

Returns all users (without passwords).

### `GET /api/users/me` (logged in)

Returns the logged-in user's profile.

### `PUT /api/users/me` (logged in)

Update your own username, email and/or password. `userPassword` can be left out or empty to keep the current password. `role` is ignored for non-admins.

```json
{
  "userName": "bilal22",
  "userEmail": "bilal@example.com",
  "userPassword": "NewPassword123"
}
```

### `DELETE /api/users/me` (logged in)

Deletes your own account. Returns `true`. Blocked with `409` if you still own events or have bookings.

### `GET /api/users/{id}` (owner or ADMIN)

### `PUT /api/users/{id}` (owner or ADMIN)

Same body as `PUT /api/users/me`. Only an ADMIN can change `role`.

### `DELETE /api/users/{id}` (owner or ADMIN)

Same rules as `DELETE /api/users/me`.

## Events

### `GET /api/events` (logged in)

Query parameters (all optional):

| Param | Default | Notes |
| --- | --- | --- |
| `page` | `0` | Starts at 0 |
| `size` | `10` | Max `50` |
| `sortBy` | `eventStartTime` | `eventId`, `eventName`, `eventStartTime`, `eventPrice`, `eventCapacity`, `eventCreatedAt` |
| `direction` | `asc` | `asc` or `desc` |
| `category` | none | `CONCERT`, `CONFERENCE`, `WORKSHOP`, `SPORTS`, `EXHIBITION` |
| `search` | none | Matches event name (case-insensitive) |

Example: `GET /api/events?category=CONCERT&search=night&page=0&size=20&sortBy=eventPrice&direction=desc`

Returns a Spring `Page` object: `content`, `totalElements`, `totalPages`, `number`, `size`, `first`, `last`.

Each event looks like:

```json
{
  "eventId": 2,
  "eventName": "Smoke Concert",
  "eventDescription": "A smoke test event description",
  "eventVenue": "Lahore Hall",
  "eventCategory": "CONCERT",
  "eventStartTime": "2026-12-24T11:44:46",
  "eventCapacity": 5,
  "eventPrice": 500.0,
  "eventRemainingSeats": 5,
  "eventCreatedAt": "2026-12-19T11:44:50.1",
  "eventOrganizerId": { "userId": 6, "userName": "smoke_org1" }
}
```

### `GET /api/events/{id}` (logged in)

Returns the event with `eventId` and `eventOrganizerId`. `404` if not found.

### `POST /api/events` (ORGANIZER)

```json
{
  "eventName": "Winter Night",
  "eventDescription": "Live music and food stalls",
  "eventVenue": "Expo Center",
  "eventStartTime": "2026-12-31T20:00:00",
  "eventCategory": "CONCERT",
  "eventCapacity": 200,
  "eventPrice": 1500.0
}
```

- `eventName`: 1–40 characters
- `eventDescription`: 10–40 characters
- `eventStartTime`: must be in the future
- `eventCategory`: `CONCERT`, `CONFERENCE`, `WORKSHOP`, `SPORTS`, `EXHIBITION`
- `eventCapacity`: 2–50000
- `eventPrice`: 200–20000

`eventRemainingSeats` starts equal to `eventCapacity`.

### `PUT /api/events/{id}` (owner organizer or ADMIN)

Same body as create. Capacity cannot be lower than the seats already booked (`409` if it is). Remaining seats are recalculated automatically.

### `DELETE /api/events/{id}` (owner organizer or ADMIN)

Returns `true`. Fails with `409` if the event already has bookings (foreign key).

## Bookings

### `POST /api/events/{eventId}/bookings` (logged in)

```json
{ "bookingQuantity": 2 }
```

- `bookingQuantity`: 1–10
- Booking is always made for the logged-in user
- Fails with `409` if there are not enough remaining seats
- Takes seats out of `eventRemainingSeats`
- New bookings get status `CONFIRMED`

### `GET /api/bookings/me` (logged in)

Returns only the logged-in user's bookings, with `bookingId`, `eventId`, `quantity`, `status`, `createdAt`.

### `PATCH /api/bookings/{id}/cancel` (booking owner or ADMIN)

Returns `true`. Sets status to `CANCELLED` and gives the seats back to the event.

- `404` if booking does not exist
- `403` if the booking belongs to another user
- `409` if the booking is already cancelled
