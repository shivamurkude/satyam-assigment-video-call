/**
 * VideoSDK utility functions for creating, validating, and managing meetings
 */

import { SignJWT } from 'jose';

// VideoSDK API endpoints
const API_BASE_URL = 'https://api.videosdk.live/v2';

/**
 * Generate VideoSDK JWT token for API operations (room creation)
 * @param {string} apiKey - VideoSDK API Key
 * @param {string} secretKey - VideoSDK Secret Key
 * @returns {Promise<string>} - Generated JWT token for API operations
 */
export const generateApiToken = async (apiKey, secretKey) => {
  try {
    const payload = {
      apikey: apiKey,
      permissions: ['allow_join'],
      version: 2,
      roles: ['crawler']
    };

    // Create secret key for signing
    const secret = new TextEncoder().encode(secretKey);

    // Generate JWT token
    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('120m') // Token expires in 2 hours
      .sign(secret);

    console.log('Generated API JWT token successfully');
    return token;
  } catch (error) {
    console.error('Error generating API JWT token:', error);
    throw new Error(`Failed to generate API token: ${error.message}`);
  }
};

/**
 * Generate VideoSDK JWT token for meeting participation
 * @param {string} apiKey - VideoSDK API Key
 * @param {string} secretKey - VideoSDK Secret Key
 * @param {string} roomId - Room ID
 * @param {string} participantId - Participant ID (optional)
 * @returns {Promise<string>} - Generated JWT token for meeting participation
 */
export const generateMeetingToken = async (apiKey, secretKey, roomId, participantId = null) => {
  try {
    const payload = {
      apikey: apiKey,
      permissions: ['allow_join'],
      version: 2,
      roles: ['rtc']
    };

    // Add roomId if provided
    if (roomId) {
      payload.roomId = roomId;
    }

    // Add participantId if provided
    if (participantId) {
      payload.participantId = participantId;
    }

    // Create secret key for signing
    const secret = new TextEncoder().encode(secretKey);

    // Generate JWT token
    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('120m') // Token expires in 2 hours
      .sign(secret);

    console.log('Generated Meeting JWT token successfully');
    return token;
  } catch (error) {
    console.error('Error generating Meeting JWT token:', error);
    throw new Error(`Failed to generate meeting token: ${error.message}`);
  }
};

/**
 * Create a new meeting
 * @param {string} token - VideoSDK authentication token
 * @returns {Promise<string>} - Meeting ID
 */
export const createMeeting = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to create meeting: ${response.statusText}`);
    }

    const data = await response.json();
    return data.roomId;
  } catch (error) {
    console.error('Error creating meeting:', error);
    throw error;
  }
};

/**
 * Validate if a meeting exists and is accessible
 * @param {string} meetingId - Meeting ID to validate
 * @param {string} token - VideoSDK authentication token
 * @returns {Promise<boolean>} - True if meeting is valid
 */
export const validateMeeting = async (meetingId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms/validate/${meetingId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    return data.roomId === meetingId;
  } catch (error) {
    console.error('Error validating meeting:', error);
    return false;
  }
};

/**
 * Get meeting details
 * @param {string} meetingId - Meeting ID
 * @param {string} token - VideoSDK authentication token
 * @returns {Promise<Object>} - Meeting details
 */
export const getMeetingDetails = async (meetingId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms/${meetingId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get meeting details: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting meeting details:', error);
    throw error;
  }
};

/**
 * Generate a random meeting ID (for testing purposes)
 * @returns {string} - Random meeting ID
 */
export const generateRandomMeetingId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

/**
 * Check if token is valid format
 * @param {string} token - Token to validate
 * @returns {boolean} - True if token format is valid
 */
export const isValidTokenFormat = (token) => {
  if (!token || typeof token !== 'string') {
    return false;
  }
  
  // Basic token format validation (adjust based on VideoSDK token format)
  return token.length > 10 && token.includes('-');
};

/**
 * Get default meeting configuration
 * @returns {Object} - Default meeting configuration
 */
export const getDefaultMeetingConfig = () => {
  return {
    micEnabled: true,
    webcamEnabled: true,
    name: 'User',
    notification: {
      title: 'VideoSDK Meeting',
      message: 'Meeting notification'
    }
  };
};

/**
 * Handle meeting errors
 * @param {Error} error - Error object
 * @returns {string} - User-friendly error message
 */
export const handleMeetingError = (error) => {
  console.error('Meeting error:', error);
  
  if (error.message.includes('token')) {
    return 'Invalid authentication token. Please check your VideoSDK token.';
  }
  
  if (error.message.includes('network') || error.message.includes('fetch')) {
    return 'Network error. Please check your internet connection.';
  }
  
  if (error.message.includes('permission')) {
    return 'Permission denied. Please allow camera and microphone access.';
  }
  
  return 'An unexpected error occurred. Please try again.';
};
