export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: GeoPoint | null;
  is_verified: boolean;
  is_creator: boolean;
  role: 'user' | 'creator' | 'moderator' | 'admin';
  preferences: Record<string, unknown>;
  created_at: string;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface ContentItem {
  id: string;
  source_type: 'youtube' | 'twitch' | 'tiktok' | 'user_photo' | 'user_video' | 'twitter' | 'reddit' | 'flickr';
  external_id: string | null;
  user_id: string | null;
  user?: Pick<User, 'id' | 'username' | 'avatar_url'>;
  title: string;
  description: string;
  media_url: string;
  thumbnail_url: string | null;
  geolocation: GeoPoint;
  geo_confidence: number;
  location_name: string | null;
  timestamp: string;
  is_live: boolean;
  duration_seconds: number | null;
  view_count: number;
  like_count: number;
  comment_count: number;
  mood_score: number | null;
  is_approved: boolean;
}

export interface Hotspot {
  id: string;
  geo_center: GeoPoint;
  geo_polygon: [[number, number][]] | null;
  activity_score: number;
  media_count: number;
  live_stream_count: number;
  summary_text: string | null;
  summary_generated_at: string | null;
  mood_label: string | null;
  trending_hashtags: string[];
  representative_thumbnail: string | null;
  updated_at: string;
  expires_at: string | null;
}

export interface HotspotDetail extends Hotspot {
  top_content: ContentItem[];
}

export interface HotspotContent {
  hotspot_id: string;
  content_id: string;
  relevance_score: number;
}

export interface SavedLocation {
  id: string;
  user_id: string;
  name: string;
  geo_point: GeoPoint;
  radius_meters: number;
  alert_threshold: number;
}

export interface ActivityHistory {
  time: string;
  tile_id: string;
  activity_score: number;
  media_count: number;
  livestream_count: number;
}

export interface ContentUpload {
  s3_key: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  source_type: 'user_photo' | 'user_video';
  is_live: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
  details?: unknown;
}

export type TimeRange = '10m' | '1h' | '24h' | '7d';
export type ContentTypeFilter = 'live' | 'video' | 'photo' | 'text';
export type MoodLabel = 'excited' | 'peaceful' | 'chaotic' | 'sad' | 'neutral';
