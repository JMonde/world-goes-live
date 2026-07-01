# World Activity Layer

Real-time, location-based platform aggregating live human activity worldwide onto a unified map interface.

**Core Innovation:** Aggregates multiple content sources + AI-generated "Hotspots" — clustering thousands of uploads into real-time activity summaries.

**Stack:** Next.js 15 · React 19 · Supabase · PostgreSQL/PostGIS · Mapbox · Tailwind v4

```
┌──────────────────────────────────────────────────┐
│  Client (Next.js SSR + Mapbox GL)               │
├──────────────────────────────────────────────────┤
│  Route Handlers (src/app/api/)                   │
├──────────┬───────────┬───────────┬───────────────┤
│ Auth     │ Hotspots  │ Content   │ Moderation    │
├──────────┴───────────┴───────────┴───────────────┤
│  Supabase (PostgreSQL/PostGIS + Auth + Storage)  │
├──────────────────────────────────────────────────┤
│  External: S3 · Kafka · YouTube/Twitch APIs      │
└──────────────────────────────────────────────────┘
```

## Quick Start

```bash
npm install
cp .env.example .env.local  # fill in your keys
npm run dev
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home (full-screen map)
│   ├── layout.tsx            # Root layout
│   ├── providers.tsx         # QueryClient + Auth + Toasts
│   ├── hotspot/[id]/         # Hotspot detail page
│   ├── explore/              # Trending hotspots list
│   ├── creator/              # Creator dashboard
│   ├── admin/                # Admin panel + moderation
│   ├── connect/login/        # Sign in
│   ├── connect/signup/       # Sign up
│   ├── profile/              # User profile
│   ├── auth/callback/        # OAuth callback
│   └── api/                  # All API routes
│       ├── auth/             # register, login, me
│       ├── hotspots/         # nearby, [id], content
│       ├── content/          # upload-url, submit, report
│       ├── trending/         # global
│       ├── locations/        # search, save
│       ├── feed/             # recommended
│       ├── admin/moderation/ # queue, review
│       └── webhook/stripe/   # payments
├── components/               # MapView, Navbar, etc.
├── contexts/AuthContext.tsx  # Auth state
├── hooks/                    # useHotspots, useWebSocket
├── lib/                      # supabase, api, utils, constants
└── types/                    # TypeScript types
```

## Key Features

| Feature | Description |
|---------|-------------|
| Live Map | Interactive world map with activity hotspots |
| Hotspot Clustering | DBSCAN-based spatial clustering |
| Activity Score | 0-100 metric from content density + recency |
| AI Summaries | LLM-generated location summaries |
| Content Aggregation | YouTube, Twitch, TikTok, user uploads |
| Real-time Updates | WebSocket push on hotspot changes |
| Content Moderation | AI + human review pipeline |

## Database (Supabase/PostgreSQL + PostGIS)

- `users` - Profiles extending `auth.users`
- `content_items` - All media with geo and metadata
- `hotspots` - AI-clustered activity zones
- `hotspot_content` - Many-to-many bridge
- `saved_locations` - User bookmarks with alerts
- `moderation_queue` - Review pipeline

## API (Next.js Route Handlers)

All routes in `src/app/api/`. Key endpoints:

| Endpoint | Description |
|----------|-------------|
| `GET /api/hotspots/nearby?lat=&lng=&radius=` | Hotspots within radius |
| `GET /api/hotspots/:id` | Hotspot detail |
| `GET /api/hotspots/:id/content` | Paginated content |
| `POST /api/content` | Submit user upload |
| `GET /api/trending/global` | Top hotspots worldwide |
| `POST /api/auth/register` | Create account |

## Architecture Decisions

- **Next.js App Router** — SSR for SEO, API routes for backend
- **Supabase** — Auth, database, RLS, real-time subscriptions
- **PostGIS** — Geo queries, spatial indexing, proximity search
- **Mapbox GL** — Map rendering, heatmap overlays
- **Tailwind v4** — Utility-first CSS with `@theme` tokens

## Build & Deploy

```bash
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint check
```

Deploy to Vercel with environment variables from `.env.example`.
