import React, { useState, useEffect } from 'react';
import {
  LiveKitRoom,
  VideoConference,
  ParticipantTile,
  GridLayout,
  useTracks,
  RoomAudioRenderer,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import '@livekit/components-styles';
import './AIInterviewComponent.css';

/**
 * AIInterviewComponent
 * Connects to a LiveKit room and displays the AI interviewer video feed
 * Handles user camera/microphone controls
 */
export const AIInterviewComponent = ({ 
  serverUrl = 'http://localhost:5000',
  onInterviewStart,
  onInterviewEnd 
}) => {
  const [userToken, setUserToken] = useState(null);
  const [roomName, setRoomName] = useState(null);
  const [liveKitUrl, setLiveKitUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');

  /**
   * Connection event handlers for tracking LiveKit connection status
   */
  const handleConnected = () => {
    console.log('✅ Successfully connected to LiveKit room');
    console.log('  Room:', roomName);
    console.log('  URL:', liveKitUrl);
    setConnectionStatus('connected');
    setError(null);
  };

  const handleDisconnected = () => {
    console.log('⚠️ Disconnected from LiveKit room');
    setConnectionStatus('disconnected');
  };

  /**
   * Initiates the interview by calling the backend handshake
   */
  const startInterview = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${serverUrl}/start-interview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomName: `interview-${Date.now()}`,
          userName: 'candidate',
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to start interview');
      }

      setUserToken(data.userToken);
      setRoomName(data.roomName);
      setLiveKitUrl(data.liveKitUrl);
      setInterviewStarted(true);
      onInterviewStart?.(data);
    } catch (err) {
      console.error('Failed to start interview:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Starts interview with MOCK AI for testing
   */
  const startInterviewWithMockAI = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${serverUrl}/start-interview-mock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomName: `interview-${Date.now()}`,
          userName: 'candidate',
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to start interview');
      }

      setUserToken(data.userToken);
      setRoomName(data.roomName);
      setLiveKitUrl(data.liveKitUrl);
      setInterviewStarted(true);
      onInterviewStart?.(data);
    } catch (err) {
      console.error('Failed to start interview:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const endInterview = () => {
    setUserToken(null);
    setRoomName(null);
    setLiveKitUrl(null);
    setInterviewStarted(false);
    onInterviewEnd?.();
  };

  if (error) {
    return (
      <div className="ai-interview-container">
        <div className="ai-interview-error">
          <h2>Error Starting Interview</h2>
          <p>{error}</p>
          {error.includes('401') || error.includes('Unauthorized') ? (
            <div style={{ marginTop: '16px', padding: '12px', background: '#fff3cd', borderRadius: '8px', fontSize: '14px', textAlign: 'left' }}>
              <strong>💡 Troubleshooting:</strong>
              <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                <li>Your LiveKit credentials may be invalid or expired</li>
                <li>Check if your LiveKit project is still active</li>
                <li>Verify credentials in creds.txt match your LiveKit dashboard</li>
              </ul>
            </div>
          ) : null}
          <button onClick={() => setError(null)}>Dismiss</button>
        </div>
      </div>
    );
  }

  if (!interviewStarted) {
    return (
      <div className="ai-interview-container">
        <div className="ai-interview-welcome">
          <div className="welcome-content">
            <h2>AI Mock Interview</h2>
            <p>Get ready for your interview with our AI interviewer.</p>
            <ul>
              <li>✓ Ensure your camera and microphone are enabled</li>
              <li>✓ Choose a quiet, well-lit environment</li>
              <li>✓ Sit at an appropriate distance from your camera</li>
            </ul>
            
            <button
              onClick={startInterviewWithMockAI}
              disabled={isLoading}
              className="start-interview-btn"
              style={{ marginBottom: '10px' }}
            >
              {isLoading ? 'Starting Interview...' : '🧪 Start with Mock AI (Testing)'}
            </button>

            <button
              onClick={startInterview}
              disabled={isLoading}
              className="start-interview-btn"
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
            >
              {isLoading ? 'Starting Interview...' : '▶️ Start with Real Tavus AI'}
            </button>

            <div style={{ marginTop: '20px', fontSize: '12px', color: '#666', textAlign: 'left', background: '#f5f5f5', padding: '12px', borderRadius: '6px' }}>
              <p style={{ margin: '0 0 8px 0' }}>
                <strong>🧪 Mock AI:</strong> Use this for testing when Tavus is not available. AI joins automatically after 3 seconds.
              </p>
              <p style={{ margin: '0' }}>
                <strong>🤖 Real Tavus:</strong> Uses your actual Tavus persona and replica (requires network access to api.tavus.io).
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-interview-container">
      {userToken && roomName && liveKitUrl && (
        <LiveKitRoom
          video={true}
          audio={true}
          token={userToken}
          serverUrl={liveKitUrl} // CRITICAL: Use exact wss:// URL from backend
          data-lk-theme="dark"
          onConnected={handleConnected}
          onDisconnected={handleDisconnected}
          className="livekit-room"
        >
          <InterviewRoomContent 
            onEnd={endInterview} 
            connectionStatus={connectionStatus}
          />
        </LiveKitRoom>
      )}
    </div>
  );
};

/**
 * InterviewRoomContent
 * Custom room layout component that renders the interview video feed
 */
function InterviewRoomContent({ onEnd, connectionStatus }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  return (
    <div className="interview-room-content">
      <div className="connection-indicator" data-status={connectionStatus}>
        {connectionStatus === 'connected' ? '🟢 Connected to LiveKit' : '🔴 Connecting...'}
      </div>
      <div className="interview-video-grid">
        <VideoConference />
      </div>
      <div className="interview-controls">
        <button onClick={onEnd} className="end-interview-btn">
          End Interview
        </button>
      </div>
      <RoomAudioRenderer />
    </div>
  );
}

export default AIInterviewComponent;
