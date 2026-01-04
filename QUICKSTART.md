# Quick Start Guide

## 5-Minute Setup

### Step 1: Install Backend Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npm run dev
```
✅ Server running on `http://localhost:5000`

### Step 3: Install Frontend Dependencies
```bash
npm install @livekit/components-react livekit-client
```

### Step 4: Add React Component to Your App
```jsx
import AIInterviewComponent from './AIInterviewComponent';

export default function Interview() {
  return <AIInterviewComponent />;
}
```

### Step 5: Test
- Open your React app
- Click "Start Interview"
- See the Tavus AI agent appear in your video feed

---

## File Structure

```
LIVEDEMO_BACKEND_PROJECT/
├── server.js                    # Express backend server
├── AIInterviewComponent.jsx     # React component (UI)
├── AIInterviewComponent.css     # Component styling
├── App.jsx                      # Example integration
├── App.css                      # App styling
├── package.json                 # Dependencies
├── creds.txt                    # Your API credentials (already loaded)
├── .env.example                 # Environment variables template
└── README.md                    # Full documentation
```

---

## What Each File Does

### `server.js`
- Express.js server running on port 5000
- Handles `/start-interview` endpoint
- Generates LiveKit tokens
- Starts Tavus conversations
- Automatically reads credentials from `creds.txt`

### `AIInterviewComponent.jsx`
- React component with full interview UI
- Welcome screen with checklist
- Video conferencing interface
- Auto-connects to LiveKit room
- Handles user interactions

### `AIInterviewComponent.css`
- Responsive styling for all screen sizes
- Mobile-optimized layout
- Dark mode support
- Smooth animations

---

## API Flow Diagram

```
User Browser
    ↓
    ├─→ [Start Interview Button]
    ├─→ POST /start-interview (Backend)
    │   ├─→ Generate AI Agent Token (LiveKit)
    │   ├─→ Call Tavus API to start conversation
    │   │   └─→ Tavus Agent joins LiveKit Room
    │   └─→ Generate User Token (LiveKit)
    ↓
User connects to Room with Token
    ↓
LiveKit Room (WebSocket Connection)
    ├─→ User Video/Audio Stream
    └─→ Tavus AI Agent Video/Audio Stream (rendered automatically)
```

---

## Configuration

### Change Server Port
In `server.js`:
```javascript
const PORT = process.env.PORT || 8000; // Change 5000 to 8000
```

### Change Backend URL (Frontend)
In your React component:
```jsx
<AIInterviewComponent serverUrl="http://your-server:5000" />
```

### Credentials Priority
The server tries to load credentials in this order:
1. Environment variables (`.env` file)
2. System environment variables  
3. `creds.txt` file

**Recommendation**: Set `.env` file for local development:
```bash
cp .env.example .env
```

---

## Common Tasks

### Generate Custom Room Names
```jsx
const roomName = `interview-${userId}-${Date.now()}`;
<AIInterviewComponent roomName={roomName} />
```

### Track Interview Events
```jsx
<AIInterviewComponent
  onInterviewStart={(data) => {
    // Interview started
    console.log('Room:', data.roomName);
    console.log('Conversation ID:', data.conversationId);
  }}
  onInterviewEnd={() => {
    // Interview ended - save results, etc
  }}
/>
```

### Add Custom Styling
Edit `AIInterviewComponent.css` to change:
- Colors: Primary gradient is `#667eea` → `#764ba2`
- Font sizes: Change `font-size` values
- Spacing: Adjust `padding` and `margin`
- Animations: Modify `@keyframes` sections

---

## Troubleshooting Checklist

- [ ] Server running? `npm run dev` should print "🚀 Server running..."
- [ ] Credentials valid? Check creds.txt has all values
- [ ] Ports available? 5000 (backend) and 3000 (frontend)
- [ ] Network? Both services must communicate
- [ ] Browser console? Check for error messages
- [ ] Microphone/Camera? Grant permissions when prompted

---

## Production Deployment

### Environment Setup
```bash
# Create .env file on production server
LIVEKIT_URL=wss://your-instance.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
TAVUS_API_KEY=your_tavus_key
PORT=5000
NODE_ENV=production
```

### Start Server
```bash
npm install
NODE_ENV=production npm start
```

### Frontend Build
```bash
npm run build  # Creates optimized build
npm start      # Serves production build
```

---

## Next Steps

1. **Customize Styling**: Edit `.css` files to match your brand
2. **Add Authentication**: Protect `/start-interview` endpoint
3. **Analytics**: Track interview starts, completions, etc
4. **Database**: Store interview results
5. **Advanced Features**: Recordingsm interview scoring, feedback

---

For detailed documentation, see [README.md](README.md)
