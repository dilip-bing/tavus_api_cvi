import React, { useState } from 'react';
import AIInterviewComponent from './AIInterviewComponent';
import './App.css';

/**
 * App Component - Example Integration
 * Shows how to integrate the AIInterviewComponent into a full application
 */

function App() {
  const [interviewData, setInterviewData] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const handleInterviewStart = (data) => {
    console.log('🎬 Interview started with data:', data);
    setInterviewData(data);
    // You can emit events, track analytics, etc.
  };

  const handleInterviewEnd = () => {
    console.log('🏁 Interview ended');
    setShowResults(true);
    // You can send results to backend, trigger analytics, etc.
    setTimeout(() => {
      setInterviewData(null);
      setShowResults(false);
    }, 2000);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Mock Interview Platform</h1>
        <p>Practice your interview skills with our AI interviewer</p>
      </header>

      <main className="app-main">
        {showResults ? (
          <div className="results-card">
            <h2>Interview Completed!</h2>
            <p>Thank you for taking the AI mock interview.</p>
            {interviewData && (
              <div className="results-details">
                <p>Room: {interviewData.roomName}</p>
                <p>Agent: {interviewData.agentIdentity}</p>
                <p>Duration: Calculating...</p>
              </div>
            )}
            <button onClick={() => setShowResults(false)}>
              Take Another Interview
            </button>
          </div>
        ) : (
          <AIInterviewComponent
            serverUrl="http://localhost:5000"
            onInterviewStart={handleInterviewStart}
            onInterviewEnd={handleInterviewEnd}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>© 2026 AI Interview Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
