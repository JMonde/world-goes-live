# Database Schema

## PostgreSQL + PostGIS (Core Data)

### Table: `users`

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    bio TEXT,
    location GEOGRAPHY(POINT),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_verified BOOLEAN DEFAULT FALSE,
    is_creator BOOLEAN DEFAULT FALSE,
    preferences JSONB DEFAULT '{}'
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_location ON users USING GIST(location);
```

### Table: `content_items`

```sql
CREATE TABLE content_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type VARCHAR(20) NOT NULL
        CHECK (source_type IN ('youtube','twitch','tiktok','user_photo','user_video','twitter','reddit','flickr')),
    external_id VARCHAR(255),
    user_id UUID REFERENCES users(id),
    title TEXT,
    description TEXT,
    media_url TEXT NOT NULL,
    thumbnail_url TEXT,
    geolocation GEOGRAPHY(POINT) NOT NULL,
    geo_confidence FLOAT DEFAULT 1.0 CHECK (geo_confidence BETWEEN 0 AND 1),
    location_name TEXT,
    timestamp TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_live BOOLEAN DEFAULT FALSE,
    duration_seconds INT,
    view_count BIGINT DEFAULT 0,
    like_count BIGINT DEFAULT 0,
    comment_count BIGINT DEFAULT 0,
    mood_score FLOAT,
    activity_score FLOAT,
    is_approved BOOLEAN DEFAULT FALSE,
    is_hidden BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_content_source ON content_items(source_type);
CREATE INDEX idx_content_geo ON content_items USING GIST(geolocation);
CREATE INDEX idx_content_timestamp ON content_items(timestamp DESC);
CREATE INDEX idx_content_live ON content_items(is_live) WHERE is_live = TRUE;
CREATE INDEX idx_content_approved ON content_items(is_approved) WHERE is_approved = TRUE;
```

### Table: `hotspots`

```sql
CREATE TABLE hotspots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    geo_center GEOGRAPHY(POINT) NOT NULL,
    geo_polygon GEOGRAPHY(POLYGON),
    activity_score FLOAT DEFAULT 0,
    media_count INT DEFAULT 0,
    live_stream_count INT DEFAULT 0,
    summary_text TEXT,
    summary_generated_at TIMESTAMPTZ,
    mood_label VARCHAR(20),
    trending_hashtags TEXT[] DEFAULT '{}',
    representative_thumbnail TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

CREATE INDEX idx_hotspots_center ON hotspots USING GIST(geo_center);
CREATE INDEX idx_hotspots_score ON hotspots(activity_score DESC);
CREATE INDEX idx_hotspots_expires ON hotspots(expires_at) WHERE expires_at IS NOT NULL;
```

### Table: `hotspot_content`

```sql
CREATE TABLE hotspot_content (
    hotspot_id UUID REFERENCES hotspots(id) ON DELETE CASCADE,
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    relevance_score FLOAT DEFAULT 1.0,
    PRIMARY KEY (hotspot_id, content_id)
);

CREATE INDEX idx_hotspot_content_hotspot ON hotspot_content(hotspot_id);
CREATE INDEX idx_hotspot_content_content ON hotspot_content(content_id);
```

### Table: `saved_locations`

```sql
CREATE TABLE saved_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    geo_point GEOGRAPHY(POINT) NOT NULL,
    radius_meters INT DEFAULT 500,
    alert_threshold INT DEFAULT 50,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_saved_locations_user ON saved_locations(user_id);
CREATE INDEX idx_saved_locations_geo ON saved_locations USING GIST(geo_point);
```

## TimescaleDB (Time-Series)

### Table: `activity_history`

```sql
CREATE TABLE activity_history (
    time TIMESTAMPTZ NOT NULL,
    tile_id VARCHAR(50) NOT NULL,
    activity_score FLOAT,
    media_count INT,
    livestream_count INT
);

SELECT create_hypertable('activity_history', 'time', chunk_time_interval => INTERVAL '1 day');

CREATE INDEX idx_activity_tile ON activity_history(tile_id, time DESC);
```

### Table: `content_events`

```sql
CREATE TABLE content_events (
    time TIMESTAMPTZ NOT NULL,
    content_id UUID,
    event_type VARCHAR(20),
    source_type VARCHAR(20),
    tile_id VARCHAR(50)
);

SELECT create_hypertable('content_events', 'time', chunk_time_interval => INTERVAL '1 day');
```

## Elasticsearch Indices

```
content_items → full-text search on title, description, tags
hotspots      → geo-shape search, activity score range
users         → username, display_name search
```

## Redis Cache Keys

| Key | Value | TTL |
|-----|-------|-----|
| `hotspot:{id}` | Hotspot detail JSON | 2 min |
| `tile:{geohash}:activity` | Activity score | 30s |
| `user:{id}:feed` | Recommended content | 5 min |
| `session:{id}` | User session | 24h |
| `rate_limit:{ip}` | Request counter | 1 min |

## Kafka Topics

| Topic | Partitions | Retention | Description |
|-------|-----------|-----------|-------------|
| `raw-content.ingest` | 12 | 7d | All incoming content |
| `geo.enriched` | 12 | 7d | After geolocation inference |
| `ai.summary` | 6 | 3d | Trigger AI summary generation |
| `moderation.queue` | 6 | 7d | Content awaiting moderation |
| `moderation.approved` | 6 | 7d | Approved content |
| `moderation.rejected` | 6 | 7d | Rejected content |
| `hotspot.update` | 6 | 1d | Trigger hotspot recalculation |
| `notifications.outbound` | 4 | 1d | Push notification queue |
| `analytics.raw` | 12 | 30d | All events for analytics |
| `user.activity` | 12 | 30d | User interaction events |
