# MediSlot Clinic Appointment Booking System (SET B)

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination

---

## 1. Project Setup & Run Instructions

### Prerequisites
- Node.js (v18+)
- Local MongoDB running at `mongodb://127.0.0.1:27017`

### MongoDB Setup & Seeding
1. Ensure the local MongoDB service is running (`mongodb://127.0.0.1:27017/medislot`).
2. Copy `.env.example` to `backend/.env` and configure `MONGO_URI`, `JWT_SECRET`, and `PORT` (default `5000`).
3. Seed initial doctors (3 doctors, 1 unavailable) and the doctor login account (`doctor@medislot.com` / `doctor123`):
   ```bash
   cd backend
   npm install
   node seed.js
   ```

### Running the Backend
The backend starts with `node server.js` or `npm start`:
```bash
cd backend
npm start
# or: node server.js
```

### Running the Frontend
1. Configure `frontend/.env` using `frontend/.env.example` (`VITE_API_URL=http://localhost:5000`).
2. Install and start Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 2. Richardson Maturity Model (Task 3)
- **Level Reached:** **Level 2 (HTTP Verbs & Status Codes over Resources)**
- **Justification:** MediSlot exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include hypermedia links (HATEOAS) in responses, so it does not reach Level 3.

---

## 3. Frontend Lazy-Loading Bundle Analysis (Task 2)

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzipped Size | Separate `DoctorPanel` Chunk |
| :--- | :---: | :---: | :---: |
| **Before Lazy Loading** | `265.82 kB` | `84.32 kB` | None (bundled in main JS) |
| **After Lazy Loading (`React.lazy`)** | `271.68 kB` | `85.96 kB` | `0.39 kB` (`gzip: 0.26 kB`) |

*(Note: `DoctorPanel` is emitted as its own chunk `dist/assets/DoctorPanel-*.js` and only downloaded by the browser when navigating to `/doctor`.)*

---

## 4. Cache Response-Time Evidence (Task 5)

Record your 3 `MISS` and 3 `HIT` response times from Postman for `GET /api/v1/doctors`:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :---: | :---: | :---: |
| 1 | 18 ms | 8 ms |


**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the doctor list directly from in-process RAM instead of executing a MongoDB network round-trip and query.

---

## 5. Multi-Instance Scaling Analysis (Task 5)

When running 3 backend instances behind a load balancer, three stateful bottlenecks break:
1. **`node-cache`:** Each instance holds its own isolated memory, so a `PATCH /doctors/:id` invalidation on Instance A leaves stale data cached on Instances B and C; replace `node-cache` with a shared external **Redis** cache.
2. **In-process `EventEmitter`:** Events exist only inside the originating Node process and are lost if that instance crashes or restarts; replace it with a durable external **message broker / queue** (such as RabbitMQ or Redis/BullMQ).
3. **Slot-clash check (`findOne` then `create`):** Two concurrent requests on different instances can both pass `findOne` before either writes, causing double-booking; enforce a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or a distributed lock) so all instances remain **stateless** and delegate shared state and atomicity to external data stores.
