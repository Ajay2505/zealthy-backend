Lightweight Express + Mongoose backend for Zealthy (appointments & prescriptions).

## What this repo contains
- Express server (`index.js`) with routes broken into routers:
	- `/auth` — authentication (login)
	- `/user` — user-facing endpoints (protected by JWT)
	- `/admin` — admin endpoints to manage patients and view dashboard
	- `/patient` — public patient creation and fetch endpoints
	- `/appointments` — CRUD for appointments
	- `/prescriptions` — CRUD for prescriptions
- MongoDB connection in `db/database.js` using Mongoose
- Models in `models/`: `User`, `Appointment`, `Prescription`
- Helpers in `helpers/`: JWT helpers and constants

## Requirements
- Node.js 18+ (or latest LTS)
- MongoDB Atlas or MongoDB connection string

## Install

From the project root:

```powershell
npm install
```

## Environment variables
Create a `.env` file in the project root with the following values:

- `PORT` (optional) — default 8000
- `JWT` — secret used to sign JWT tokens
- `MONGO_USERNAME` — MongoDB user
- `MONGO_PASS` — MongoDB password (will be URI-encoded by the code)
- `MONGO_CLUSTER` — cluster host (without `.mongodb.net`)
- `DB_NAME` — database name

Example `.env`:

```
PORT=8000
JWT=your_jwt_secret_here
MONGO_USERNAME=yourUser
MONGO_PASS=yourPassword
MONGO_CLUSTER=cluster0
DB_NAME=zealthy
```

## Run

Start the server:

```powershell
npm run dev    # development with nodemon
npm start      # production
```

Server default URL: `http://localhost:8000`

## API Summary
All responses are JSON.

### Authentication
- POST /auth/login
	- body: { email, password }
	- response: { token, _id, name, email, role }
	- Notes: Adds token to user's `tokens` array

### User (protected)
- GET /user/dashboard
	- headers: Authorization: Bearer <token>
	- response: { appointments, prescriptions, totalAppointments, totalPrescriptions }
	- appointments: up to 5 upcoming appointments within next 7 days
	- prescriptions: up to 5 prescriptions sorted by `refill_on`

### Admin
- GET /admin/dashboard
	- query params: skip, limit, sort, search
	- response: { totalCount, data: [ patients with nextAppointment and prescriptions ] }
- POST /admin/patient
	- body: { name, email, age, password }
	- creates a new user with role `patient`
- GET /admin/patient/:id
	- returns patient data plus up to 10 appointments and 10 prescriptions

> Note: Admin endpoints currently do not enforce authentication/authorization. Add middleware to protect them.

### Patient (public)
- POST /patient
	- body: { name, email, age, password }
	- creates a patient (same as admin POST)
- GET /patient/:id
	- returns patient by id

### Appointments
- GET /appointments/:id
	- Get all appointments for a patient (id = patient id). Supports `skip` and `limit` query params.
- POST /appointments/:id
	- Create appointment for patient id. body: { datetime, provider, repeat }
- PUT /appointments/:id
	- Update appointment by appointment id
- DELETE /appointments/:id
	- Delete appointment by appointment id

### Prescriptions
- GET /prescriptions/:id
	- Get all prescriptions for a patient (id = patient id). Supports `skip` and `limit`.
- POST /prescriptions/:id
	- Create prescription for patient id. body: { medication, dosage, quantity, refill_on, refill_schedule }
- PUT /prescriptions/:id
	- Update prescription by prescription id
- DELETE /prescriptions/:id
	- Delete prescription by prescription id

## Data models (high level)

User
- name: string
- email: string (unique)
- password: string (hashed via bcrypt pre-save hook)
- age: number
- role: 'admin' | 'patient'
- tokens: [string]

Appointment
- patient: ObjectId (User)
- provider: string
- datetime: Date
- repeat: 'none' | 'weekly' | 'monthly' | 'yearly'

Prescription
- patient: ObjectId (User)
- medication: enum (see `helpers/constants.js`)
- dosage: enum
- quantity: number
- refill_on: Date
- refill_schedule: enum

## Helpers
- `helpers/jwt.js` - token generation and request verification middleware (`verifyToken`) which finds the user by token membership in `tokens` array.
- `helpers/constants.js` - lists of allowed medications, dosages, repeat/schedule enums, and roles.

## Notes & Next improvements
- Protect admin routes with `verifyToken` and role checks.
- Add stronger input validation (Joi or express-validator).
- Consider expiring tokens and cleaning them up when invalid or expired.
- Add Swagger/OpenAPI docs and tests.

---
Generated from repository files on disk. If you want, I can also:
- Add example Postman collection
- Add one or two integration tests (supertest + jest)
- Harden CORS for production (restrict origin)
