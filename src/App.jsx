import React from 'react';
import { VideoProvider } from './context/VideoContext';
import RoomSwitcher from './components/RoomSwitcher';
import MeetingRoom from './components/MeetingRoom';

function App() {
  return (
    <VideoProvider>
      <div className="min-h-screen bg-gray-900">
        <MeetingRoom />
      </div>
    </VideoProvider>
  );
}

export default App;
