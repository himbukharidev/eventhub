# EventHub Frontend

A production-oriented React client for the EventHub Spring Boot API. The interface is built around an editorial maroon-and-cream identity: Fraunces display type, Manrope body type, Lucide icons, and a restrained two-color palette.

The backend lives one level above this project. This repository is frontend-only and does not modify the Spring application.

## Stack

- React 19 + Vite 8
- React Router 7
- TanStack Query 5 for server state
- Lucide React icons
- Fraunces and Manrope via Fontsource
- Plain CSS with design tokens; no UI framework
- ESLint with React Hooks / React Compiler rules

## Quick start

Prerequisites:

- Node.js 20.19+ (or 22.12+)
- The EventHub Spring Boot API running on `http://localhost:8080`
- PostgreSQL configured for the backend as described in its own configuration

Install and run:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`.

The Vite development server proxies `/api` to `http://localhost:8080`, so no CORS configuration is needed in development. For a production deployment, serve the built `dist/` directory behind a reverse proxy that maps `/api` to the backend.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

Both lint and production build are expected to pass before shipping.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Hero, categories, how-it-works, about and CTA |
| `/events` | Public shell | Calendar; listings require authentication and show a locked state for guests |
| `/events/:id` | Public shell | Event detail; booking and full details require authentication |
| `/events/new` | Organizer | Publish a new event |
| `/events/:id/edit` | Organizer | Edit an event |
| `/dashboard` | Authenticated | Tickets and, for organizers, hosted events |
| `/login` | Public | Sign in |
| `/register` | Public | Create an attendee or organizer account |
| `*` | Public | Not found |

`RequireAuth` redirects guests to `/login` and restores the attempted destination after sign-in. `RequireOrganizer` additionally requires the `ORGANIZER` role decoded from the JWT.

## Architecture

```text
src/
  components/
    auth/       AuthAside
    events/     Event cards, artwork, filters, booking panel, event form
    home/       Editorial home-page sections
    layout/     Header, Footer, RouteLayout
    routing/    Route guards
    ui/         Buttons, fields, dialogs, alerts, loaders, reveal effects
  context/      Auth and toast providers
  hooks/        Query hooks, form state, motion and interaction hooks
  lib/          API client, normalizers, validation, formatting, JWT helpers
  pages/        Lazy-loaded route pages
  styles/       Tokens, foundations, layout, page and component styles
```

Server state lives in TanStack Query. Authentication, toasts and small UI interactions use React context. Components are composed through props and context rather than long prop chains.

### Authentication

- `POST /api/auth/login` returns a raw JWT.
- The token is decoded client-side for `sub`, `role` and expiry.
- The session is stored in `localStorage` when “Keep me signed in” is checked, otherwise in `sessionStorage`.
- Expired sessions are cleared on load and scheduled for sign-out.
- API requests send `Authorization: Bearer <token>`.

### API behavior

The frontend normalizes database entities into stable view models. In particular, event organizers are reduced to their public ID and username so password hashes returned by the backend are never rendered or retained in the UI model.

Two important backend behaviors shape the UI:

- The event list is hard-capped to the latest 10 records and has no server-side search. Search and category filters therefore operate on that page locally.
- Event detail responses do not include the event ID or organizer. The client uses the route ID and, where available, fills organizer metadata from the cached event list.

See [docs/BACKEND-AUDIT.md](docs/BACKEND-AUDIT.md) for the full integration audit and known backend blockers.

## Design system

Global styles are imported in `src/main.jsx`:

- `tokens.css` — palette, type, spacing, radii, shadows
- `base.css` — reset, typography, accessibility and motion defaults
- `ui.css` — shared buttons, fields, badges, dialogs and states
- `layout.css` — header, footer and page frame
- `events.css` — event cards, filters and ticket artwork
- `home.css` — home page composition
- `events-pages.css` — calendar and detail pages
- `auth.css` — authentication pages
- `dashboard.css` — dashboard and ticket stubs
- `event-form.css` — create/edit form and live preview

The palette is intentionally limited to `#790B13` and `#FFF0DC`, with derived tints created using `color-mix` and alpha values.

## Images

Image slots are disabled by default so the interface ships without broken assets or layout shifts. Generated poster art is used everywhere instead.

To add campaign imagery, follow [docs/IMAGE-SLOTS.md](docs/IMAGE-SLOTS.md) and enable the relevant flags in `src/lib/media.js`.

## Accessibility and performance

- Semantic landmarks, skip link, visible focus styles and labelled controls.
- Reduced-motion support across animation and typewriter effects.
- Lazy-loaded route chunks and event poster artwork.
- TanStack Query caching and placeholder data for event details.
- Dialog focus handling and body scroll locking.
- Local image loading states with generated fallbacks.

## Known limitations

These are backend-side gaps; the frontend is prepared to surface them cleanly but cannot repair them without changing Spring code:

- Event create/update endpoints use Swagger's `@RequestBody` instead of Spring's, so JSON bodies are not bound reliably.
- Booking creation declares `{eventId}` but binds a path variable named `id`.
- Booking cancellation throws `UnsupportedOperationException`.
- `/api/bookings/me` returns every booking rather than only the signed-in user's bookings.
- Booking status and remaining-seat accounting are incomplete.
- The event list and `/api/auth/getall` expose user entities, including password hashes; the client strips them during normalization.

## Image attribution and assets

No third-party campaign photography is bundled. All current artwork is CSS/SVG-generated by the interface.
