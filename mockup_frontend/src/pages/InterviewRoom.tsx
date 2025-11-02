import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import FaceTracking from '../components/FaceTracking.tsx';
import InterviewChat from '../components/InterviewChat.tsx';
import { useWebSocket } from '../hooks/useWebSocket';
import { useAuth } from '../contexts/AuthContext';

interface InterviewRoomProps {
  interviewId: string;
}

const InterviewRoom: React.FC<InterviewRoomProps> = ({ interviewId }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { messages, sendMessage, connectionStatus } = useWebSocket(
    `ws://localhost:8000/ws/interview/${interviewId}/`
  );

  const handleFaceDetection = (isVisible: boolean) => {
    // Handle face detection events
    if (!isVisible) {
      console.warn('Face not detected');
    }
  };

  const handleHandMovement = (data: any) => {
    // Send tracking data to server
    sendMessage({
      type: 'tracking_data',
      tracking_type: 'HAND_MOVEMENT',
      data
    });
  };

  const handleInterviewComplete = () => {
    navigate(`/interview/${interviewId}/report`);
  };

  if (connectionStatus !== 'connected') {
    return <div>Connecting to interview session...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="flex-1 flex flex-col">
        <div className="h-1/3 p-4">
          <FaceTracking
            onFaceDetection={handleFaceDetection}
            onHandMovement={handleHandMovement}
          />
        </div>
        <div className="flex-1 p-4">
          <InterviewChat
            messages={messages}
            onSendMessage={(content) => sendMessage({ type: 'message', content })}
            onComplete={handleInterviewComplete}
          />
        </div>
      </div>
    </div>
  );
};

export default InterviewRoom;