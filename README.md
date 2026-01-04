# LiveKit-Tavus Bridge - Setup & Implementation Guide

## Overview
This is a complete Real-Time AI Interviewer implementation using LiveKit for video conferencing and Tavus for AI agent conversations. The architecture consists of:

- **Backend**: Node.js Express server that handles the LiveKit-Tavus handshake
- **Frontend**: React component using @livekit/components-react for seamless video integration

---

## Backend Setup (server.js)

### Prerequisites
- Node.js 16+ installed
- Credentials from `creds.txt` (LiveKit API Key/Secret, Tavus API Key, Persona/Replica IDs)

### Installation

```bash
# Install dependencies
npm install

# Create .env file (optional - credentials can be in creds.txt)
cp .env.example .env
```

### Running the Server

```bash
# Development with auto-restart
npm run dev

# Production
npm start
```

The server runs on `http://localhost:5000` by default.

### API Endpoint: POST /start-interview

**Request:**
```json
{
  "roomName": "interview-room-123",
  "userName": "candidate"
}
```

**Response:**
```json
{
  "success": true,
  "roomName": "interview-room-123",
  "userToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userIdentity": "candidate",
  "agentIdentity": "ai_interviewer",
  "liveKitUrl": "wss://realtime-digital-learning-yxos5etj.livekit.cloud",
  "conversationId": "conv_123abc"
}
```

### How It Works

1. **Token Generation**: Creates a LiveKit access token for the AI agent with `identity: 'ai_interviewer'`
2. **Tavus Integration**: Calls the Tavus API with:
   - LiveKit room name
   - Agent token
   - WebSocket URL (so Tavus joins the room)
   - Persona ID & Replica ID
3. **User Token**: Generates a second token for the candidate to join the same room
4. **Response**: Returns both tokens and room details to the frontend

### Credential Loading

The server loads credentials in this priority order:
1. Environment variables (`.env` file)
2. System environment variables
3. `creds.txt` file (parsed automatically)

---

## Frontend Setup (React Component)

### Installation

```bash
# Install required packages
npm install @livekit/components-react livekit-client

# If using Vite or Create React App, add the CSS import
npm install --save-dev postcss autoprefixer
```

### Usage in Your App

```jsx
import AIInterviewComponent from './AIInterviewComponent';

export default function App() {
  return (
    <div>
      <AIInterviewComponent
        serverUrl="http://localhost:5000"
        onInterviewStart={(data) => console.log('Interview started:', data)}
        onInterviewEnd={() => console.log('Interview ended')}
      />
    </div>
  );
}
```

### Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `serverUrl` | string | `http://localhost:5000` | Backend server URL |
| `onInterviewStart` | function | - | Callback when interview starts (receives response data) |
| `onInterviewEnd` | function | - | Callback when interview ends |

### Component Flow

1. **Welcome Screen**: Displays pre-interview checklist
2. **Start Interview**: User clicks "Start Interview"
   - Calls `/start-interview` endpoint
   - Receives user token and room name
3. **Live Session**:
   - Connects to LiveKit room
   - Tavus agent automatically joins
   - Both video streams render in the grid
4. **End Interview**: User clicks "End Interview" to disconnect

---

## Responsive Design

The component is fully responsive:

### Desktop (1024px+)
- Full-screen video grid
- Side-by-side participant tiles
- Control panel at bottom

### Tablet (768px - 1023px)
- Optimized padding and font sizes
- Flexible control layout
- Touch-friendly buttons

### Mobile (480px - 767px)
- Single-column layout
- Full-width video
- Stacked controls

### Small Phones (<480px)
- Minimal padding
- Maximum screen space for video
- One-handed control access

---

## Configuration

### LiveKit Connection

The component uses the WebSocket URL from the server response. To customize:

```jsx
<LiveKitRoom
  serverUrl="wss://your-livekit-instance.cloud" // Update this
  token={userToken}
  video={true}
  audio={true}
>
```

### Customization Options

**Change Colors:**
Edit `AIInterviewComponent.css`:
```css
/* Primary gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Error color */
color: #d32f2f;
```

**Adjust Timeouts:**
Edit `server.js`:
```javascript
// Max interview duration (in seconds)
max_duration: 3600 // Change to desired length
```

**Custom Room Names:**
```jsx
<AIInterviewComponent
  roomName={`interview-${userId}-${Date.now()}`}
/>
```

---

## Security Considerations

⚠️ **Important**: Never expose credentials in client-side code.

✅ **Current Implementation**:
- Credentials stored server-side only
- Tokens generated server-side
- Frontend only receives tokens (safe to expose)
- CORS enabled for cross-origin requests

✅ **For Production**:
1. Use environment variables in `.env` file (gitignore it!)
2. Add authentication middleware to `/start-interview`
3. Validate user identity before issuing tokens
4. Implement token expiration
5. Add rate limiting to prevent token abuse
6. Use HTTPS/WSS in production
7. Validate room names and user identities

---

## Troubleshooting

### Issue: "Failed to connect to LiveKit"
- Check `LIVEKIT_URL` is correct and accessible
- Verify WebSocket URL uses `wss://` (not `ws://`)
- Check firewall/network allows WebSocket connections

### Issue: "Tavus agent not appearing"
- Verify `TAVUS_API_KEY` is valid
- Check `PERSONA_ID` and `REPLICA_ID` exist in your Tavus account
- Ensure credentials have correct format in `creds.txt`
- Check server logs for Tavus API response

### Issue: "No audio/video from agent"
- Check if Tavus service is online
- Verify room name matches between agent and user tokens
- Check LiveKit dashboard for connection status
- Ensure participant published tracks

### Issue: CORS errors
- Frontend and backend must be on accessible domains
- Check `cors` configuration in `server.js`
- For development: `http://localhost:3000` and `http://localhost:5000`
- For production: add your domain to CORS whitelist

---

## Example Integration with React Router

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AIInterviewComponent from './components/AIInterviewComponent';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/interview" element={<AIInterviewComponent />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

---

## Performance Tips

1. **Lazy Load Component**: 
```jsx
const AIInterviewComponent = lazy(() => import('./AIInterviewComponent'));
```

2. **Optimize LiveKit**: 
- Use appropriate video codecs
- Enable bandwidth adaptation
- Set quality preferences based on connection

3. **Monitor Connections**:
```jsx
<LiveKitRoom
  onDisconnected={() => handleDisconnect()}
  onConnected={() => handleConnect()}
>
```

---

## Next Steps

1. Install dependencies: `npm install`
2. Start the backend: `npm run dev`
3. Integrate the React component into your frontend
4. Test the complete flow
5. Deploy to production with proper environment variables

---

## API Reference

### Server Endpoints

#### POST /start-interview
Initiates an interview session

**Request Body:**
- `roomName` (optional): Custom room identifier
- `userName` (optional): User's display name

**Response:**
- `success`: Boolean indicating success
- `roomName`: Room identifier
- `userToken`: JWT token for user
- `userIdentity`: User's identity in room
- `agentIdentity`: Agent's identity
- `liveKitUrl`: WebSocket URL
- `conversationId`: Tavus conversation ID

#### GET /health
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "message": "LiveKit-Tavus Bridge is running"
}
```

---

## Additional Resources

- [LiveKit Documentation](https://docs.livekit.io)
- [LiveKit React Components](https://docs.livekit.io/guides/integrate-with-react/)
- [Tavus API Documentation](https://docs.tavus.io)
- [Express.js Documentation](https://expressjs.com)

---

**Version**: 1.0.0  
**Last Updated**: January 2026
