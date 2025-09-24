import React, { useEffect, useRef, useState } from 'react';
import {
  MeetingProvider,
  MeetingConsumer,
  useMeeting,
  useParticipant
} from '@videosdk.live/react-sdk';
import { useVideoContext } from '../context/VideoContext';
import { handleMeetingError } from '../utils/videosdkUtils';

// Individual participant video component
const ParticipantVideo = ({ participantId }) => {
  const { webcamStream, micStream, webcamOn, micOn, isLocal, displayName } = useParticipant(participantId);
  const webcamRef = useRef(null);
  const micRef = useRef(null);

  console.log(`ParticipantVideo for ${participantId}:`, {
    isLocal,
    webcamOn,
    micOn,
    hasWebcamStream: !!webcamStream,
    hasMicStream: !!micStream,
    displayName
  });

  useEffect(() => {
    if (webcamStream && webcamRef.current) {
      // Set the video stream directly
      webcamRef.current.srcObject = webcamStream;
      
      // Try to play the video
      webcamRef.current.play().catch((error) => {
        console.error(`Video play error for participant ${participantId}:`, error);
      });
      
      console.log(`Video stream set for participant ${participantId}`, {
        hasVideo: !!webcamStream,
        trackId: webcamStream?.track?.id,
        enabled: webcamStream?.track?.enabled,
        videoElement: !!webcamRef.current,
        srcObject: !!webcamRef.current?.srcObject,
        videoReadyState: webcamRef.current?.readyState
      });
    } else if (webcamRef.current) {
      webcamRef.current.srcObject = null;
      console.log(`Video stream cleared for participant ${participantId}`);
    }
  }, [webcamStream, participantId]);

  useEffect(() => {
    if (micStream && micRef.current) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(micStream.track);
      micRef.current.srcObject = mediaStream;
    }
  }, [micStream]);

  return (
    <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
      {/* Video Stream */}
      <video
        ref={webcamRef}
        autoPlay
        playsInline
        muted={isLocal}
        className={`w-full h-full object-cover ${!webcamOn ? 'bg-gray-700' : ''}`}
        onLoadedMetadata={() => {
          console.log(`Video metadata loaded for participant ${participantId}`);
        }}
        onCanPlay={() => {
          console.log(`Video can play for participant ${participantId}`);
        }}
        onError={(e) => {
          console.error(`Video error for participant ${participantId}:`, e);
        }}
      />
      
      {/* Webcam Off Overlay */}
      {!webcamOn && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
          <div className="text-center text-white">
            <div className="w-16 h-16 mx-auto mb-2 bg-gray-600 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-sm font-medium">{displayName || (isLocal ? 'You' : 'Participant')}</p>
          </div>
        </div>
      )}

      {/* Participant Info Overlay */}
      <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white px-3 py-1 rounded-full text-sm flex items-center space-x-2">
        <span>{displayName || (isLocal ? 'You' : 'Participant')}</span>
        <div className="flex items-center space-x-1">
          {micOn ? (
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          ) : (
            <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.814L5.383 14H3a1 1 0 01-1-1V7a1 1 0 011-1h2.383l3-2.814a1 1 0 011-.11z" clipRule="evenodd" />
            </svg>
          )}
        </div>
      </div>

      {/* Local participant indicator */}
      {isLocal && (
        <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-xs">
          You
        </div>
      )}
    </div>
  );
};

// Meeting controls component (Google Meet style)
const MeetingControls = ({ onLeave, setRoomDetails }) => {
  const { toggleMic, toggleWebcam, leave, participants, micOn, webcamOn } = useMeeting();
  const { currentRoom, roomAId, roomBId, joinRoom, leaveRoom } = useVideoContext();
  const [isSwitchingRoom, setIsSwitchingRoom] = useState(false);

  const participantCount = Object.keys(participants).length + 1; // +1 for local participant

  const handleLeave = () => {
    leave();
    leaveRoom();
    onLeave();
  };

  const handleRoomSwitch = async (targetRoom) => {
    if (isSwitchingRoom || currentRoom === targetRoom) return;
    
    console.log(`Starting room switch from ${currentRoom} to ${targetRoom}`);
    setIsSwitchingRoom(true);
    
    try {
      // Leave current room
      console.log('Leaving current room...');
      leave();
      leaveRoom();
      
      // Small delay for clean disconnection
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Join new room and update room details
      console.log(`Joining new room ${targetRoom}...`);
      const newRoomDetails = await joinRoom(targetRoom);
      console.log('New room details:', newRoomDetails);
      
      // Update room details in parent component
      setRoomDetails(newRoomDetails);
      console.log('Room switch completed successfully');
    } catch (error) {
      console.error('Room switch failed:', error);
    } finally {
      setIsSwitchingRoom(false);
    }
  };

  return (
    <div className="flex items-center justify-center space-x-4 bg-gray-800 rounded-full px-6 py-3 shadow-lg">
      {/* Room Switcher */}
      <div className="flex items-center space-x-2 bg-gray-700 rounded-full px-4 py-2">
        <span className="text-white text-sm font-medium">Switch Room:</span>
        <button
          onClick={() => handleRoomSwitch('A')}
          disabled={isSwitchingRoom || currentRoom === 'A'}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            currentRoom === 'A' 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
          }`}
        >
          Room A
        </button>
        <button
          onClick={() => handleRoomSwitch('B')}
          disabled={isSwitchingRoom || currentRoom === 'B'}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            currentRoom === 'B' 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
          }`}
        >
          Room B
        </button>
      </div>

      {/* Divider */}
      <div className="w-px h-6 bg-gray-600"></div>

      {/* Main Controls */}
      <button
        onClick={() => {
          try {
            toggleMic();
          } catch (error) {
            console.error('Error toggling microphone:', error);
          }
        }}
        className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition-colors"
        title="Toggle Microphone"
      >
        {micOn ? (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.814L5.383 14H3a1 1 0 01-1-1V7a1 1 0 011-1h2.383l3-2.814a1 1 0 011-.11zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
          </svg>
        )}
      </button>

      <button
        onClick={() => {
          try {
            toggleWebcam();
          } catch (error) {
            console.error('Error toggling webcam:', error);
          }
        }}
        className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition-colors"
        title="Toggle Camera"
      >
        {webcamOn ? (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
            <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
          </svg>
        )}
      </button>

      {/* Leave Button */}
      <button
        onClick={handleLeave}
        className="p-3 rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors"
        title="Leave Meeting"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
};

// Main meeting view component
const MeetingView = ({ roomDetails, onLeave, setRoomDetails }) => {
  const { meeting, setMeetingInstance } = useVideoContext();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [meetingJoined, setMeetingJoined] = useState(false);

  const onMeetingJoined = () => {
    console.log('Meeting joined successfully - onMeetingJoined callback triggered!');
    setIsLoading(false);
    setMeetingJoined(true);
    setError(null);
    
    // Add a small delay to ensure streams are ready
    setTimeout(() => {
      console.log('Meeting streams should be ready now');
    }, 1000);
  };

  const onMeetingLeft = () => {
    console.log('Meeting left');
    setMeetingInstance(null);
    setMeetingJoined(false);
    setIsLoading(true);
  };

  const onError = (error) => {
    console.error('Meeting error:', error);
    const userFriendlyError = handleMeetingError(error);
    setError(userFriendlyError);
    setIsLoading(false);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <h3 className="text-xl font-semibold mb-2">Meeting Error</h3>
          <p className="text-gray-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <MeetingProvider
      config={{
        meetingId: roomDetails.meetingId,
        micEnabled: true,
        webcamEnabled: true,
        name: roomDetails.participantName,
        notification: {
          title: `VideoSDK Meeting - Room ${roomDetails.roomType}`,
          message: 'Meeting notification'
        }
      }}
      token={roomDetails.token}
      joinWithoutUserInteraction={true}
      onMeetingJoined={onMeetingJoined}
      onMeetingLeft={onMeetingLeft}
      onError={onError}
    >
      <MeetingConsumer>
        {({ participants, meeting, localParticipant }) => {
          const participantIds = Object.keys(participants);
          
          // Include local participant in the count if it exists
          const allParticipantIds = localParticipant ? 
            [localParticipant.id, ...participantIds] : 
            participantIds;
          
          console.log('Current participants:', participantIds);
          console.log('Local participant:', localParticipant?.id || 'none');
          console.log('Total participant count:', allParticipantIds.length);
          console.log('Meeting instance available:', !!meeting);
          console.log('Meeting state:', meeting?.state || 'unknown');
          console.log('Local participant state:', localParticipant?.state || 'unknown');
          console.log('Meeting joined:', meetingJoined);
          console.log('Is loading:', isLoading);
          
          // Use a more reliable way to determine if we should show the video grid
          const shouldShowVideoGrid = meetingJoined || (localParticipant && localParticipant.state === 'CONNECTED');
          
          return (
            <div className="h-screen flex flex-col bg-gray-900">
              {/* Header */}
              <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
                <div className="flex items-center space-x-4">
                  <h1 className="text-white font-semibold">
                    VideoSDK Meeting - Room {roomDetails.roomType}
                  </h1>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-gray-300 text-sm">
                      {allParticipantIds.length} participant{allParticipantIds.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="text-gray-300 text-sm">
                  Room ID: {roomDetails.meetingId}
                </div>
              </div>

              {/* Main Video Area */}
              <div className="flex-1 p-4">
                {!shouldShowVideoGrid && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-white">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                      <p className="text-gray-300">Joining Room {roomDetails.roomType}...</p>
                    </div>
                  </div>
                )}

                {shouldShowVideoGrid && (
                  <div className="h-full">
                    {allParticipantIds.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center text-white">
                          <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                          </svg>
                          <h3 className="text-lg font-medium mb-2">Waiting for others to join</h3>
                          <p className="text-gray-400">Share the room ID with others to start the meeting</p>
                        </div>
                      </div>
                    ) : (
                      <div className={`grid gap-4 h-full ${
                        allParticipantIds.length === 1 ? 'grid-cols-1' :
                        allParticipantIds.length === 2 ? 'grid-cols-2' :
                        allParticipantIds.length <= 4 ? 'grid-cols-2' :
                        allParticipantIds.length <= 6 ? 'grid-cols-3' :
                        'grid-cols-4'
                      }`}>
                        {allParticipantIds.map((participantId) => (
                          <ParticipantVideo
                            key={participantId}
                            participantId={participantId}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Controls */}
              <div className="p-4 bg-gray-800 border-t border-gray-700">
                <MeetingControls onLeave={onLeave} setRoomDetails={setRoomDetails} />
              </div>
            </div>
          );
        }}
      </MeetingConsumer>
    </MeetingProvider>
  );
};

// Pre-meeting screen (Google Meet style)
const PreMeetingScreen = ({ onJoinRoom }) => {
  const { 
    roomAId, 
    roomBId, 
    isInitializing, 
    error, 
    retryInitialization,
    participantName 
  } = useVideoContext();

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold mb-2">Setting up your meeting</h2>
          <p className="text-gray-400">Creating rooms and generating tokens...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center text-white max-w-md">
          <svg className="w-16 h-16 mx-auto mb-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <h2 className="text-xl font-semibold mb-4">Setup Error</h2>
          <p className="text-gray-300 mb-6">{error}</p>
          <button
            onClick={retryInitialization}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Ready to join?</h1>
          <p className="text-gray-400">Choose a room to start your meeting</p>
        </div>

        <div className="space-y-4">
          {/* Room A */}
          <button
            onClick={() => onJoinRoom('A')}
            className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">Room A</h3>
                <p className="text-gray-400 text-sm">ID: {roomAId}</p>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </button>

          {/* Room B */}
          <button
            onClick={() => onJoinRoom('B')}
            className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">Room B</h3>
                <p className="text-gray-400 text-sm">ID: {roomBId}</p>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-gray-500 text-xs text-center">
            Participant: <span className="text-gray-300">{participantName}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

// Main MeetingRoom component
const MeetingRoom = () => {
  const { currentRoom, joinRoom, isConnecting, error } = useVideoContext();
  const [roomDetails, setRoomDetails] = useState(null);
  const [isInMeeting, setIsInMeeting] = useState(false);

  useEffect(() => {
    const initializeRoom = async () => {
      if (currentRoom && !roomDetails && !isConnecting) {
        try {
          const details = await joinRoom(currentRoom);
          setRoomDetails(details);
          setIsInMeeting(true);
        } catch (err) {
          console.error('Failed to initialize room:', err);
        }
      }
    };

    initializeRoom();
  }, [currentRoom, roomDetails, joinRoom, isConnecting]);

  const handleJoinRoom = async (roomType) => {
    try {
      const details = await joinRoom(roomType);
      setRoomDetails(details);
      setIsInMeeting(true);
    } catch (err) {
      console.error('Failed to join room:', err);
    }
  };

  const handleLeaveMeeting = () => {
    setIsInMeeting(false);
    setRoomDetails(null);
  };

  if (isConnecting) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Connecting to Room {currentRoom}...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center text-white">
          <svg className="w-16 h-16 mx-auto mb-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <h3 className="text-lg font-semibold mb-2">Connection Error</h3>
          <p className="text-gray-300 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (isInMeeting && roomDetails) {
      return <MeetingView roomDetails={roomDetails} onLeave={handleLeaveMeeting} setRoomDetails={setRoomDetails} />;
  }

  return <PreMeetingScreen onJoinRoom={handleJoinRoom} />;
};

export default MeetingRoom;