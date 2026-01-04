# File Structure & Usage Guide

## 📁 Complete Project Structure

```
LIVEDEMO_BACKEND_PROJECT/
│
├── 🔧 BACKEND FILES
│   ├── server.js                      # Main Express server (RUN THIS)
│   ├── package.json                   # Dependencies & scripts
│   ├── .env.example                   # Environment variables template
│   └── creds.txt                      # Your credentials (auto-loaded)
│
├── ⚛️  FRONTEND FILES  
│   ├── AIInterviewComponent.jsx       # React component (USE THIS)
│   ├── AIInterviewComponent.css       # Component styling
│   ├── App.jsx                        # Example app integration
│   └── App.css                        # App styling
│
└── 📚 DOCUMENTATION FILES
    ├── IMPLEMENTATION_SUMMARY.md      # Start here! Overview
    ├── QUICKSTART.md                  # 5-minute setup
    ├── README.md                      # Full documentation
    ├── ADVANCED_EXAMPLES.js           # Advanced patterns
    └── DEPLOYMENT_CHECKLIST.md        # Before production

```

---

## 🎯 Which File Do I Use?

### For Backend Development

| File | What It Does | When To Use |
|------|-------------|-----------|
| `server.js` | Express server with LiveKit-Tavus handshake | **RUN THIS**: `npm run dev` |
| `package.json` | Lists all dependencies | Check dependencies, update versions |
| `.env.example` | Template for environment variables | Copy to `.env` for local dev |
| `creds.txt` | Your API credentials | Auto-loaded by server.js |

### For Frontend Development

| File | What It Does | When To Use |
|------|-------------|-----------|
| `AIInterviewComponent.jsx` | React component for interviews | **IMPORT THIS** in your app |
| `AIInterviewComponent.css` | Styling for component | Customize colors, layout |
| `App.jsx` | Example integration | Reference for how to use component |
| `App.css` | App-level styling | Customize app wrapper |

### For Learning & Reference

| File | What It Covers | Read When |
|------|---|---|
| `IMPLEMENTATION_SUMMARY.md` | High-level overview | First - understand architecture |
| `QUICKSTART.md` | 5-minute setup guide | Getting started immediately |
| `README.md` | Complete documentation | Need details on any feature |
| `ADVANCED_EXAMPLES.js` | Advanced patterns | Adding auth, DB, logging, etc |
| `DEPLOYMENT_CHECKLIST.md` | Production readiness | Before deploying to production |

---

## 🚀 Step-by-Step Usage

### Step 1️⃣: Set Up Backend

```bash
# Install dependencies
npm install

# Start server (with auto-restart on file changes)
npm run dev
```

✅ Server is now running on `http://localhost:5000`

### Step 2️⃣: Install Frontend Packages

```bash
# In your React project
npm install @livekit/components-react livekit-client
```

### Step 3️⃣: Add Component to Your App

**Option A: Direct Import**
```jsx
import AIInterviewComponent from './AIInterviewComponent';

export default function App() {
  return (
    <div>
      <h1>Welcome to AI Mock Interview</h1>
      <AIInterviewComponent serverUrl="http://localhost:5000" />
    </div>
  );
}
```

**Option B: With Routing**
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
```

### Step 4️⃣: Test the Integration

1. Start your React app (usually `npm start` or `npm run dev`)
2. Navigate to the interview page/component
3. Click "Start Interview"
4. You should see the Tavus AI agent appear
5. Test video/audio works
6. Click "End Interview"

---

## 📖 Reading Guide by Role

### 👨‍💻 I'm a Backend Developer
1. Start: Read `QUICKSTART.md` (section: Backend Setup)
2. Deep dive: Read `README.md` (section: Backend Setup)
3. Customize: Edit `server.js` - add auth, database, etc
4. Reference: Check `ADVANCED_EXAMPLES.js` for patterns
5. Deploy: Follow `DEPLOYMENT_CHECKLIST.md`

### 🎨 I'm a Frontend Developer
1. Start: Read `QUICKSTART.md` (section: Frontend Setup)
2. Deep dive: Read `README.md` (section: Frontend Setup)
3. Customize: Edit `AIInterviewComponent.css` for styling
4. Integrate: Import component in your React app
5. Deploy: Reference `DEPLOYMENT_CHECKLIST.md`

### 🏗️ I'm a Full-Stack Developer
1. Start: Read `IMPLEMENTATION_SUMMARY.md` (complete overview)
2. Backend: Follow backend sections in `README.md`
3. Frontend: Follow frontend sections in `README.md`
4. Advanced: Study `ADVANCED_EXAMPLES.js` for patterns
5. Production: Complete `DEPLOYMENT_CHECKLIST.md`

### 🚀 I'm DevOps/Deployment
1. Review: `DEPLOYMENT_CHECKLIST.md` (entire document)
2. Infrastructure: Follow "Server Infrastructure" section
3. Monitoring: Configure logging and alerts
4. Process: Use `ecosystem.config.js` pattern from examples
5. Security: Review security section in `README.md`

---

## 🔄 Common Workflows

### Workflow 1️⃣: Quick Local Testing

```bash
# Terminal 1: Start backend
cd LIVEDEMO_BACKEND_PROJECT
npm install
npm run dev

# Terminal 2: Start frontend (your React app)
cd your-react-app
npm install @livekit/components-react livekit-client
npm start

# Then:
# 1. Import AIInterviewComponent
# 2. Test in browser
# 3. Check console for errors
```

### Workflow 2️⃣: Customizing UI/Styling

```
1. Edit AIInterviewComponent.css
   - Change colors, sizes, fonts
   - Test in browser (hot reload)
2. Edit AIInterviewComponent.jsx
   - Modify component logic
   - Add new features
3. Check App.jsx for integration example
```

### Workflow 3️⃣: Adding Authentication

```
1. Review ADVANCED_EXAMPLES.js
2. Find "AUTHENTICATION & AUTHORIZATION" section
3. Copy the authenticateUser middleware
4. Add to server.js POST /start-interview
5. Update frontend to send auth token
```

### Workflow 4️⃣: Deploying to Production

```
1. Read DEPLOYMENT_CHECKLIST.md completely
2. Create .env file with production credentials
3. Deploy backend (Node.js server)
4. Deploy frontend (build React app)
5. Update REACT_APP_SERVER_URL in frontend
6. Test end-to-end
7. Monitor logs
```

---

## 🔍 How to Find What You Need

### "How do I...?"

| Question | Answer In |
|----------|-----------|
| Start the server? | `QUICKSTART.md` or `README.md` |
| Install packages? | `QUICKSTART.md` → Step 1 |
| Use the component? | `README.md` → Frontend Setup |
| Customize styling? | `AIInterviewComponent.css` |
| Add authentication? | `ADVANCED_EXAMPLES.js` → Section 2 |
| Add database? | `ADVANCED_EXAMPLES.js` → Section 4 |
| Deploy? | `DEPLOYMENT_CHECKLIST.md` |
| Handle errors? | `ADVANCED_EXAMPLES.js` → Section 7 |
| Monitor app? | `ADVANCED_EXAMPLES.js` → Section 8 |
| Understand architecture? | `IMPLEMENTATION_SUMMARY.md` |

---

## 💡 Pro Tips

### Tip 1: Use Environment Variables
```bash
# Instead of hardcoding credentials
# Create .env file:
cp .env.example .env

# Fill in your credentials
# server.js loads automatically
```

### Tip 2: Watch Mode for Development
```bash
# Backend auto-restarts on file changes
npm run dev

# Frontend auto-reloads (Create React App)
npm start
```

### Tip 3: Browser DevTools for Debugging
1. Open DevTools (F12)
2. Go to Console tab
3. See all API responses
4. Network tab shows WebSocket connections

### Tip 4: Check Server Logs
```bash
# When running npm run dev, watch the terminal
# You'll see:
# - Server startup messages
# - Interview requests
# - Errors (if any)
# - Tavus API responses
```

### Tip 5: Test API Endpoint
```bash
# Before integrating frontend, test backend
curl http://localhost:5000/health

# Response: {"status": "ok", "message": "..."}
```

---

## 🚨 Common Issues & Solutions

| Issue | Solution | Reference |
|-------|----------|-----------|
| `npm install` fails | Use Node 16+, clear npm cache | `package.json` requirements |
| Server won't start | Check port 5000 is available | `QUICKSTART.md` troubleshooting |
| Component not rendering | Verify server is running | `README.md` → Frontend Setup |
| No video appearing | Check microphone/camera permissions | `README.md` → Troubleshooting |
| CORS errors | Check backend CORS config | `server.js` cors() setup |
| Credentials not loading | Verify `.env` or `creds.txt` format | `README.md` → Credential Loading |

---

## 📊 File Dependencies

```
                    Your React App
                          │
                          ▼
                ┌─────────────────────┐
                │ AIInterviewComponent │ ◄────────────────┐
                │     (JSX + CSS)     │                 │
                └──────────┬──────────┘                 │
                           │                            │
                   HTTP POST request                    │
                           │                            │
                           ▼                            │
                    ┌──────────────┐                    │
                    │   server.js  │                    │
                    │(Express.js)  │                    │
                    └──────┬───────┘                    │
                           │                            │
                    ┌──────┴──────┐                    │
                    │             │                    │
                    ▼             ▼                    │
              ┌──────────┐  ┌──────────┐              │
              │ LiveKit  │  │  Tavus   │              │
              │ Cloud    │  │  Cloud   │              │
              └────────┬─┘  └────┬─────┘              │
                       │         │                     │
                       └────┬────┘                     │
                            ▼                          │
                      WebSocket Room ──────────────────┘
                   (Video/Audio Stream)

```

---

## ✅ Validation Checklist

After setup, verify:

- [ ] Backend starts without errors: `npm run dev`
- [ ] Health check works: `curl http://localhost:5000/health`
- [ ] Component imports without errors
- [ ] Frontend renders the component
- [ ] Click "Start Interview" button
- [ ] Tavus agent appears in video
- [ ] Audio/video work both ways
- [ ] End button disconnects properly

---

## 🎓 Learning Path

1. **Day 1**: Read `IMPLEMENTATION_SUMMARY.md` + `QUICKSTART.md`
2. **Day 2**: Run backend, test API with curl
3. **Day 3**: Integrate React component
4. **Day 4**: Customize styling and add features
5. **Day 5**: Review `ADVANCED_EXAMPLES.js`
6. **Week 2**: Deploy following `DEPLOYMENT_CHECKLIST.md`

---

## 📞 Quick Reference

```
┌──────────────────────────────────────────┐
│  NEED QUICK HELP?                        │
├──────────────────────────────────────────┤
│  Overview: IMPLEMENTATION_SUMMARY.md     │
│  Setup: QUICKSTART.md                    │
│  Details: README.md                      │
│  Advanced: ADVANCED_EXAMPLES.js          │
│  Deploy: DEPLOYMENT_CHECKLIST.md         │
└──────────────────────────────────────────┘
```

---

**Start with [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) for a complete overview!**
