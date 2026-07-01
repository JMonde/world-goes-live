# Deployment Guide

## Prerequisites

- Node.js 20+
- Supabase project (database + auth)
- Mapbox token
- AWS account (for S3 media storage)

## Local Development

```bash
# Install
npm install

# Copy env
cp .env.example .env.local

# Fill in your .env.local:
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# SUPABASE_SERVICE_ROLE_KEY=
# NEXT_PUBLIC_MAPBOX_TOKEN=

# Run
npm run dev
```

## Database

Run migrations against your Supabase project:
```bash
# Copy supabase/migrations SQL and execute in Supabase SQL editor
```

## Production Build

```bash
npm run build
npm start
```

## Deployment (Vercel)

1. Connect repo to Vercel
2. Set environment variables (from `.env.example`)
3. Deploy

## Architecture

```
┌─ Client (Next.js SSR) ─────────────────────────┐
│  Map (Mapbox GL)  ·  Pages  ·  Components       │
├─────────────────── API Layer ───────────────────┤
│  Next.js Route Handlers (src/app/api/)          │
├─────────────────── Supabase ────────────────────┤
│  Auth · PostgreSQL/PostGIS · Storage · Realtime │
├─────────────────── External ────────────────────┤
│  S3 (media) · Mapbox · Kafka (event stream)     │
└─────────────────────────────────────────────────┘
```

## CI/CD

Push to `main` → Vercel auto-deploys.
