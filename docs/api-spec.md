# API Specification

## REST Endpoints

### Authentication

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/auth/register` | POST | User registration | No |
| `/v1/auth/login` | POST | Login → JWT | No |
| `/v1/auth/refresh` | POST | Refresh access token | Refresh Token |
| `/v1/auth/logout` | POST | Invalidate session | Yes |

### Users

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/users/me` | GET | Get current profile | Yes |
| `/v1/users/me` | PUT | Update profile | Yes |
| `/v1/users/me/preferences` | PUT | Update preferences | Yes |
| `/v1/users/{id}` | GET | Get public profile | No |

### Hotspots

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/hotspots/nearby` | GET | Hotspots within radius | No |
| `/v1/hotspots/{id}` | GET | Hotspot detail with content | No |
| `/v1/hotspots/{id}/content` | GET | Paginated content in hotspot | No |
| `/v1/hotspots/{id}/analytics` | GET | Historical activity data | No |

### Content

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/content/upload-url` | POST | Get presigned S3 URL | Yes |
| `/v1/content` | POST | Submit content metadata | Yes |
| `/v1/content/{id}` | GET | Get single content item | No |
| `/v1/content/{id}` | DELETE | Delete own content | Yes |
| `/v1/content/{id}/report` | POST | Report content | Yes |
| `/v1/content/{id}/like` | POST | Like content | Yes |

### Locations

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/locations/search` | GET | Location autocomplete | No |
| `/v1/locations/save` | POST | Save location for alerts | Yes |
| `/v1/locations/saved` | GET | List saved locations | Yes |
| `/v1/locations/saved/{id}` | DELETE | Remove saved location | Yes |

### Feed & Trending

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/feed/recommended` | GET | Personalized feed | Yes |
| `/v1/trending/global` | GET | Global trending hotspots | No |
| `/v1/trending/hashtags` | GET | Trending hashtags globally | No |

### Admin

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/admin/moderation/queue` | GET | Get moderation queue | Admin |
| `/v1/admin/moderation/review` | POST | Review content item | Admin |
| `/v1/admin/users/{id}` | PUT | Update user status | Admin |
| `/v1/admin/analytics/summary` | GET | Platform analytics | Admin |

## Query Parameters for `/v1/hotspots/nearby`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `lat` | float | — | Latitude center |
| `lng` | float | — | Longitude center |
| `radius` | int | 5000 | Radius in meters |
| `min_score` | int | 0 | Minimum activity score |
| `limit` | int | 20 | Max results |
| `offset` | int | 0 | Pagination offset |
| `time_range` | string | `1h` | `10m`, `1h`, `24h`, `7d` |
| `content_types` | string | — | Comma-separated: `live,video,photo,text` |

## Response Formats

### Hotspot Object

```json
{
  "id": "uuid",
  "geo_center": { "lat": 40.7580, "lng": -73.9855 },
  "activity_score": 87,
  "media_count": 142,
  "live_stream_count": 12,
  "summary_text": "Thousands gather at Times Square for NYE celebration. 12 livestreams active. Crowd density high.",
  "mood_label": "excited",
  "trending_hashtags": ["#NYE2025", "#TimesSquare", "#2025"],
  "representative_thumbnail": "https://cdn.example.com/thumb.jpg",
  "updated_at": "2025-01-01T00:00:00Z"
}
```

### Content Object

```json
{
  "id": "uuid",
  "source_type": "youtube",
  "title": "NYE Live from Times Square",
  "description": "Live stream of the ball drop",
  "thumbnail_url": "https://img.youtube.com/vi/xxx/default.jpg",
  "media_url": "https://www.youtube.com/watch?v=xxx",
  "geolocation": { "lat": 40.7580, "lng": -73.9855 },
  "location_name": "Times Square, NYC",
  "timestamp": "2025-01-01T00:00:00Z",
  "is_live": true,
  "view_count": 150000,
  "like_count": 12000,
  "user": { "username": "nyclive", "avatar_url": "..." }
}
```

## WebSocket Events

**Connection:** `wss://api.worldactivitylayer.com/v1/ws?token={JWT}`

### Client → Server

```json
{ "event": "subscribe_hotspot", "hotspot_id": "abc-123" }
{ "event": "subscribe_tile", "geohash": "u4d8e" }
{ "event": "unsubscribe", "subscription_id": "xyz" }
{ "event": "ping" }
```

### Server → Client

```json
{ "event": "hotspot_update", "data": { "hotspot_id": "abc-123", "activity_score": 87, "new_content": [...] } }
{ "event": "new_content", "data": { "hotspot_id": "abc-123", "content": {...} } }
{ "event": "alert", "data": { "message": "Activity spike in Rio Carnival!", "hotspot_id": "abc-123" } }
{ "event": "pong" }
```

## Webhooks

| Webhook | Trigger | Payload |
|---------|---------|---------|
| `content.created` | New content approved | `{ content_id, hotspot_id, geo, media_url }` |
| `hotspot.updated` | Activity score changes | `{ hotspot_id, activity_score, summary }` |
| `alert.threshold` | Activity exceeds saved threshold | `{ user_id, location, score }` |
