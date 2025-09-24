import React, { useState } from 'react';
import { useVideoContext } from '../context/VideoContext';

const RoomSwitcher = () => {
  const { 
    currentRoom, 
    joinRoom, 
    leaveRoom, 
    isConnecting, 
    isInitializing, 
    error, 
    clearError, 
    roomAId, 
    roomBId, 
    retryInitialization 
  } = useVideoContext();
  const [switching, setSwitching] = useState(false);

  const handleRoomSwitch = async (targetRoom) => {
    if (isConnecting || switching) return;
    
    // Don't switch if already in the target room
    if (currentRoom === targetRoom) return;

    setSwitching(true);
    clearError();

    try {
      // Leave current room if in one
      if (currentRoom) {
        console.log(`Leaving Room ${currentRoom}...`);
        leaveRoom();
        
        // Small delay to ensure clean disconnection
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Join new room
      console.log(`Joining Room ${targetRoom}...`);
      await joinRoom(targetRoom);
      
    } catch (err) {
      console.error('Room switch failed:', err);
    } finally {
      setSwitching(false);
    }
  };

  const getRoomButtonClass = (roomType) => {
    const baseClass = "px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center space-x-2";
    
    if (isInitializing || isConnecting || switching) {
      return `${baseClass} bg-gray-300 text-gray-500 cursor-not-allowed`;
    }
    
    if (currentRoom === roomType) {
      return `${baseClass} bg-blue-600 text-white shadow-lg transform scale-105`;
    }
    
    return `${baseClass} bg-white text-blue-600 border-2 border-blue-600 hover:bg-blue-50 hover:shadow-md`;
  };

  const getRoomIcon = (roomType) => {
    if (isInitializing || isConnecting || switching) {
      return (
        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      );
    }

    return (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-6a1 1 0 00-1-1H9a1 1 0 00-1 1v6a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
      </svg>
    );
  };

  const getStatusText = () => {
    if (isInitializing) return 'Initializing app...';
    if (switching) return 'Switching rooms...';
    if (isConnecting) return 'Connecting...';
    if (currentRoom) return `Currently in Room ${currentRoom}`;
    return 'Select a room to join';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">VideoSDK Room Switcher</h1>
        <p className="text-gray-600">Seamlessly switch between rooms without page reload</p>
      </div>

      {/* Status Display */}
      <div className="mb-6">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <div className={`w-3 h-3 rounded-full ${
            isInitializing ? 'bg-blue-400 animate-pulse' :
            currentRoom ? 'bg-green-400 animate-pulse' : 
            isConnecting || switching ? 'bg-yellow-400 animate-pulse' : 
            'bg-gray-400'
          }`}></div>
          <span className="text-sm font-medium text-gray-700">{getStatusText()}</span>
        </div>

        {/* Room IDs Display */}
        {(roomAId || roomBId) && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Room IDs:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              {roomAId && (
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-blue-600">Room A:</span>
                  <code className="bg-white px-2 py-1 rounded border">{roomAId.slice(-8)}</code>
                </div>
              )}
              {roomBId && (
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-green-600">Room B:</span>
                  <code className="bg-white px-2 py-1 rounded border">{roomBId.slice(-8)}</code>
                </div>
              )}
            </div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-red-700">{error}</span>
              </div>
              {error.includes('Initialization') && (
                <button
                  onClick={retryInitialization}
                  className="text-xs bg-red-100 hover:bg-red-200 text-red-700 px-2 py-1 rounded transition-colors"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Room Selection Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Room A Button */}
        <button
          onClick={() => handleRoomSwitch('A')}
          disabled={isInitializing || isConnecting || switching}
          className={getRoomButtonClass('A')}
        >
          {getRoomIcon('A')}
          <div className="text-left">
            <div className="font-semibold">Room A</div>
            <div className="text-xs opacity-75">Join Room A</div>
          </div>
        </button>

        {/* Room B Button */}
        <button
          onClick={() => handleRoomSwitch('B')}
          disabled={isInitializing || isConnecting || switching}
          className={getRoomButtonClass('B')}
        >
          {getRoomIcon('B')}
          <div className="text-left">
            <div className="font-semibold">Room B</div>
            <div className="text-xs opacity-75">Join Room B</div>
          </div>
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">How it works:</h3>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• Click any room button to join that room</li>
          <li>• Switch between rooms seamlessly without page reload</li>
          <li>• Camera and microphone will be enabled by default</li>
          <li>• Media continuity is maintained when possible during switches</li>
        </ul>
      </div>

      {/* Current Room Info */}
      {currentRoom && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-sm text-green-800">
              Successfully connected to Room {currentRoom}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomSwitcher;
