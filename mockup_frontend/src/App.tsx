import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import InterviewRoom from './pages/InterviewRoom.tsx';

const Home: React.FC = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold mb-4">Mock Interview Demo</h1>
    <p className="mb-4">Use the demo interview session to test AI chat + tracking.</p>
    <Link to="/interview/1" className="px-4 py-2 bg-blue-600 text-white rounded">Join Demo Interview</Link>
  </div>
);

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/interview/:id" element={<InterviewRoomWrapper />} />
      </Routes>
    </BrowserRouter>
  );
};

// wrapper to extract id param and pass to InterviewRoom
import { useParams } from 'react-router-dom';
const InterviewRoomWrapper: React.FC = () => {
  const params = useParams();
  const id = params.id || '1';
  return <InterviewRoom interviewId={id} /> as any;
};

export default App;
