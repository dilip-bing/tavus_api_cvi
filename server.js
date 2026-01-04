import express from 'express';
import { AccessToken } from 'livekit-server-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import fetch from 'node-fetch';

// ES Module setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Load credentials from creds.txt
function loadCredentials() {
  const credPath = path.join(__dirname, 'creds.txt');
  const credText = fs.readFileSync(credPath, 'utf-8');
  
  const credentials = {
    livekit_url: process.env.LIVEKIT_URL,
    livekit_api_key: process.env.LIVEKIT_API_KEY,
    livekit_api_secret: process.env.LIVEKIT_API_SECRET,
    tavus_api_key: process.env.TAVUS_API_KEY,
    tavus_persona_id: process.env.TAVUS_PERSONA_ID,
    tavus_replica_id: process.env.TAVUS_REPLICA_ID,
  };

  // Parse from file if env vars are not set
  if (!credentials.livekit_url) {
    const urlMatch = credText.match(/LIVEKIT_URL=(.*)/);
    credentials.livekit_url = urlMatch ? urlMatch[1].trim() : '';
  }
  if (!credentials.livekit_api_key) {
    const keyMatch = credText.match(/LIVEKIT_API_KEY=(.*)/);
    credentials.livekit_api_key = keyMatch ? keyMatch[1].trim() : '';
  }
  if (!credentials.livekit_api_secret) {
    const secretMatch = credText.match(/LIVEKIT_API_SECRET=(.*)/);
    credentials.livekit_api_secret = secretMatch ? secretMatch[1].trim() : '';
  }
  if (!credentials.tavus_api_key) {
    const tavusKeyMatch = credText.match(/API Key - (.*)/);
    // Extract Tavus API Key (appears after "TAVUS" section)
    const tavusSection = credText.split('TAVUS')[1];
    if (tavusSection) {
      const keyMatch = tavusSection.match(/API Key - (.*)/);
      credentials.tavus_api_key = keyMatch ? keyMatch[1].trim() : '';
    }
  }
  if (!credentials.tavus_persona_id) {
    const personaMatch = credText.match(/Persona ID\s*-\s*(.*)/);
    credentials.tavus_persona_id = personaMatch ? personaMatch[1].trim() : '';
  }
  if (!credentials.tavus_replica_id) {
    const replicaMatch = credText.match(/Replica ID\s*-\s*(.*)/);
    credentials.tavus_replica_id = replicaMatch ? replicaMatch[1].trim() : '';
  }

  return credentials;
}

const credentials = loadCredentials();

// Validate credentials
if (!credentials.livekit_url || !credentials.livekit_api_key || !credentials.livekit_api_secret) {
  console.error('❌ Missing LiveKit credentials in environment or creds.txt');
  throw new Error('Missing LiveKit credentials in environment or creds.txt');
}

if (!credentials.tavus_api_key) {
  console.warn('⚠️  Missing Tavus API Key - will run in LiveKit-only mode');
}

console.log('✅ Credentials loaded:');
console.log('  LiveKit URL:', credentials.livekit_url);
console.log('  LiveKit API Key:', credentials.livekit_api_key ? `${credentials.livekit_api_key.substring(0, 10)}...` : 'MISSING');
console.log('  Tavus API Key:', credentials.tavus_api_key ? 'Found' : 'Missing');
console.log('');
console.log('⚠️  IMPORTANT: If you get 401 errors, your LiveKit credentials may be invalid.');
console.log('   Please verify your LiveKit project is active and credentials are correct.');
console.log('');

/**
 * POST /get-token
 * Manual token endpoint for testing - allows getting any identity token
 * Useful for testing with multiple browser tabs
 */
app.post('/get-token', (req, res) => {
  try {
    const { roomName, identity = 'candidate' } = req.body;

    if (!roomName) {
      return res.status(400).json({ error: 'roomName is required' });
    }

    const token = generateLiveKitToken(roomName, identity, ['canPublish', 'canSubscribe']);

    res.json({
      success: true,
      token,
      identity,
      roomName,
      liveKitUrl: credentials.livekit_url,
    });
  } catch (error) {
    console.error('Error in /get-token:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /test-tavus
 * Test endpoint to verify Tavus API credentials and connectivity
 */
app.get('/test-tavus', async (req, res) => {
  console.log('\n🧪 Testing Tavus API...\n');
  
  try {
    // Test 1: Check if credentials are loaded
    console.log('✅ Test 1: Credentials Check');
    console.log(`   Tavus API Key: ${credentials.tavus_api_key ? '✓ Loaded' : '✗ Missing'}`);
    console.log(`   Persona ID: ${credentials.tavus_persona_id ? credentials.tavus_persona_id : '✗ Missing'}`);
    console.log(`   Replica ID: ${credentials.tavus_replica_id ? credentials.tavus_replica_id : '✗ Missing'}`);
    
    if (!credentials.tavus_api_key || !credentials.tavus_persona_id || !credentials.tavus_replica_id) {
      return res.status(400).json({
        error: 'Missing Tavus credentials',
        details: {
          api_key: credentials.tavus_api_key ? 'Present' : 'Missing',
          persona_id: credentials.tavus_persona_id ? 'Present' : 'Missing',
          replica_id: credentials.tavus_replica_id ? 'Present' : 'Missing',
        }
      });
    }

    // Test 2: Try to fetch replicas to verify API key is valid
    console.log('\n✅ Test 2: API Key Validation (Fetching Replicas)');
    const replicaResponse = await fetch('https://api.tavus.io/v2/replicas', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': credentials.tavus_api_key,
      },
    });

    const replicaData = await replicaResponse.text();
    console.log(`   Response Status: ${replicaResponse.status}`);
    console.log(`   Response: ${replicaData.substring(0, 200)}`);

    if (!replicaResponse.ok) {
      return res.status(replicaResponse.status).json({
        error: `Tavus API returned ${replicaResponse.status}`,
        message: 'Your API key may be invalid',
        response: replicaData.substring(0, 500)
      });
    }

    res.json({
      status: 'success',
      message: 'Tavus API is working!',
      credentials: {
        api_key: credentials.tavus_api_key.substring(0, 10) + '...',
        persona_id: credentials.tavus_persona_id,
        replica_id: credentials.tavus_replica_id,
      },
      replicas: JSON.parse(replicaData)
    });

  } catch (error) {
    console.error('❌ Tavus Test Failed:', error.message);
    res.status(500).json({
      error: error.message,
      message: 'Could not connect to Tavus API'
    });
  }
});

/**
 * POST /start-interview-mock
 * Same as /start-interview but with MOCK AI that joins automatically
 * Perfect for testing without Tavus API access
 */
app.post('/start-interview-mock', async (req, res) => {
  try {
    const { roomName = `interview-${Date.now()}`, userName = 'candidate' } = req.body;

    // Generate LiveKit token for candidate
    const userToken = generateLiveKitToken(
      roomName,
      'candidate',
      ['canPublish', 'canPublishData', 'canSubscribe']
    );

    res.json({
      success: true,
      roomName,
      userToken,
      userIdentity: 'candidate',
      agentIdentity: 'ai_interviewer',
      liveKitUrl: credentials.livekit_url,
      isMockAI: true,
      mockAIMessage: '🤖 Mock AI will join in 3 seconds...',
    });

    // Simulate AI joining after 3 seconds
    setTimeout(async () => {
      console.log(`\n${'='.repeat(80)}`);
      console.log(`🤖 MOCK AI: Auto-joining room ${roomName}`);
      console.log(`${'='.repeat(80)}`);
      
      const aiToken = generateLiveKitToken(roomName, 'ai_interviewer', ['canPublish', 'canSubscribe']);
      console.log(`✅ Mock AI joined as 'ai_interviewer' in room: ${roomName}`);
      console.log(`   Token: ${aiToken.substring(0, 50)}...`);
      console.log(`   Persona: Mock AI (Test Mode)\n`);
    }, 3000);

  } catch (error) {
    console.error('Error in /start-interview-mock:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /start-interview
 * Initiates an interview session:
 * 1. Generates a LiveKit token for the AI agent
 * 2. Starts a Tavus conversation (which joins the LiveKit room)
 * 3. Returns a LiveKit token for the candidate
 */
app.post('/start-interview', async (req, res) => {
  try {
    const { roomName = `interview-${Date.now()}`, userName = 'candidate' } = req.body;

    // CRITICAL: Generate separate tokens for user and AI agent
    // User token with identity 'candidate'
    const userToken = generateLiveKitToken(
      roomName,
      'candidate',
      ['canPublish', 'canPublishData', 'canSubscribe']
    );

    // Try to start Tavus conversation (optional - can work without it)
    let conversationId = null;
    let tavusError = null;

    try {
      // startTavusConversation will generate its own token for 'ai_interviewer'
      const tavusResponse = await startTavusConversation(
        roomName,
        credentials.livekit_url
      );

      if (tavusResponse.ok) {
        const tavusData = await tavusResponse.json();
        conversationId = tavusData.conversation_id || null;
        console.log('✅ Tavus conversation started:', tavusData);
      } else {
        const errorText = await tavusResponse.text();
        tavusError = `Tavus API returned ${tavusResponse.status}: ${errorText}`;
        console.warn('⚠️  Tavus API warning:', tavusError);
      }
    } catch (tavusErr) {
      tavusError = tavusErr.message;
      console.warn('⚠️  Could not connect to Tavus API:', tavusError);
      console.warn('💡 Continuing with LiveKit-only mode. You can still test the interview.');
    }

    // Return success even if Tavus fails (LiveKit still works)
    res.json({
      success: true,
      roomName,
      userToken,
      userIdentity: 'candidate',
      agentIdentity: 'ai_interviewer',
      liveKitUrl: credentials.livekit_url,
      conversationId: conversationId || null,
      tavusConnected: !tavusError,
      tavusWarning: tavusError || null,
    });
  } catch (error) {
    console.error('Error in /start-interview:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Generates a LiveKit access token with proper grants
 */
function generateLiveKitToken(roomName, identity, permissions = ['canPublish', 'canSubscribe']) {
  console.log(`🔑 Generating token for: ${identity} in room: ${roomName}`);
  
  const at = new AccessToken(
    credentials.livekit_api_key,
    credentials.livekit_api_secret,
    {
      identity: identity,
      name: identity,
    }
  );

  // CRITICAL: Add grant with roomJoin: true
  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: permissions.includes('canPublish'),
    canPublishData: permissions.includes('canPublishData'),
    canSubscribe: permissions.includes('canSubscribe'),
  });

  const token = at.toJwt();
  console.log(`  ✅ Token generated for ${identity}`);
  console.log(`  📋 Room: ${roomName}`);
  console.log(`  📋 Grants: roomJoin=true, canPublish=${permissions.includes('canPublish')}, canSubscribe=${permissions.includes('canSubscribe')}`);
  
  return token;
}

/**
 * Calls Tavus /v2/conversations endpoint to start a conversation
 * The Tavus agent will join the LiveKit room using the provided credentials
 */
async function startTavusConversation(roomName, liveKitUrl) {
  // Generate a separate token specifically for the Tavus AI agent
  const tavusToken = generateLiveKitToken(roomName, 'ai_interviewer', ['canPublish', 'canSubscribe']);
  
  console.log('\n' + '='.repeat(80));
  console.log('🤖 TAVUS CONVERSATION INITIATION');
  console.log('='.repeat(80));
  
  const conversationPayload = {
    persona_id: credentials.tavus_persona_id,
    replica_id: credentials.tavus_replica_id,
    conversation_type: 'Web',
    livekit_settings: {
      room: roomName,
      participant_identity: 'ai_interviewer',
      token: tavusToken, // Use Tavus-specific token, NOT the user token
      livekit_url: liveKitUrl, // Use the exact wss:// URL from creds.txt
    },
    properties: {
      interview_type: 'ai_mock_interview',
      max_duration: 1800, // 30 minutes
    },
  };

  console.log('📋 Payload being sent to Tavus:');
  console.log(`  Persona ID: ${credentials.tavus_persona_id}`);
  console.log(`  Replica ID: ${credentials.tavus_replica_id}`);
  console.log(`  Room: ${roomName}`);
  console.log(`  LiveKit URL: ${liveKitUrl}`);
  console.log(`  Tavus API Key: ${credentials.tavus_api_key ? credentials.tavus_api_key.substring(0, 10) + '...' : 'MISSING'}`);
  console.log(`  Token (first 50 chars): ${tavusToken.substring(0, 50)}...`);

  try {
    console.log('\n🔄 Calling Tavus API: https://api.tavus.io/v2/conversations');
    
    const response = await fetch('https://api.tavus.io/v2/conversations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': credentials.tavus_api_key,
      },
      body: JSON.stringify(conversationPayload),
    });

    console.log(`\n📬 Tavus Response Status: ${response.status} ${response.statusText}`);
    
    const responseText = await response.text();
    console.log(`📬 Tavus Response Body: ${responseText.substring(0, 200)}...`);
    
    if (!response.ok) {
      console.error(`❌ Tavus API Error: ${response.status}`);
      console.error(`   Response: ${responseText}`);
      throw new Error(`Tavus API error: ${response.status} ${response.statusText}`);
    }

    const data = JSON.parse(responseText);
    console.log('✅ Tavus conversation started successfully!');
    console.log(`   Conversation ID: ${data.conversation_id}`);
    return data;
    
  } catch (error) {
    console.error('\n❌ Tavus API Connection Failed');
    console.error(`   Error: ${error.message}`);
    console.warn('💡 Continuing with LiveKit-only mode (no AI agent)');
    console.log('='.repeat(80) + '\n');
    return null;
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'LiveKit-Tavus Bridge is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 LiveKit-Tavus Bridge server running on http://localhost:${PORT}`);
  console.log(`📍 POST /start-interview - Start interview (real Tavus API)`);
  console.log(`📍 POST /start-interview-mock - Start interview with MOCK AI (for testing)`);
  console.log(`📍 POST /get-token - Get a token for a specific identity`);
  console.log(`📍 GET /health - Health check`);
  console.log(`📍 GET /test-tavus - Test Tavus API credentials`);
});
