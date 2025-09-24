import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createMeeting, generateApiToken, generateMeetingToken } from '../utils/videosdkUtils';

const VideoContext = createContext();

export const useVideoContext = () => {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideoContext must be used within a VideoProvider');
  }
  return context;
};

export const VideoProvider = ({ children }) => {
  // VideoSDK configuration from environment
  const apiKey = import.meta.env.VITE_VIDEOSDK_API_KEY;
  const secretKey = import.meta.env.VITE_VIDEOSDK_SECRET_KEY;
  const participantName = import.meta.env.VITE_PARTICIPANT_NAME || 'User';
  
  // State management
  const [currentRoom, setCurrentRoom] = useState(null);
  const [roomAId, setRoomAId] = useState(null);
  const [roomBId, setRoomBId] = useState(null);
  const [meeting, setMeeting] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState(null);

  // Initialize app: generate token and create rooms
  useEffect(() => {
    const initializeApp = async () => {
      if (!apiKey || !secretKey) {
        setError('Missing VideoSDK API Key or Secret Key. Please check your environment variables.');
        setIsInitializing(false);
        return;
      }

      try {
        setIsInitializing(true);
        setError(null);

        // Step 1: Generate API token for room creation
        console.log('Generating VideoSDK API token...');
        const apiToken = await generateApiToken(apiKey, secretKey);
        console.log('API token generated successfully');

        // Step 2: Create Room A
        console.log('Creating Room A...');
        const roomA = await createMeeting(apiToken);
        setRoomAId(roomA);
        console.log('Room A created:', roomA);

        // Step 3: Create Room B
        console.log('Creating Room B...');
        const roomB = await createMeeting(apiToken);
        setRoomBId(roomB);
        console.log('Room B created:', roomB);

        console.log('App initialized successfully');
      } catch (err) {
        console.error('Failed to initialize app:', err);
        setError(`Initialization failed: ${err.message}`);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, [apiKey, secretKey]);

  // Join a room
  const joinRoom = useCallback(async (roomType) => {
    if (isConnecting) return;
    
    setIsConnecting(true);
    setError(null);

    try {
      const roomId = roomType === 'A' ? roomAId : roomBId;
      
      if (!roomId) {
        throw new Error(`Room ${roomType} not available`);
      }

      // Generate meeting token for joining the room
      console.log(`Generating meeting token for Room ${roomType}...`);
      const meetingToken = await generateMeetingToken(apiKey, secretKey, roomId);
      console.log(`Meeting token generated for Room ${roomType}`);

      setCurrentRoom(roomType);
      
      // Return room details for the meeting component
      return {
        meetingId: roomId,
        token: meetingToken,
        participantName,
        roomType
      };
    } catch (err) {
      console.error('Failed to join room:', err);
      setError(err.message);
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [isConnecting, apiKey, secretKey, roomAId, roomBId, participantName]);

  // Leave current room
  const leaveRoom = useCallback(() => {
    setCurrentRoom(null);
    setMeeting(null);
    setError(null);
  }, []);

  // Set meeting instance
  const setMeetingInstance = useCallback((meetingInstance) => {
    setMeeting(meetingInstance);
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Retry initialization
  const retryInitialization = useCallback(async () => {
    if (!apiKey || !secretKey) {
      setError('Missing VideoSDK API Key or Secret Key. Please check your environment variables.');
      return;
    }

    try {
      setIsInitializing(true);
      setError(null);

      const apiToken = await generateApiToken(apiKey, secretKey);

      const roomA = await createMeeting(apiToken);
      setRoomAId(roomA);

      const roomB = await createMeeting(apiToken);
      setRoomBId(roomB);

    } catch (err) {
      console.error('Retry initialization failed:', err);
      setError(`Retry failed: ${err.message}`);
    } finally {
      setIsInitializing(false);
    }
  }, [apiKey, secretKey]);

  const value = {
    // State
    currentRoom,
    roomAId,
    roomBId,
    meeting,
    isConnecting,
    isInitializing,
    error,
    participantName,
    
    // Actions
    joinRoom,
    leaveRoom,
    setMeetingInstance,
    clearError,
    retryInitialization
  };

  return (
    <VideoContext.Provider value={value}>
      {children}
    </VideoContext.Provider>
  );
};
