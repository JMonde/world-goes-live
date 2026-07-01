# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐           │
│  │ React Native │  │    Web      │  │   API       │           │
│  │    (iOS)     │  │   (React)   │  │  Gateway    │           │
│  └─────────────┘  └─────────────┘  └─────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY (Kong)                        │
│            Rate Limiting · Auth · Routing · Caching            │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Aggregation  │   │   Hotspot     │   │   User &      │
│   Service     │   │   Service     │   │   Content     │
│               │   │               │   │   Service     │
└───────────────┘   └───────────────┘   └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  EVENT STREAMING (Apache Kafka)                │
│  Topics: raw-events · geo-tagged · processed · notifications   │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  AI Pipeline  │   │  Moderation   │   │  Analytics    │
│  (ML Flow)    │   │  (AI + Human) │   │  (Spark)      │
└───────────────┘   └───────────────┘   └───────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA LAYER (Multi-DB)                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │PostgreSQL│ │Timescale │ │Elastic-  │ │  Redis   │        │
│  │ (PostGIS)│ │  (TSDB)  │ │ search   │ │ (Cache)  │        │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   CDN / STORAGE (CloudFront + S3)              │
│              Video · Images · Thumbnails · Assets              │
└─────────────────────────────────────────────────────────────────┘
```

## Service Descriptions

| Service | Responsibility | Tech Stack |
|---------|---------------|------------|
| API Gateway | Auth, routing, rate limiting | Kong / Traefik |
| User Service | Profiles, authentication, preferences | Node.js / Fastify |
| Content Ingestion | Receive uploads + 3rd-party APIs | Python (FastAPI) |
| Aggregation Service | Pull from YouTube, Twitch, TikTok, etc. | Python + Celery |
| Geolocation Service | Infer location from unstructured content | Python + TensorFlow |
| Hotspot Service | Run clustering algorithm, maintain hotspots | Go |
| AI Summary Service | Generate text summaries via LLM | Python + Mistral/OpenAI |
| Moderation Service | AI + human queue for content filtering | Python + AWS Rekognition |
| Notification Service | Push notifications, email alerts | Node.js + Firebase |
| Search Service | Full-text and location search | Elasticsearch |
| Analytics Service | Usage metrics, business intelligence | Apache Spark + Redshift |
| Recommendation Service | Personalized content feed | Python + TensorFlow |

## Multi-Region Deployment

```
                    ┌─────────────────────┐
                    │  Route 53 (GeoDNS)  │
                    └──────────┬──────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  us-east-1      │  │  eu-west-1      │  │  ap-southeast-1 │
│  (Primary)      │  │  (Replica)      │  │  (Replica)      │
│  ┌───────────┐  │  │  ┌───────────┐  │  │  ┌───────────┐  │
│  │ RDS Master│  │  │  │ RDS Read  │  │  │  │ RDS Read  │  │
│  │ Kafka     │  │  │  │ Replica   │  │  │  │ Replica   │  │
│  │ EKS       │  │  │  │ EKS (DR)  │  │  │  │ EKS (DR)  │  │
│  └───────────┘  │  │  └───────────┘  │  │  └───────────┘  │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## Data Flow (Content Upload)

1. Client uploads media to S3 via presigned URL
2. Metadata sent to Content Ingestion Service
3. Event published to Kafka `raw-content.ingest`
4. AI Pipeline enriches: geocode → landmark → sentiment → safety
5. Enriched event published to `geo.enriched`
6. Hotspot Service consumes, runs DBSCAN clustering
7. Approved content published to `moderation.approved`
8. Hotspot updated, published to `hotspot.update`
9. Real-time update pushed via WebSocket to subscribed clients
