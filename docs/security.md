# Security Architecture

## Authentication & Authorization

| Token | TTL | Storage | Purpose |
|-------|-----|---------|---------|
| Access Token | 15 min | Memory (client) | API requests |
| Refresh Token | 7 days | HttpOnly Secure Cookie | Get new access token |

**OAuth Providers:** Google, Apple, Facebook

### Roles

| Role | Permissions |
|------|-------------|
| `user` | View hotspots, upload content |
| `creator` | Livestream, access analytics dashboard |
| `moderator` | Review content, manage reports, suspend users |
| `admin` | Full system access, user management, config |

## API Security

| Layer | Protection |
|-------|-----------|
| Transport | TLS 1.3 (HTTPS mandatory) |
| Rate Limiting | 100 req/min unauthenticated, 1000 req/min authenticated |
| Input Validation | Joi/Zod schema validation on all endpoints |
| SQL Injection | Parameterized queries via ORM |
| XSS | CSP headers, React auto-escaping |
| CSRF | SameSite=Strict cookies, CSRF tokens |
| CORS | Whitelist of allowed origins |

## Data Encryption

| Data Type | Encryption |
|-----------|-----------|
| At rest (DB) | AES-256 (RDS encryption) |
| At rest (S3) | SSE-S3 |
| Passwords | bcrypt (cost factor 12) |
| PII | Field-level encryption via AWS KMS |
| Media | CloudFront signed URLs for private content |

## Compliance

- **GDPR:** Data export, right to erasure, right to portability, consent management
- **CCPA:** Opt-out of data sale, disclosure of collected data
- **COPPA:** Age verification, restrict under 13

## Incident Response

1. Detection (monitoring alerts, user reports)
2. Containment (block affected service, revoke keys)
3. Eradication (patch vulnerability, rotate credentials)
4. Recovery (restore from backup, verify)
5. Post-mortem (document, improve)

Quarterly penetration testing. Bug bounty via HackerOne (Year 2+).
