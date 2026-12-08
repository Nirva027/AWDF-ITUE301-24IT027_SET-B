# itue301-exam-24IT027-B — MediSlot

MediSlot is a clinic appointment booking application. This first implementation
covers **Set B, Task 1: React component architecture, routing, and state**.
The backend and the remaining task requirements will be added after their
question text is provided.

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
`Suspense`. Confirm the split by inspecting `frontend/dist/assets/` after the
production build: the doctor page is emitted as a separate JavaScript chunk.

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
