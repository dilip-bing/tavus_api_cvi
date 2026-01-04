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
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [interviewStarted, setInterviewStarted] = useState(false);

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
    setInterviewStarted(false);
    onInterviewEnd?.();
  };

  if (error) {
    return (
      <div className="ai-interview-container">
        <div className="ai-interview-error">
          <h2>Error Starting Interview</h2>
          <p>{error}</p>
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
              onClick={startInterview}
              disabled={isLoading}
              className="start-interview-btn"
            >
              {isLoading ? 'Starting Interview...' : 'Start Interview'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-interview-container">
      {userToken && roomName && (
        <LiveKitRoom
          video={true}
          audio={true}
          token={userToken}
          serverUrl="ws://localhost:7880" // This should be auto-detected or passed
          data-lk-theme="dark"
          onDisconnected={endInterview}
          className="livekit-room"
        >
          <InterviewRoomContent onEnd={endInterview} />
        </LiveKitRoom>
      )}
    </div>
  );
};

/**
 * InterviewRoomContent
 * Custom room layout component that renders the interview video feed
 */
function InterviewRoomContent({ onEnd }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  return (
    <div className="interview-room-content">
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
