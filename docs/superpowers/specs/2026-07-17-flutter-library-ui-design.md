# Flutter Library UI Design

## Goal

Build a responsive Flutter application in `library-ui/mobile` that follows the
provided Digital Sanctuary member and admin references, consumes the existing
Spring API Gateway at `http://localhost:8080`, and works in Chrome at
`http://localhost:50831`.

## Product Scope

The application has three top-level experiences:

1. Authentication with Google and email/password fallbacks supported by the
   existing backend.
2. A member experience with Home, Catalog, My Library, Notifications, and
   Profile destinations.
3. An admin/librarian experience with Dashboard, Catalog, Members, Loans, and
   Settings destinations.

The existing API is authoritative. Books, categories, loans, members,
notifications, and fine policies come from Docker-backed services. Reservation,
book bag, and aggregate analytics endpoints do not exist, so the UI must not
represent invented values as server data. Those areas use honest empty states or
derived counts from responses already loaded.

## Visual Direction

The React application in `library-ui/web` is the visual source of truth. Flutter
must use its warm brown primary (`#644A40`), cream secondary (`#FFDFB5`), neutral
canvas, serif display headings, rounded section styling, icon treatment, copy,
and content order. The Flutter implementation adapts these elements to smaller
screens instead of inventing an independent mobile visual language.

The shared reference screens are:

- `pages/Login.jsx` for authentication composition, background, brand, fields,
  divider, Google action, and support copy.
- `pages/Home.jsx` plus `components/home/*` for the member hero, reading stats,
  trending books, academic domains, latest arrivals, and due reminders.
- `pages/admin/AdminDashboard.jsx` and `layouts/AdminLayout.jsx` for admin
  navigation, KPIs, statistics, category panel, catalog tables, requests,
  deadlines, activity, quick actions, and system health.

Screens that do not yet exist in React keep their current functional Flutter
implementation, but inherit the shared theme and navigation styling.

Desktop widths use a persistent sidebar for admin and a compact top navigation
for members. Tablet widths use a navigation rail where useful. Phone widths use
an app bar and bottom navigation. All dense grids become horizontal scrollers or
single-column lists without clipping.

## Architecture

Use a pragmatic feature-first structure:

- `core`: app configuration, theme, API client, session storage, shared models,
  and reusable widgets.
- `features/auth`: authentication controller and login screen.
- `features/member`: member shell and member screens.
- `features/admin`: admin shell and admin screens.

State is managed with `ChangeNotifier` and injected with `provider`. HTTP uses
`package:http`. Session tokens and the serialized user are persisted with
`shared_preferences`. Google identity uses `google_sign_in`; its ID token is
exchanged through `/api/auth/google`.

`ApiClient` owns JSON encoding, bearer headers, timeout handling, and typed API
exceptions. Repositories map endpoint payloads to immutable Dart models.
Controllers expose explicit loading, ready, empty, and failure states to views.

## Data Flow

At startup, `SessionController` restores a saved session and verifies it through
`GET /api/auth/me`. A valid role selects the member or admin shell. Login calls
one of the existing auth endpoints, saves the access token, and refreshes the
profile.

Member Home loads books, categories, loans for the current member, and
notifications concurrently. Catalog filters the in-memory book response by
title, ISBN, language, type, and category. My Library shows loan items and allows
renewal through the existing endpoint. Notifications can be marked read.

Admin Dashboard loads books, admin members, and fine policies. Its metrics are
derived only from these responses. Catalog exposes the real catalog, Members
exposes the real admin member list, Loans explains the backend's current
member-scoped limitation, and Settings edits local UI preferences while showing
server fine policies.

## API and Environment

The default API base URL is `http://localhost:8080` and can be overridden with:

```bash
--dart-define=API_BASE_URL=http://localhost:8080
```

The Google client ID can be overridden with:

```bash
--dart-define=GOOGLE_CLIENT_ID=<client-id>
```

The API Gateway CORS configuration must accept loopback development origins on
any port. This supports Flutter's random Chrome port as well as the preferred
fixed `http://localhost:50831`, while keeping non-loopback origins disallowed.

## Error Handling

Every server-backed screen provides:

- A skeleton or centered progress state while the first request is active.
- A concise error panel with a retry action for transport, timeout, decoding,
  and authorization failures.
- A dedicated empty state when a valid response contains no items.
- Inline progress and a snackbar for mutations such as renew and mark-read.

An HTTP 401 clears the local session and returns to login. Authorization failures
do not expose admin navigation to member roles.

## Testing

Unit tests cover model decoding, API error mapping, and catalog filtering.
Widget tests cover login rendering, member/admin role routing, responsive member
navigation, loading/error/empty states, and key dashboard content. A fake
repository boundary supplies deterministic responses without Docker.

Verification consists of `flutter test`, `flutter analyze`, a Chrome build, and
visual checks at phone and desktop viewport sizes. If the local Flutter binary is
not available on `PATH`, locate the installed SDK or report the exact missing
tool after completing static file checks.
