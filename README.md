# itue301-exam-24IT027-B — MediSlot

MediSlot is a clinic appointment booking application. This implementation
covers **Set B, Tasks 1 and 2: React architecture, routing, API consumption,
lazy loading, and measured bundle performance**. The Express/MongoDB backend
is pending the Task 3 question and will provide the API consumed by the
frontend.

## Folder structure

```text
frontend/
  src/
    components/       Reusable navigation, route guard, appointment card
    context/           Global authentication state
    pages/             Login, booking, appointments, doctor panel
    App.jsx            Client-side routes and lazy doctor route
    api.js             Fetch helper for /api/v1
.env.example           Local backend configuration template
```

## Frontend setup

Requirements: Node.js and npm.

```powershell
cd frontend
npm install
npm run dev
```

Vite prints the local URL after startup. For a production build:

```powershell
npm run build
```

The Doctor Panel is imported with `React.lazy()` and rendered inside
`Suspense`. The build emits a separate `DoctorPanel-<hash>.js` chunk.

## Task 2 API integration

Set `VITE_API_URL` in `frontend/.env` to the backend base URL, for example
`http://localhost:5000/api/v1`. Copy `frontend/.env.example` to
`frontend/.env` after the backend is available. The frontend calls:

- `GET /appointments/my` with the bearer token; status and visit-type filters
  run against the fetched array without another request.
- `PATCH /appointments/:id/cancel`; the returned appointment replaces its
  matching entry in the local array.
- `POST /appointments`; the booking confirmation uses the server's
  `appointmentNo`, and API errors are displayed to the user.
- `GET /doctors` to populate the booking form.

The appointments page logs out and redirects to `/` on HTTP 401. The Doctor
Panel is restricted to the doctor role; other authenticated users are sent to
`/my-appointments`.

### Bundle measurements

Both builds used Vite production mode and the same Task 2 source. The only
difference was a static `DoctorPanel` import in the eager baseline versus
`React.lazy()`/`Suspense` in the lazy build. Sizes below are the raw main-entry
JavaScript sizes from Vite; gzip sizes are shown for comparison.

| Variant | Main JavaScript | Gzip | Doctor Panel chunk |
| --- | ---: | ---: | ---: |
| Eager import (before lazy loading) | 271.68 kB | 85.83 kB | Included in main bundle |
| Lazy route (after lazy loading) | 272.97 kB | 86.46 kB | 0.70 kB (0.36 kB gzip) |

This Doctor Panel is intentionally a small placeholder, so the lazy-loading
runtime slightly increases the entry bundle (1.29 kB) while deferring a
separate 0.70 kB route chunk. Code splitting is verified, but these measurements
do not show an initial-bundle size reduction for such a small page.

### Screenshots

The DevTools Slow 3G screenshot should be captured with the Task 3 API running
and a doctor account signed in. It should show the `DoctorPanel` chunk request
only after navigating to `/doctor`; the backend and a doctor account are not
part of the supplied Task 1/2 code yet.

## Backend and MongoDB

Backend setup is not part of the supplied Task 1 implementation. The API
contract used by this frontend is:

- `POST /api/v1/auth/login` returns `{ "token": "...", "user": { "name": "...", "role": "patient" } }`.
- `GET /api/v1/doctors` returns a JSON array of doctors with `_id`, `name`,
  `specialization`, and `consultationFee`.
- Appointment requests use `/api/v1/appointments`; authenticated requests
  include `Authorization: Bearer <token>`.

The root `.env.example` documents the MongoDB URI, JWT secret, and backend port
expected by the later backend tasks. Copy it to `.env` only when implementing
the backend; `.env` is ignored by Git.

## Task 1 implementation notes

- `AuthContext` holds `user`, `token`, and `role`, with `login()` and `logout()`.
- `ProtectedRoute` redirects unauthenticated users to `/`; the Doctor Panel
  additionally requires the `doctor` role.
- `AppointmentCard` is presentational. It formats dates as `DD/MM/YYYY`,
  displays status colors and the video tag, and passes the appointment number
  to its cancel callback.
- The booking fee is computed during render: full consultation fee for
  in-person visits and `Math.round(consultationFee * 0.8)` for video visits.
- Booking and appointment pages display loading states and report API errors.
