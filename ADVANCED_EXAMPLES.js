/**
 * Example: Advanced Configuration Patterns
 * Shows how to customize the LiveKit-Tavus Bridge for different scenarios
 */

// ============================================================================
// 1. MULTI-ROOM MANAGEMENT
// ============================================================================

/**
 * Example: Track multiple concurrent interviews
 * Server-side enhancement to server.js
 */

const activeRooms = new Map();

app.post('/start-interview', async (req, res) => {
  try {
    const { userId, roomName = `interview-${Date.now()}`, userName } = req.body;

    // Generate tokens...
    const agentToken = generateLiveKitToken(roomName, 'ai_interviewer', [
      'canPublish',
      'canPublishData',
      'canSubscribe',
    ]);

    const userToken = generateLiveKitToken(roomName, userName || 'candidate', [
      'canPublish',
      'canSubscribe',
    ]);

    // Track the room
    activeRooms.set(roomName, {
      userId,
      userName,
      createdAt: new Date(),
      status: 'active',
    });

    res.json({
      success: true,
      roomName,
      userToken,
      userIdentity: userName || 'candidate',
      agentIdentity: 'ai_interviewer',
      conversationId: 'conv_' + Date.now(),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cleanup endpoint
app.post('/end-interview/:roomName', (req, res) => {
  const { roomName } = req.params;

  if (activeRooms.has(roomName)) {
    const roomData = activeRooms.get(roomName);
    const duration = new Date() - roomData.createdAt;

    activeRooms.delete(roomName);

    res.json({
      success: true,
      roomName,
      duration: Math.floor(duration / 1000), // seconds
      message: 'Interview ended and cleaned up',
    });
  } else {
    res.status(404).json({ error: 'Room not found' });
  }
});

// ============================================================================
// 2. AUTHENTICATION & AUTHORIZATION
// ============================================================================

/**
 * Example: Add authentication middleware
 */

import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const authenticateUser = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No authorization token' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

// Protected endpoint
app.post('/start-interview', authenticateUser, async (req, res) => {
  // req.user contains decoded token with userId, email, etc
  const { userId } = req.user;
  // ... rest of implementation
});

// ============================================================================
// 3. RATE LIMITING & QUOTA MANAGEMENT
// ============================================================================

/**
 * Example: Prevent abuse with rate limiting
 */

import rateLimit from 'express-rate-limit';

const interviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 interviews per 15 minutes
  message: 'Too many interview requests, please try again later',
  keyGenerator: (req) => req.user?.userId || req.ip,
});

app.post('/start-interview', interviewLimiter, authenticateUser, async (
  req,
  res
) => {
  // Limited to 5 per user per 15 minutes
});

// ============================================================================
// 4. DATABASE INTEGRATION
// ============================================================================

/**
 * Example: Store interview sessions in database
 * Assumes you have a database setup (MongoDB, PostgreSQL, etc)
 */

import { MongoClient } from 'mongodb';

const mongoClient = new MongoClient(process.env.MONGODB_URI);
const db = mongoClient.db('ai-interviews');
const interviews = db.collection('interviews');

app.post('/start-interview', authenticateUser, async (req, res) => {
  const { roomName, userName } = req.body;
  const { userId } = req.user;

  // Generate tokens...
  const tokens = await startInterview(roomName, userName);

  // Store in database
  const session = {
    roomName,
    userId,
    userName,
    status: 'in_progress',
    startedAt: new Date(),
    conversationId: tokens.conversationId,
  };

  const result = await interviews.insertOne(session);

  res.json({
    ...tokens,
    sessionId: result.insertedId,
  });
});

// Endpoint to retrieve interview history
app.get('/interview-history/:userId', authenticateUser, async (req, res) => {
  const { userId } = req.params;

  const history = await interviews
    .find({ userId })
    .sort({ startedAt: -1 })
    .toArray();

  res.json({ success: true, interviews: history });
});

// ============================================================================
// 5. CUSTOM INTERVIEW PARAMETERS
// ============================================================================

/**
 * Example: Pass custom parameters to Tavus
 */

async function startTavusConversation(roomName, agentToken, liveKitUrl, customParams = {}) {
  const conversationPayload = {
    persona_id: credentials.tavus_persona_id,
    replica_id: credentials.tavus_replica_id,
    conversation_type: 'Web',
    livekit_settings: {
      room: roomName,
      participant_identity: 'ai_interviewer',
      token: agentToken,
      livekit_url: liveKitUrl,
    },
    properties: {
      interview_type: customParams.interviewType || 'ai_mock_interview',
      max_duration: customParams.maxDuration || 1800,
      difficulty_level: customParams.difficulty || 'medium',
      interview_topic: customParams.topic || 'general',
      // Add custom metadata
      ...customParams,
    },
  };

  return fetch('https://api.tavusapi.com/v2/conversations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': credentials.tavus_api_key,
    },
    body: JSON.stringify(conversationPayload),
  });
}

// Usage:
app.post('/start-interview', async (req, res) => {
  const {
    interviewType = 'behavioral',
    difficulty = 'medium',
    topic = 'software-engineering',
  } = req.body;

  const response = await startTavusConversation(roomName, agentToken, liveKitUrl, {
    interviewType,
    difficulty,
    topic,
  });

  // ... handle response
});

// ============================================================================
// 6. REACT COMPONENT CUSTOMIZATION
// ============================================================================

/**
 * Example: Advanced React component with callbacks and state management
 */

import React, { useState, useCallback } from 'react';
import AIInterviewComponent from './AIInterviewComponent';

export function InterviewManager() {
  const [metrics, setMetrics] = useState({
    duration: 0,
    conversationId: null,
    userTokenExpiry: null,
  });

  const handleInterviewStart = useCallback((data) => {
    // Decode JWT to get expiry
    const token = data.userToken;
    const decoded = JSON.parse(atob(token.split('.')[1]));

    setMetrics({
      duration: 0,
      conversationId: data.conversationId,
      userTokenExpiry: new Date(decoded.exp * 1000),
    });

    // Start timer
    const timer = setInterval(() => {
      setMetrics((prev) => ({
        ...prev,
        duration: prev.duration + 1,
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleInterviewEnd = useCallback(() => {
    // Send metrics to analytics
    fetch('/api/analytics/interview-ended', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId: metrics.conversationId,
        duration: metrics.duration,
        endedAt: new Date(),
      }),
    });
  }, [metrics]);

  return (
    <>
      <AIInterviewComponent
        serverUrl={process.env.REACT_APP_SERVER_URL}
        onInterviewStart={handleInterviewStart}
        onInterviewEnd={handleInterviewEnd}
      />
      <div className="interview-metrics">
        <p>Duration: {Math.floor(metrics.duration / 60)}m {metrics.duration % 60}s</p>
        <p>Conversation ID: {metrics.conversationId}</p>
      </div>
    </>
  );
}

// ============================================================================
// 7. ERROR HANDLING & RECOVERY
// ============================================================================

/**
 * Example: Robust error handling and recovery mechanisms
 */

const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000; // ms

async function startTavusConversationWithRetry(
  roomName,
  agentToken,
  liveKitUrl,
  attempt = 1
) {
  try {
    const response = await startTavusConversation(roomName, agentToken, liveKitUrl);

    if (!response.ok) {
      throw new Error(`Tavus API error: ${response.status}`);
    }

    return response;
  } catch (error) {
    if (attempt < MAX_RETRY_ATTEMPTS) {
      console.log(`Retry attempt ${attempt + 1}/${MAX_RETRY_ATTEMPTS}...`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY * attempt));
      return startTavusConversationWithRetry(
        roomName,
        agentToken,
        liveKitUrl,
        attempt + 1
      );
    }

    throw error;
  }
}

// Use with error handling
app.post('/start-interview', async (req, res) => {
  try {
    const agentToken = generateLiveKitToken(roomName, 'ai_interviewer', [
      'canPublish',
      'canPublishData',
      'canSubscribe',
    ]);

    const tavusResponse = await startTavusConversationWithRetry(
      roomName,
      agentToken,
      credentials.livekit_url
    );

    // ... continue processing
  } catch (error) {
    console.error('Failed to start interview after retries:', error);

    res.status(500).json({
      error: 'Failed to start interview',
      message: 'Please try again in a moment',
      retryAfter: 30,
    });
  }
});

// ============================================================================
// 8. MONITORING & LOGGING
// ============================================================================

/**
 * Example: Comprehensive logging for debugging and monitoring
 */

import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}

app.post('/start-interview', async (req, res) => {
  const startTime = Date.now();
  const requestId = `req_${Date.now()}_${Math.random()}`;

  logger.info('Interview request started', { requestId, userId: req.user?.userId });

  try {
    const tokens = await startInterview();

    logger.info('Interview started successfully', {
      requestId,
      duration: Date.now() - startTime,
      roomName: tokens.roomName,
    });

    res.json(tokens);
  } catch (error) {
    logger.error('Interview start failed', {
      requestId,
      error: error.message,
      duration: Date.now() - startTime,
    });

    res.status(500).json({ error: error.message });
  }
});

export { activeRooms, authenticateUser, interviewLimiter };
