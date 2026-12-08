# itue301-exam-24IT027-B — MediSlot

MediSlot is a clinic appointment booking system built for Set B. The
implementation covers the React frontend, the Express/Mongoose REST API,
validated appointment workflows, in-memory caching, and asynchronous reminders.

## Project structure

```text
backend/
  controllers/       Auth, doctor, and appointment handlers
  middleware/        Logger, JWT guard, role guard, validation, errors
  models/            User, Doctor, and Appointment Mongoose models
  cache/             Shared node-cache doctor-list cache
  events/            Shared appointment event emitter
  listeners/         Asynchronous reminder listener
  scripts/           Idempotent doctor seeder
  routes/            Versioned API route modules
  tests/             Node.js middleware and validation tests
  app.js              Express middleware pipeline and route mounting
  server.js           MongoDB connection and HTTP startup
frontend/
  src/components/     NavBar, ProtectedRoute, AppointmentCard
  src/context/        Global authentication state
  src/pages/          Login, booking, appointments, doctor panel
  src/App.jsx         Client-side routes and lazy doctor route
  src/api.js          Fetch helper for the versioned API
.env.example          Root backend configuration template
```

## Requirements

- Node.js 18 or newer and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection URI.

## MongoDB and environment setup

1. Start MongoDB locally, or create an Atlas database and copy its connection URI.
2. From the project root, copy `.env.example` to `.env` and set `MONGO_URI`
   and a long random `JWT_SECRET`. Keep `.env` private; Git ignores it.
3. The models create the exact collections `User`, `Doctor`, and `Appointment`.
   Seed three sample doctors (including one unavailable doctor) with:

   ```powershell
   Set-Location 'backend'
   node scripts/seedDoctors.js
   ```

   Or add a doctor document to `Doctor` in MongoDB Compass:

   ```json
   {
     "name": "Asha Patel",
     "specialization": "Cardiology",
     "consultationFee": 500,
     "isAvailable": true
   }
   ```

4. Register a doctor login through `/api/v1/auth/register` like a patient.
   Then, in MongoDB Compass, edit that user's `role` from `patient` to `doctor`.
   The password is already bcrypt-hashed; do not replace it. The `Doctor`
   profile is a separate document used for fees and availability.

## Run the backend

In PowerShell:

```powershell
Set-Location 'backend'
npm install
npm start
```

`npm start` runs `node server.js`. The API listens on the `PORT` from the root
`.env` (default: 5000) after MongoDB connects.

## Run the frontend

In a second PowerShell window:

```powershell
Set-Location 'frontend'
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`).
For a production build, run `npm run build`. The Doctor Panel is protected by
the doctor role and loaded on demand through `React.lazy()` and `Suspense`.

## API endpoints

Base URL: `http://localhost:5000/api/v1`. Protected endpoints require
`Authorization: Bearer <token>`.

| Method | Endpoint | Access | Result |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a patient; client role is ignored |
| POST | `/auth/login` | Public | Verify credentials and issue a 1-hour JWT |
| GET | `/doctors` | Public | List doctors and consultation fees |
| PATCH | `/doctors/:id` | Doctor | Toggle doctor availability |
| POST | `/appointments` | Patient | Validate and book an appointment |
| GET | `/appointments/my` | Patient | List the authenticated patient's appointments |
| PATCH | `/appointments/:id/cancel` | Owner | Cancel own booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | Advance to the next visit status |

`POST /appointments` accepts `doctorId`, `date` (`YYYY-MM-DD`), `timeSlot`, and
`visitType`. The API calculates the fee from the doctor's fee (80% for video,
rounded to the nearest rupee) and returns `appointmentNo`. Active doctor/date/
time-slot collisions return HTTP 409. Invalid booking bodies are rejected
before the controller performs a database query.

## Test with Postman or Thunder Client

Set the Postman `baseUrl` variable to `http://localhost:5000/api/v1`. Then:

1. Register a patient using `POST {{baseUrl}}/auth/register` with JSON fields
   `name`, `email`, `password`, and `phone`; registration always assigns
   `patient`, even if the body contains another role.
2. Log in using `POST {{baseUrl}}/auth/login` and copy the returned token into
   the Bearer Token authorization field.
3. Call `GET {{baseUrl}}/doctors`, then submit a valid appointment to
   `POST {{baseUrl}}/appointments`. Use the returned `_id` for cancel/status
   requests and `GET {{baseUrl}}/appointments/my` to verify the result.
4. Test missing/expired tokens (401), wrong roles or owners (403), invalid
   appointment bodies (400), unknown routes (404), and a duplicate slot (409).

Run the automated middleware and validation tests with:

```powershell
Set-Location 'backend'
npm test
```

## Task 4: Mongoose validation and appointment rules

All three schemas use timestamps and the exact `User`, `Doctor`, and
`Appointment` collection names. User phone numbers must contain exactly ten
digits; doctor fees are limited to ₹100–₹5,000. Appointment indexes enforce a
unique doctor/date/slot for every non-cancelled appointment and accelerate a
patient's newest-first history query. Dates are stored at UTC midnight, fees
are calculated by the server, and the doctor seed command is safe to rerun.

The API maps schema validation failures to HTTP 400 with an `errors` list,
duplicate keys to HTTP 409, and invalid ObjectIds to HTTP 400. For example, a
duplicate email registration returns `409` with
`{"success":false,"message":"A record with that unique value already exists."}`.

## Richardson Maturity Model

The API reaches **Level 2**: it exposes resource-oriented URLs, uses HTTP verbs
for operations, and returns JSON with meaningful HTTP status codes.
It is not Level 3 because responses do not include hypermedia links/actions (HATEOAS).

## Task 5: Cache, background reminders, and scaling

`GET /api/v1/doctors` uses the in-process `node-cache` entry `doctors:all` with
a 60-second TTL. Responses include `X-Cache: MISS` when MongoDB is queried and
`X-Cache: HIT` when served from memory. A successful availability update
invalidates the entry.

After an appointment is saved, the API emits `appointment-booked` through the
shared `AppointmentEvents` instance. The listener logs `[REMINDER] start`,
waits two seconds, and logs `[REMINDER] done`; the API does not await this work.
Capture the server console during a booking to show the requestLogger line
before the reminder completion line.

For three MISS and three HIT measurements in Postman, repeat this cycle three
times: restart the backend, send `GET /doctors` once (MISS), then send it again
(HIT). Use Postman's **Time** value:

| Request | `X-Cache` | Response time (ms) |
| --- | --- | ---: |
| MISS 1 | MISS | Pending Postman measurement |
| MISS 2 | MISS | Pending Postman measurement |
| MISS 3 | MISS | Pending Postman measurement |
| **MISS average** |  | **Pending** |
| HIT 1 | HIT | Pending Postman measurement |
| HIT 2 | HIT | Pending Postman measurement |
| HIT 3 | HIT | Pending Postman measurement |
| **HIT average** |  | **Pending** |

The HIT average should be lower because cached responses avoid the MongoDB
query. Replace the pending cells with the measured values and their arithmetic
means before submitting the report.

With three backend instances, each `node-cache` and EventEmitter exists only
inside one process, so cache entries and reminder delivery are not shared.
Replace the cache with Redis and publish reminder jobs to a durable shared
queue such as BullMQ/Redis, with idempotent workers.
The read-before-write slot check can race across instances; enforce the
compound unique MongoDB index (or a transactional reservation) as the
cross-instance authority. Keeping shared state outside stateless API instances
lets any instance handle each request safely.

## Task 2 performance measurements

Both Vite production builds used the same Task 2 source; only the eager static
Doctor Panel import versus `React.lazy()`/`Suspense` differed. Values are the
raw main-entry JavaScript size and its Vite-reported gzip size.

| Variant | Main JavaScript | Gzip | Doctor Panel chunk |
| --- | ---: | ---: | ---: |
| Eager import (before lazy loading) | 271.68 kB | 85.83 kB | Included in main bundle |
| Lazy route (after lazy loading) | 272.97 kB | 86.47 kB | 0.70 kB (0.36 kB gzip) |

The small Doctor Panel makes the lazy-loading runtime larger than the code
removed from the entry bundle: the entry increases by about 1.29 kB, while a
separate 0.70 kB chunk is deferred until the doctor route is opened. The
separate chunk confirms code splitting, but this tiny page does not reduce the
initial JavaScript size. A DevTools Slow 3G screenshot should be captured after
the database is running and a doctor account can sign in; it should show the
chunk requested only on `/doctor`.
