
# NEIP System Architecture

## 1. Architecture Overview

NEIP uses a three-layer architecture:

1. Presentation Layer — React frontend.
2. Application Layer — Node.js and Express backend.
3. Data Layer — Supabase PostgreSQL database.

## 2. System Flow

```mermaid
flowchart TD
    A[Public User / Administrator] --> B[React Dashboard]
    B --> C[Leaflet Map and Charts]
    B --> D[Node.js Express API]
    D --> E[Supabase Authentication]
    D --> F[Supabase PostgreSQL]
    F --> G[States and Energy Indicators]
    F --> H[Energy Projects]
    F --> I[Upload Audit History]
    E --> J[Administrator Role Verification]
    J --> K[Protected Admin Operations]
```

## 3. Public API

- GET /api/health
- GET /api/states
- GET /api/indicators
- GET /api/projects
- GET /api/summary

## 4. Administrative API

- POST /api/admin/login
- POST /api/admin/logout
- GET /api/admin/verify
- GET /api/admin/check
- GET /api/admin/upload-history
- POST /api/admin/upload

Administrative endpoints require appropriate authentication and authorisation.

## 5. Database

The platform uses Supabase PostgreSQL to store state information, energy indicators, projects, administrator roles, administrator sessions, and dataset upload history.

## 6. Security Flow

Administrator requests pass through authentication, role verification, and active-session validation before protected operations are permitted.
