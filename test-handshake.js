#!/usr/bin/env node

/**
 * LiveKit + Tavus Handshake Test
 * 
 * This script tests the complete handshake between your backend and Tavus:
 * 1. Generates a LiveKit token with proper grants
 * 2. Calls Tavus API to start a conversation
 * 3. Monitors the response
 * 
 * Usage: node test-handshake.js
 */

const { AccessToken } = require('livekit-server-sdk');
const http = require('http');
const https = require('https');
require('dotenv').config();

// Validate environment variables
const requiredEnvVars = [
  'LIVEKIT_URL',
  'LIVEKIT_API_KEY',
  'LIVEKIT_API_SECRET',
  'TAVUS_API_KEY',
  'TAVUS_PERSONA_ID',
  'TAVUS_REPLICA_ID'
];

const missingVars = requiredEnvVars.filter(v => !process.env[v]);
if (missingVars.length > 0) {
  console.error('❌ Missing environment variables:', missingVars.join(', '));
  process.exit(1);
}

console.log('\n' + '='.repeat(80));
console.log('🚀 LiveKit + Tavus Handshake Test');
console.log('='.repeat(80) + '\n');

async function makeHttpsRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: responseData,
        });
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Request timeout after 15 seconds'));
    });
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testConnection() {
  const roomName = `test-room-${Date.now()}`;
  
  console.log('📋 Environment Check:');
  console.log(`   ✓ LiveKit URL: ${process.env.LIVEKIT_URL}`);
  console.log(`   ✓ LiveKit API Key: ${process.env.LIVEKIT_API_KEY.substring(0, 10)}...`);
  console.log(`   ✓ Tavus Persona: ${process.env.TAVUS_PERSONA_ID}`);
  console.log(`   ✓ Tavus Replica: ${process.env.TAVUS_REPLICA_ID}\n`);

  // Step 1: Generate LiveKit Token
  console.log('Step 1️⃣  Generate LiveKit Token for Tavus');
  console.log('-'.repeat(80));
  
  try {
    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      {
        identity: 'tavus_agent',
        name: 'Tavus Digital Human',
      }
    );

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canPublishData: true,
      canSubscribe: true,
    });

    const tavusToken = at.toJwt();
    
    console.log(`✅ Token Generated Successfully`);
    console.log(`   Room: ${roomName}`);
    console.log(`   Identity: tavus_agent`);
    console.log(`   Token (first 50 chars): ${tavusToken.substring(0, 50)}...`);
    console.log(`   Grants: roomJoin=true, canPublish=true, canSubscribe=true\n`);

    // Step 2: Call Tavus API
    console.log('Step 2️⃣  Call Tavus API to Start Conversation');
    console.log('-'.repeat(80));

    const tavusPayload = {
      replica_id: process.env.TAVUS_REPLICA_ID,
      persona_id: process.env.TAVUS_PERSONA_ID,
      conversation_name: `Test Conversation ${roomName}`,
      conversational_context: 'You are a helpful digital assistant. Keep responses concise.',
      properties: {
        max_call_duration: 3600,
        participant_left_timeout: 60,
        enable_recording: false,
      },
      livekit_config: {
        url: process.env.LIVEKIT_URL,
        token: tavusToken,
      }
    };

    console.log(`🔄 Sending request to: https://api.tavus.io/v2/conversations`);
    console.log(`   Method: POST`);
    console.log(`   Payload size: ${JSON.stringify(tavusPayload).length} bytes\n`);

    const tavusResponse = await makeHttpsRequest(
      {
        hostname: 'api.tavus.io',
        port: 443,
        path: '/v2/conversations',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.TAVUS_API_KEY,
          'Content-Length': Buffer.byteLength(JSON.stringify(tavusPayload)),
        },
      },
      tavusPayload
    );

    console.log(`📬 Tavus Response Received`);
    console.log(`   Status: ${tavusResponse.status}`);
    console.log(`   Headers: ${JSON.stringify(tavusResponse.headers, null, 2)}\n`);

    if (tavusResponse.status === 200 || tavusResponse.status === 201) {
      const data = JSON.parse(tavusResponse.body);
      console.log('✅ SUCCESS! Tavus Conversation Started');
      console.log(`   Conversation ID: ${data.conversation_id}`);
      console.log(`   Response Data:`, JSON.stringify(data, null, 2));
      console.log('\n' + '='.repeat(80));
      console.log('✨ NEXT STEPS:');
      console.log('='.repeat(80));
      console.log(`1. Open LiveKit Dashboard: https://dashboard.livekit.io`);
      console.log(`2. Go to Rooms tab`);
      console.log(`3. Look for room: ${roomName}`);
      console.log(`4. You should see participant 'tavus_agent' in the room`);
      console.log(`5. If you see it, the handshake worked! 🎉\n`);
    } else {
      console.error('❌ Tavus API Error');
      console.error(`   Status: ${tavusResponse.status}`);
      console.error(`   Response: ${tavusResponse.body}\n`);
    }

  } catch (error) {
    console.error('❌ Error During Test:');
    console.error(`   ${error.message}`);
    console.error('\n📊 Diagnosis:');
    
    if (error.message.includes('ETIMEDOUT') || error.message.includes('timeout')) {
      console.error('   → Network is BLOCKING the Tavus API endpoint');
      console.error('   → Try: Use a VPN or deploy to a cloud server');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.error('   → Cannot connect to Tavus API server');
      console.error('   → Check your internet connection');
    } else if (error.message.includes('401')) {
      console.error('   → Invalid Tavus API key');
      console.error('   → Check TAVUS_API_KEY in .env file');
    } else {
      console.error('   → Check the error message above for details');
    }
    console.error('');
  }
}

// Run the test
testConnection();
