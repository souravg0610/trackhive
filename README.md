# TrackHive Backend API

NestJS + Supabase + JWT — Production-ready multi-tenant SaaS backend.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, JWT_SECRET

# 3. Run in development
npm run start:dev

# 4. API docs (dev only)
open http://localhost:4000/api/docs

# 5. Build for production
npm run build
npm run start
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 4000) |
| `NODE_ENV` | No | `development` or `production` |
| `SUPABASE_URL` | **Yes** | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | **Yes** | Supabase anon key (for user auth flows) |
| `SUPABASE_SERVICE_KEY` | **Yes** | Supabase service role key — **NEVER expose to frontend** |
| `JWT_SECRET` | **Yes** | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | No | Token expiry (default: `7d`) |
| `JWT_REFRESH_EXPIRES_IN` | No | Refresh token expiry (default: `30d`) |
| `FRONTEND_URL` | No | Frontend URL for CORS (default: `http://localhost:3000`) |
| `THROTTLE_TTL` | No | Rate limit window ms (default: `60000`) |
| `THROTTLE_LIMIT` | No | Max requests per window (default: `100`) |

## API Endpoints

```
POST   /api/v1/auth/signup              Register company + admin
POST   /api/v1/auth/signin              Login → JWT + refresh token
POST   /api/v1/auth/refresh             Refresh access token
GET    /api/v1/auth/me                  Current user from JWT

GET    /api/v1/companies/me             Your company profile
PUT    /api/v1/companies/me             Update company profile
GET    /api/v1/companies/settings       Company settings (key-value)
PUT    /api/v1/companies/settings       Update a setting
GET    /api/v1/companies/org-settings   Role permissions + custom lists
PUT    /api/v1/companies/org-settings   Update role permissions

GET    /api/v1/employees                List active employees
POST   /api/v1/employees                Create + invite employee
GET    /api/v1/employees/:id            Get one employee
PUT    /api/v1/employees/:id            Update employee
PUT    /api/v1/employees/:id/deactivate Offboard employee
DELETE /api/v1/employees/:id            Hard delete (Super Admin only)

POST   /api/v1/attendance/punch-in      Clock in (resolves EMP id from JWT)
POST   /api/v1/attendance/punch-out     Clock out + compute working hours
GET    /api/v1/attendance/today         Today's attendance for all
GET    /api/v1/attendance/stats/:month  Monthly stats (YYYY-MM)
GET    /api/v1/attendance/employee/:id  Employee's history
PUT    /api/v1/attendance/:id/regularize Admin attendance correction

GET    /api/v1/leaves/pending           Pending leave requests
GET    /api/v1/leaves/balance/:empId    Leave balances for employee
POST   /api/v1/leaves/apply             Apply for leave
PUT    /api/v1/leaves/:id/approve       Approve leave
PUT    /api/v1/leaves/:id/reject        Reject with reason

GET    /api/v1/tasks                    All tasks (paginated)
POST   /api/v1/tasks                    Create task
GET    /api/v1/tasks/:id                Get one task
PUT    /api/v1/tasks/:id                Update task
PUT    /api/v1/tasks/:id/status         Update task status
DELETE /api/v1/tasks/:id                Delete task

GET    /api/v1/visits                   All visits
POST   /api/v1/visits                   Create visit
PUT    /api/v1/visits/:id/check-in      Check in (start timer)
PUT    /api/v1/visits/:id/check-out     Check out (stop timer + notes)

GET    /api/v1/shifts                   All shifts with assignments
GET    /api/v1/shifts/me                My shifts (from JWT)
GET    /api/v1/shifts/employee/:id      Shifts for one employee
POST   /api/v1/shifts                   Create shift + assign employees
POST   /api/v1/shifts/:id/assign        Assign employees to existing shift
PUT    /api/v1/shifts/:id               Update shift
DELETE /api/v1/shifts/:id               Delete shift

GET    /api/v1/geofences                All active zones
POST   /api/v1/geofences                Create zone
POST   /api/v1/geofences/check-point    Check if lat/lng is inside any zone
PUT    /api/v1/geofences/:id            Update zone
DELETE /api/v1/geofences/:id            Delete zone

GET    /api/v1/payroll/payslips         List payslips
GET    /api/v1/payroll/salary/:empId    Get salary config
PUT    /api/v1/payroll/salary/:empId    Set salary config
POST   /api/v1/payroll/generate         Generate payslip (month + year)

GET    /api/v1/notifications            Company notifications (latest 50)
PUT    /api/v1/notifications/:id/read   Mark one read
PUT    /api/v1/notifications/mark-all-read  Mark all read
POST   /api/v1/notifications/push       Push a notification

GET    /api/v1/reports/attendance       Attendance report (month=YYYY-MM)
GET    /api/v1/reports/visits           Visit report (from, to)
GET    /api/v1/reports/leaves           Leave report (year)
GET    /api/v1/reports/payroll          Payroll summary (month, year)
GET    /api/v1/reports/tasks            Task completion report

GET    /api/v1/users                    All users in company
PUT    /api/v1/users/:id/role           Change user role
POST   /api/v1/users/transfer-admin     Transfer Super Admin role
```

## Architecture

```
Request → CORS → Helmet → Rate Limiter (100 req/min)
  → JWT Guard (validates token, attaches user to request)
  → Tenant Guard (injects companyId from JWT — clients cannot spoof it)
  → Roles Guard (RBAC — Super Admin > Manager > others)
  → Controller → Service → Supabase (service role key, bypasses RLS)
  → Response Interceptor (wraps in { success, data, timestamp })
  → Exception Filter (formats all errors as { success: false, ... })
```

Every query is scoped to `companyId` from the JWT payload — tenants can never access each other's data even if they manipulate the request body.

## Frontend Integration

In your `.env.local` (frontend):

```env
VITE_API_URL=http://localhost:4000/api/v1
```

The frontend `apiClient.ts` will automatically route all calls through the backend. Without `VITE_API_URL`, the frontend falls back to calling Supabase directly.

```typescript
import { apiSignIn, apiPunchIn, apiApplyLeave } from './lib/apiClient';

// Sign in
const { token, user } = await apiSignIn(email, password);

// Punch in
const record = await apiPunchIn('Office HQ', 'Operations');

// Apply leave
const leave = await apiApplyLeave({ startDate, endDate, reason, employeeId, employeeName });
```

## Deployment (Production)

```bash
# Build
npm run build

# With PM2 (recommended)
npm install -g pm2
pm2 start ecosystem.config.js --env production
pm2 save && pm2 startup

# Health check
curl http://localhost:4000/api/v1/auth/me   # returns 401 — backend is alive
```

## Database Setup

Run `PRODUCTION_SCHEMA.sql` in Supabase SQL Editor first, then optionally run `SUPERADMIN_CONSTRAINT.sql` to add database-level Super Admin protection.
