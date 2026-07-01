"""
Hotspot Detection & Clustering Algorithm

Input: All geotagged content with timestamps
Algorithm: DBSCAN clustering (epsilon=500m) + temporal weighting
Output: Activity score (0-100), hotspot polygons
"""

import numpy as np
from sklearn.cluster import DBSCAN
from geopy.distance import geodesic
from datetime import datetime, timedelta
from typing import List, Dict, Tuple


def calculate_activity_score(
    media_count: int,
    live_stream_count: int,
    recent_30min_count: int,
    max_media: int = 100,
    max_live: int = 20,
    max_recent: int = 50,
) -> float:
    score = (
        0.4 * (media_count / max_media)
        + 0.3 * (live_stream_count / max_live)
        + 0.3 * (recent_30min_count / max_recent)
    )
    return min(round(score * 100, 1), 100.0)


def cluster_hotspots(
    points: List[Dict],
    eps_meters: float = 500.0,
    min_samples: int = 5,
) -> List[Dict]:
    """Cluster geotagged points into hotspots using DBSCAN."""
    if len(points) < min_samples:
        return []

    coords = np.radians([(p["lat"], p["lng"]) for p in points])

    def haversine_dist(x, y):
        dlat = x[0] - y[0]
        dlng = x[1] - y[1]
        a = np.sin(dlat / 2) ** 2 + np.cos(x[0]) * np.cos(y[0]) * np.sin(dlng / 2) ** 2
        c = 2 * np.arcsin(np.sqrt(a))
        return 6371000 * c

    clustering = DBSCAN(eps=eps_meters / 6371000, min_samples=min_samples, metric=haversine_dist)
    labels = clustering.fit_predict(coords)

    hotspots = []
    for label in set(labels):
        if label == -1:
            continue
        cluster_points = [p for p, l in zip(points, labels) if l == label]

        center_lat = np.mean([p["lat"] for p in cluster_points])
        center_lng = np.mean([p["lng"] for p in cluster_points])

        now = datetime.utcnow()
        recent = sum(1 for p in cluster_points if (now - p.get("timestamp", now)).total_seconds() < 1800)
        live = sum(1 for p in cluster_points if p.get("is_live", False))

        score = calculate_activity_score(
            media_count=len(cluster_points),
            live_stream_count=live,
            recent_30min_count=recent,
        )

        hotspots.append({
            "center_lat": center_lat,
            "center_lng": center_lng,
            "activity_score": score,
            "media_count": len(cluster_points),
            "live_stream_count": live,
            "point_ids": [p.get("id") for p in cluster_points],
        })

    return sorted(hotspots, key=lambda h: h["activity_score"], reverse=True)


def calculate_hotspot_priority(
    activity_score: float,
    age_minutes: float,
    total_engagement: float,
    growth_rate: float,
) -> float:
    priority = (
        0.5 * (activity_score / 100)
        + 0.2 * (1 - min(age_minutes / 120, 1))
        + 0.15 * total_engagement
        + 0.15 * (1.5 if growth_rate > 0.2 else 1.0)
    )
    return min(priority, 1.0)
