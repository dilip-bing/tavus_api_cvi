import express from 'express';
import { AccessToken } from 'livekit-server-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Load credentials
function loadCredentials() {
  const credPath = path.join(__dirname, 'creds.txt');
  const credText = fs.readFileSync(credPath, 'utf-8');
  
  const credentials = {};
  
  const urlMatch = credText.match(/LIVEKIT_URL=(.*)/);
  credentials.livekit_url = urlMatch ? urlMatch[1].trim() : '';
  
  const keyMatch = credText.match(/LIVEKIT_API_KEY=(.*)/);
  credentials.livekit_api_key = keyMatch ? keyMatch[1].trim() : '';
  
  const secretMatch = credText.match(/LIVEKIT_API_SECRET=(.*)/);
  credentials.livekit_api_secret = secretMatch ? secretMatch[1].trim() : '';
  
  const tavusSection = credText.split('TAVUS')[1];
  if (tavusSection) {
    const apiKeyMatch = tavusSection.match(/API Key - (.*)/);
    credentials.tavus_api_key = apiKeyMatch ? apiKeyMatch[1].trim() : '';
    
    const personaMatch = tavusSection.match(/Persona ID\s*-\s*(.*)/);
    credentials.tavus_persona_id = personaMatch ? personaMatch[1].trim() : '';
    
    const replicaMatch = tavusSection.match(/Replica ID\s*-\s*(.*)/);
    credentials.tavus_replica_id = replicaMatch ? replicaMatch[1].trim() : '';
  }
  
  return credentials;
}

const creds = loadCredentials();

console.log('✅ Loaded credentials:');
console.log(`   LiveKit URL: ${creds.livekit_url}`);
console.log(`   Tavus Persona: ${creds.tavus_persona_id}`);
console.log(`   Tavus Replica: ${creds.tavus_replica_id}`);

/**
 * POST /start-conversation
 * Starts a real-time conversation with Tavus digital human
 */
app.post('/start-conversation', async (req, res) => {
  try {
    const roomName = `conversation-${Date.now()}`;
    
    console.log(`\n🚀 Starting conversation in room: ${roomName}`);
    
    // Generate LiveKit token for Tavus AI with roomJoin grants
    const aiToken = new AccessToken(
      creds.livekit_api_key,
      creds.livekit_api_secret,
      {
        identity: 'tavus-ai',
        name: 'Digital Human',
      }
    );
    
    aiToken.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });
    
    const token = aiToken.toJwt();
    console.log(`✅ Generated LiveKit token for AI`);
    
    // Call Tavus CVI API to start conversation
    const tavusPayload = {
      replica_id: creds.tavus_replica_id,
      persona_id: creds.tavus_persona_id,
      conversation_name: `Digital Human ${roomName}`,
      conversational_context: "You are a friendly digital assistant. Keep responses concise and natural.",
      properties: {
        max_call_duration: 3600,
        participant_left_timeout: 60,
        enable_recording: false,
      }
    };
    
    console.log(`🤖 Calling Tavus API: https://api.tavus.io/v2/conversations`);
    
    const tavusResponse = await fetch('https://api.tavus.io/v2/conversations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': creds.tavus_api_key,
      },
      body: JSON.stringify({
        ...tavusPayload,
        livekit_config: {
          url: creds.livekit_url,
          token: token,
        }
      }),
    });
    
    if (!tavusResponse.ok) {
      const errorText = await tavusResponse.text();
      console.error(`❌ Tavus API error: ${tavusResponse.status}`);
      console.error(`   Response: ${errorText}`);
      throw new Error(`Tavus API error: ${tavusResponse.status} - ${errorText}`);
    }
    
    const tavusData = await tavusResponse.json();
    console.log(`✅ Tavus conversation started!`);
    console.log(`   Conversation ID: ${tavusData.conversation_id}`);
    
    // Generate token for user (viewer)
    const userToken = new AccessToken(
      creds.livekit_api_key,
      creds.livekit_api_secret,
      {
        identity: 'viewer',
        name: 'User',
      }
    );
    
    userToken.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });
    
    res.json({
      success: true,
      roomName,
      userToken: userToken.toJwt(),
      liveKitUrl: creds.livekit_url,
      conversationId: tavusData.conversation_id,
    });
    
  } catch (error) {
    console.error('❌ Error starting conversation:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Tavus CVI Server running on http://localhost:${PORT}`);
  console.log(`📍 POST /start-conversation - Start real-time digital human conversation\n`);
});
