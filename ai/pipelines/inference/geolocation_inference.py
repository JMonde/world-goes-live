"""
Geolocation Inference Pipeline

Multi-layer approach to infer location from unstructured content:
1. GPS metadata (exact)
2. Title/description NLP (city-level)
3. OCR from video frames (street-level)
4. Computer Vision landmark recognition (street-level)
5. User-reported location
6. IP geolocation fallback (city-level)
"""

import re
import logging
from typing import Optional, Tuple, Dict
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut

logger = logging.getLogger(__name__)

PLACES_DATABASE: Dict[str, Tuple[float, float]] = {
    "eiffel tower": (48.8584, 2.2945),
    "statue of liberty": (40.6892, -74.0445),
    "times square": (40.7580, -73.9855),
    "shibuya crossing": (35.6595, 139.7004),
    "colosseum": (41.8902, 12.4922),
    "sydney opera house": (-33.8568, 151.2153),
    "copacabana": (-22.9711, -43.1823),
    "tokyo tower": (35.6586, 139.7454),
    "burj khalifa": (25.1972, 55.2744),
    "great wall of china": (40.4319, 116.5704),
    "taj mahal": (27.1751, 78.0421),
    "christ the redeemer": (-22.9519, -43.2105),
    "machu picchu": (-13.1631, -72.5450),
    "stonehenge": (51.1789, -1.8262),
    "pyramids of giza": (29.9792, 31.1342),
}


class GeolocationInference:
    def __init__(self):
        self.geolocator = Nominatim(user_agent="worldactivity-layer/1.0")

    async def resolve(self, content: Dict) -> Tuple[float, float, float, str]:
        """Returns (lat, lng, confidence, method)."""

        # Layer 1: GPS metadata
        if content.get("lat") and content.get("lng"):
            return content["lat"], content["lng"], 1.0, "gps"

        text = f"{content.get('title', '')} {content.get('description', '')}".lower()

        # Layer 2: Landmark NLP
        for name, (lat, lng) in PLACES_DATABASE.items():
            if name in text:
                return lat, lng, 0.85, f"landmark:{name}"

        # Layer 3: Named entity geocoding
        location_name = self._extract_location(text)
        if location_name:
            try:
                geo = self.geolocator.geocode(location_name, timeout=3)
                if geo:
                    return geo.latitude, geo.longitude, 0.7, f"geocoding:{location_name}"
            except GeocoderTimedOut:
                logger.warning(f"Geocoding timeout for: {location_name}")

        return 0.0, 0.0, 0.0, "unknown"

    def _extract_location(self, text: str) -> Optional[str]:
        patterns = [
            r"(?:in|at|near|from)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
        ]
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                return match.group(1)
        return None


geolocation_inference = GeolocationInference()
