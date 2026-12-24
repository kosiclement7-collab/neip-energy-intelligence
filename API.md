
# NEIP API Documentation

Base URL:

https://neip-backend.vercel.app

## Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend health check |
| GET | /api/states | Retrieve Nigerian states and FCT |
| GET | /api/indicators | Retrieve energy indicators |
| GET | /api/projects | Retrieve energy projects |
| GET | /api/summary | Retrieve dashboard summary |

## Administrator Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/admin/login | Administrator login |
| POST | /api/admin/logout | Revoke administrator session |
| GET | /api/admin/verify | Verify administrator session |
| GET | /api/admin/check | Check administrator access |
| GET | /api/admin/upload-history | Retrieve dataset upload history |
| POST | /api/admin/upload | Upload a CSV dataset |

## Authentication

Protected endpoints require a valid Supabase access token.

Include the token in the request header:

Authorization: Bearer YOUR_ACCESS_TOKEN

## Dataset Upload

The upload endpoint accepts CSV files.

The dataset must contain the required columns:

- state_id
- dataset_id
- reporting_year
- Required synthetic energy indicator fields
- data_status

Additional upload metadata includes source name, reporting period, and source notes.

Uploads are validated before database insertion.

## Security

Administrative operations require authentication, administrator role verification, and an active server-side session.

The backend uses Supabase PostgreSQL for data storage.
