# API Reference Card

## Quick API Reference

### POST /start-interview

**Purpose**: Initialize an interview session

**URL**: `http://localhost:5000/start-interview`

**Method**: `POST`

**Request Headers**:
```
Content-Type: application/json
```

**Request Body** (optional):
```json
{
  "roomName": "interview-room-123",
  "userName": "candidate"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "roomName": "interview-room-123",
  "userToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userIdentity": "candidate",
  "agentIdentity": "ai_interviewer",
  "liveKitUrl": "wss://realtime-digital-learning-yxos5etj.livekit.cloud",
  "conversationId": "conv_abc123"
}
```

**Error Response** (500 Internal Server Error):
```json
{
  "error": "Failed to start Tavus conversation",
  "details": "Tavus API error message"
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:5000/start-interview \
  -H "Content-Type: application/json" \
  -d '{
    "roomName": "interview-123",
    "userName": "john_doe"
  }'
```

**JavaScript/Fetch Example**:
```javascript
const response = await fetch('http://localhost:5000/start-interview', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    roomName: 'interview-123',
    userName: 'john_doe',
  }),
});

const data = await response.json();
console.log(data.userToken); // Use this token in React component
```

**Python/Requests Example**:
```python
import requests

url = 'http://localhost:5000/start-interview'
payload = {
    'roomName': 'interview-123',
    'userName': 'john_doe'
}
response = requests.post(url, json=payload)
data = response.json()
print(data['userToken'])
```

---

### GET /health

**Purpose**: Check if server is running

**URL**: `http://localhost:5000/health`

**Method**: `GET`

**Response** (200 OK):
```json
{
  "status": "ok",
  "message": "LiveKit-Tavus Bridge is running"
}
```

**cURL Example**:
```bash
curl http://localhost:5000/health
```

**Use Case**: Monitoring, health checks, startup verification

---

## React Component API

### AIInterviewComponent Props

```jsx
<AIInterviewComponent
  serverUrl="http://localhost:5000"          // Backend URL
  onInterviewStart={(data) => {}}            // Callback on start
  onInterviewEnd={() => {}}                  // Callback on end
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `serverUrl` | string | ❌ | `http://localhost:5000` | Backend server URL |
| `onInterviewStart` | function | ❌ | - | Fired when interview starts, receives response data |
| `onInterviewEnd` | function | ❌ | - | Fired when interview ends |

### Component Events

```javascript
// When interview starts
onInterviewStart((data) => {
  console.log('Interview started');
  console.log(data.roomName);           // "interview-123"
  console.log(data.userToken);          // JWT token
  console.log(data.conversationId);     // Tavus conversation ID
});

// When interview ends
onInterviewEnd(() => {
  console.log('Interview ended');
  // Cleanup, analytics, etc.
});
```

---

## Token Structure

### LiveKit JWT Token

The tokens returned from `/start-interview` are JWT tokens with this structure:

**Header**:
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload** (example):
```json
{
  "sub": "candidate",
  "iat": 1641234567,
  "exp": 1641238167,
  "grants": {
    "identity": "candidate",
    "name": "candidate",
    "room": "interview-123",
    "roomJoin": true,
    "canPublish": true,
    "canSubscribe": true,
    "canPublishData": true
  }
}
```

**How to Use**:
```jsx
// In React component
<LiveKitRoom
  token={userToken}  // Pass the JWT token here
  serverUrl="wss://..."
>
  {/* Room content */}
</LiveKitRoom>
```

---

## Environment Variables

### Required Variables

```bash
# LiveKit
LIVEKIT_URL=wss://your-instance.livekit.cloud
LIVEKIT_API_KEY=APIxxxxx
LIVEKIT_API_SECRET=xxxxx

# Tavus
TAVUS_API_KEY=xxxxx
TAVUS_PERSONA_ID=p1xxxxx
TAVUS_REPLICA_ID=r6xxxxx
```

### Optional Variables

```bash
# Server
PORT=5000                    # Default: 5000
NODE_ENV=production          # Default: development

# CORS
CORS_ORIGIN=*               # For testing only; restrict in production
```

### Loading Priority

1. System environment variables (from `.env` file)
2. Environment variables (from shell)
3. `creds.txt` file (auto-parsed)

---

## Server Configuration

### Express Server

**Port**: `5000` (configurable via `PORT` env var)

**CORS**: Enabled (can be customized in `server.js`)

**Middleware**:
- `express.json()` - Parse JSON bodies
- `cors()` - Enable cross-origin requests

### Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/start-interview` | Start interview session |
| `GET` | `/health` | Health check |

---

## Response Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| `200` | Success | Interview started successfully |
| `400` | Bad Request | Missing required parameters |
| `401` | Unauthorized | Missing auth token |
| `403` | Forbidden | Invalid credentials |
| `500` | Server Error | Tavus API failed |

---

## Tavus Integration Details

### What Gets Sent to Tavus

```json
{
  "persona_id": "p1b06420cfdc",
  "replica_id": "r6ae5b6efc9d",
  "conversation_type": "Web",
  "livekit_settings": {
    "room": "interview-123",
    "participant_identity": "ai_interviewer",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "livekit_url": "wss://realtime-digital-learning-yxos5etj.livekit.cloud"
  },
  "properties": {
    "interview_type": "ai_mock_interview",
    "max_duration": 1800
  }
}
```

### What Tavus Returns

```json
{
  "conversation_id": "conv_abc123",
  "status": "started",
  "created_at": "2026-01-03T10:30:00Z"
}
```

---

## LiveKit Integration Details

### Room Configuration

- **Room Name**: Custom per interview (e.g., `interview-123`)
- **Participants**:
  - `ai_interviewer` (Tavus agent)
  - `candidate` or custom username (user)

### Available Permissions

```javascript
{
  room: 'interview-123',
  roomJoin: true,        // Can join room
  canPublish: true,      // Can publish audio/video
  canPublishData: true,  // Can send data messages
  canSubscribe: true     // Can receive streams
}
```

### WebSocket Connection

```
wss://realtime-digital-learning-yxos5etj.livekit.cloud
  ├── Room: interview-123
  ├── Participant 1: ai_interviewer (Tavus)
  └── Participant 2: candidate (User)
```

---

## Debugging Tips

### Check Backend is Running
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok","message":"..."}
```

### Test Start Interview Endpoint
```bash
curl -X POST http://localhost:5000/start-interview \
  -H "Content-Type: application/json" \
  -d '{"roomName":"test-123","userName":"test"}'
```

### Decode JWT Token
```javascript
// In browser console
const token = "eyJhbGci...";
const decoded = JSON.parse(atob(token.split('.')[1]));
console.log(decoded);
```

### Check Browser Console
```javascript
// Watch for errors
console.log('Interview started');
console.log(response.data);  // See what server returned
```

### Check Network Tab
1. Open DevTools → Network tab
2. Click "Start Interview"
3. Find the POST request to `/start-interview`
4. Check response contains `userToken`

---

## Integration Checklist

When integrating the API, verify:

- [ ] Backend server is running (`npm run dev`)
- [ ] `/health` endpoint returns 200 OK
- [ ] Frontend can reach backend (no CORS errors)
- [ ] `POST /start-interview` returns valid token
- [ ] Token is passed to `<LiveKitRoom>` component
- [ ] Tavus agent appears in video
- [ ] Audio/video streams work both ways
- [ ] End interview closes connections cleanly

---

## Common API Usage Patterns

### Pattern 1: Simple Start
```javascript
const response = await fetch('/start-interview', {
  method: 'POST',
});
const { userToken, roomName } = await response.json();
```

### Pattern 2: With Custom Room Name
```javascript
const response = await fetch('/start-interview', {
  method: 'POST',
  body: JSON.stringify({
    roomName: `interview-${userId}-${Date.now()}`,
    userName: userName,
  }),
});
```

### Pattern 3: With Error Handling
```javascript
try {
  const response = await fetch('/start-interview', {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  const data = await response.json();
  return data;
} catch (error) {
  console.error('Failed to start interview:', error);
  // Show error to user
}
```

### Pattern 4: With Timeout
```javascript
const startInterview = async (timeout = 10000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch('/start-interview', {
      method: 'POST',
      signal: controller.signal,
    });
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
};
```

---

## Useful Resources

- [LiveKit API Docs](https://docs.livekit.io/guides/build-a-backend/)
- [Tavus API Docs](https://docs.tavus.io/v2/api-reference)
- [JWT.io - Decode Tokens](https://jwt.io)
- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

---

**Last Updated**: January 2026  
**Version**: 1.0.0
