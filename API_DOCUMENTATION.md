# SmartLink Platform API Documentation

## Overview

The SmartLink Platform provides a comprehensive REST API for creating and managing smart links with advanced analytics and micro-expansions.

## Base URL
```
http://localhost:3000/api  (development)
https://your-domain.com/api  (production)
```

## Authentication
- Most endpoints support anonymous usage
- Optional user authentication for advanced features
- Rate limiting applied to all endpoints

## Core Endpoints

### Links

#### Create Link
```http
POST /api/links
Content-Type: application/json

{
  "target": "https://example.com",
  "targetType": "url" // optional: "url", "file", "text", "event"
}
```

**Response:**
```json
{
  "_id": "link_id",
  "slug": "abc123",
  "target": "https://example.com",
  "targetType": "url",
  "meta": {
    "title": "Example Website",
    "description": "An example website",
    "image": "https://example.com/image.jpg"
  },
  "qr": {
    "svgUrl": "data:image/svg+xml;base64,...",
    "pngUrl": "data:image/png;base64,..."
  },
  "shortUrl": "http://localhost:3000/r/abc123",
  "suggestedExpansions": ["feedback-gate", "mini-campaign"],
  "detectedType": "article",
  "status": "active",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### List Links
```http
GET /api/links?page=1&limit=10
```

**Response:**
```json
{
  "links": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

#### Link Redirect
```http
GET /r/{slug}
```
Redirects to target URL with analytics tracking.

### Analytics

#### Get Link Analytics
```http
GET /api/analytics/{slug}?range=7d
```

**Query Parameters:**
- `range`: Time range (`24h`, `7d`, `30d`, `90d`, `1y`)

**Response:**
```json
{
  "analytics": {
    "totalClicks": 150,
    "uniqueClicks": 89,
    "clicksByCountry": {
      "US": 45,
      "BD": 32,
      "UK": 18
    },
    "clicksByDevice": {
      "mobile": 78,
      "desktop": 65,
      "tablet": 7
    },
    "clicksByHour": {
      "0": 5,
      "1": 3,
      // ... 24 hours
    },
    "clicksByDate": {
      "2024-01-01": 25,
      "2024-01-02": 30
    },
    "averageLatency": 245,
    "topReferrers": {
      "google.com": 35,
      "facebook.com": 28,
      "Direct": 87
    }
  },
  "link": {
    "slug": "abc123",
    "target": "https://example.com",
    "title": "Example Website",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Feedback

#### Submit Feedback
```http
POST /api/feedback
Content-Type: application/json

{
  "linkId": "link_id", // or use "slug": "abc123"
  "vote": "up", // "up" or "down"
  "note": "This was very helpful!", // optional
  "context": {
    "country": "US",
    "device": "mobile",
    "sessionId": "session_123"
  }
}
```

**Response:**
```json
{
  "success": true,
  "feedbackId": "feedback_id"
}
```

#### Get Feedback Summary
```http
GET /api/feedback?linkId=link_id
```

**Response:**
```json
{
  "summary": {
    "total": 45,
    "upVotes": 38,
    "downVotes": 7,
    "helpfulPercentage": 84
  },
  "feedback": [
    {
      "vote": "up",
      "note": "Very helpful content",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "context": {
        "geo": { "country": "US" },
        "device": { "type": "mobile" }
      }
    }
  ]
}
```

### Events

#### Create Event RSVP
```http
POST /api/events/rsvp
Content-Type: application/json

{
  "eventId": "event_id",
  "attendee": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890", // optional
    "customFields": {
      "dietary": "vegetarian",
      "company": "Acme Corp"
    }
  },
  "sourceLinkId": "link_id"
}
```

**Response:**
```json
{
  "success": true,
  "rsvpId": "rsvp_id",
  "status": "going", // "going" or "waitlist"
  "approvalStatus": "approved", // "approved", "pending", "rejected"
  "event": {
    "title": "Tech Conference 2024",
    "startDateTime": "2024-06-15T09:00:00.000Z",
    "location": {
      "type": "physical",
      "address": "123 Main St, City"
    }
  },
  "calendar": {
    "title": "Tech Conference 2024",
    "start": "2024-06-15T09:00:00.000Z",
    "end": "2024-06-15T17:00:00.000Z",
    "description": "Annual tech conference",
    "location": "123 Main St, City"
  }
}
```

#### Get Event RSVPs
```http
GET /api/events/rsvp?eventId=event_id
```

**Response:**
```json
{
  "event": {
    "title": "Tech Conference 2024",
    "capacity": 100,
    "startDateTime": "2024-06-15T09:00:00.000Z"
  },
  "summary": {
    "total": 75,
    "going": 68,
    "waitlist": 7,
    "pending": 2
  },
  "rsvps": [
    {
      "attendee": {
        "name": "John Doe",
        "email": "john@example.com"
      },
      "status": "going",
      "approvalStatus": "approved",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| Link Creation | 10 requests | 1 minute |
| Redirects | 100 requests | 1 minute |
| Feedback | 10 requests | 1 minute |
| RSVP | 5 requests | 1 minute |
| Analytics | 30 requests | 1 minute |

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message",
  "details": "Additional details (development only)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `429` - Rate Limited
- `500` - Internal Server Error

## Webhook Events (Future)

The platform is designed to support webhooks for:
- Link clicks
- RSVP submissions
- Feedback received
- Link expiry events

## SDK Examples

### JavaScript/Node.js
```javascript
// Create a smart link
const response = await fetch('/api/links', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    target: 'https://example.com'
  })
});

const link = await response.json();
console.log(`Short URL: ${link.shortUrl}`);
```

### cURL
```bash
# Create link
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"target": "https://example.com"}'

# Get analytics
curl "http://localhost:3000/api/analytics/abc123?range=7d"
```

## Mini-Page URLs

When expansions are enabled, users may be redirected to mini-pages:
- `/mini/{slug}` - Interactive mini-page
- `/r/{slug}` - Direct redirect (default)

The redirect handler determines the appropriate action based on enabled expansions and context.

## Context Headers

The platform uses these headers for context-aware features:
- `x-device-type` - Device type (mobile/tablet/desktop)
- `x-geo-country` - Country code
- `x-hour` - Current UTC hour

These are set by the edge middleware and used for:
- Device-specific redirects
- Geographic routing
- Time-based rules
- Analytics segmentation

---

For more information, see the [Implementation Guide](./IMPLEMENTATION_COMPLETE.md).