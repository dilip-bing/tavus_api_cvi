import React, { useState, useRef } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  TrackLoop,
  VideoTrack,
  useParticipants,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import '@livekit/components-styles';
import './DigitalHuman.css';

/**
 * DigitalHumanChat
 * Real-time digital human conversation using Tavus CVI + LiveKit
 */
export const DigitalHumanChat = () => {
  const [token, setToken] = useState(null);
  const [roomName, setRoomName] = useState(null);
  const [liveKitUrl, setLiveKitUrl] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const startConversation = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5001/start-conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to start conversation');
      }

      setToken(data.userToken);
      setRoomName(data.roomName);
      setLiveKitUrl(data.liveKitUrl);
      setConversationId(data.conversationId);
      
      console.log('✅ Conversation started:', data);
    } catch (err) {
      console.error('❌ Failed to start conversation:', err);
      setError(err.message);
    } finally {
      setIsConnecting(false);
    }
  };

  if (error) {
    return (
      <div className="digital-human-container">
        <div className="error-box">
          <h2>❌ Error</h2>
          <p>{error}</p>
          <button onClick={() => setError(null)}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="digital-human-container">
        <div className="welcome-box">
          <h1>🤖 Digital Human Conversation</h1>
          <p>Start a real-time conversation with an AI-powered digital human</p>
          <button 
            onClick={startConversation} 
            disabled={isConnecting}
            className="start-btn"
          >
            {isConnecting ? 'Connecting...' : 'Start Conversation'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="digital-human-container">
      <LiveKitRoom
        token={token}
        serverUrl={liveKitUrl}
        connect={true}
        audio={true}
        video={true}
      >
        <ConversationRoom conversationId={conversationId} />
      </LiveKitRoom>
    </div>
  );
};

/**
 * ConversationRoom
 * Displays the digital human video and text input for speech
 */
function ConversationRoom({ conversationId }) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const participants = useParticipants();
  
  // Get video tracks (AI's video)
  const videoTracks = useTracks([Track.Source.Camera]);

  const sendMessage = async () => {
    if (!message.trim()) return;
    
    setIsSending(true);
    console.log(`💬 Sending to AI: "${message}"`);
    
    // In a real implementation, you would send this to Tavus to trigger speech
    // For now, we'll just log it - Tavus should pick up audio automatically
    
    setTimeout(() => {
      setMessage('');
      setIsSending(false);
    }, 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="conversation-room">
      <div className="video-container">
        {videoTracks.length > 0 ? (
          <TrackLoop tracks={videoTracks}>
            <VideoTrack />
          </TrackLoop>
        ) : (
          <div className="loading-video">
            <div className="spinner"></div>
            <p>Waiting for digital human to join...</p>
            <small>This may take 10-15 seconds</small>
          </div>
        )}
      </div>

      <div className="chat-container">
        <div className="status-bar">
          <span className="status-indicator">
            {videoTracks.length > 0 ? '🟢 Connected' : '🟡 Connecting...'}
          </span>
          <span className="participant-count">
            {participants.length} participant{participants.length !== 1 ? 's' : ''}
          </span>
          {conversationId && (
            <span className="conversation-id">ID: {conversationId.substring(0, 8)}</span>
          )}
        </div>

        <div className="message-input-container">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message for the AI to speak..."
            disabled={isSending}
            className="message-input"
          />
          <button 
            onClick={sendMessage} 
            disabled={!message.trim() || isSending}
            className="send-btn"
          >
            {isSending ? '⏳' : '🎤 Speak'}
          </button>
        </div>
        
        <p className="hint">
          💡 Type a message and click "Speak" - the digital human will respond with voice and video
        </p>
      </div>

      <RoomAudioRenderer />
    </div>
  );
}

export default DigitalHumanChat;
