# VideoSDK Room Switcher

A complete frontend-only React application using VideoSDK.live to implement seamless participant room switching between two rooms. The app automatically generates tokens using API_KEY + SECRET and creates both rooms on initialization, with no backend server required.

## 🚀 Features

1. **Join Room A or Room B** using VideoSDK React SDK
2. **Switch rooms seamlessly** (no page reloads)
3. **Automatic initialization**:
   - Generate VideoSDK JWT token using API_KEY + SECRET_KEY with `jose` library (browser-compatible)
   - Create Room A and Room B via VideoSDK REST API
4. **Maintain video/audio** as much as possible across rooms
5. **No backend server** — everything runs in the browser
6. **Google Meet-like UI** with full-screen meeting room experience

## 🧱 Tech Stack

- **React** with Hooks and Context API
- **VideoSDK React SDK** for video conferencing
- **JavaScript Fetch API** for REST API calls
- **jose** for browser-compatible JWT token generation
- **Vite** for fast development and building
- **Tailwind CSS** for styling

## 📁 Project Structure

```
src/
├── components/
│   ├── MeetingRoom.jsx          # Google Meet-like interface with full-screen meeting room
│   └── RoomSwitcher.jsx         # Room selection and switching controls
├── context/
│   └── VideoContext.jsx         # Global state: roomId, token, etc.
├── utils/
│   └── videosdkUtils.js         # REST API calls: token, create room
├── App.jsx                      # Main application component
├── main.jsx                     # Application entry point
└── index.css                    # Global styles with Tailwind
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- VideoSDK.live account and API token

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd videosdk-room-switcher
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your VideoSDK credentials:
   ```env
   VITE_VIDEOSDK_API_KEY=your_api_key_here
   VITE_VIDEOSDK_SECRET_KEY=your_secret_key_here
   VITE_PARTICIPANT_NAME=Your Name
   ```

4. **Get VideoSDK API Key and Secret**
   - Go to [VideoSDK.live Dashboard](https://app.videosdk.live/api-keys)
   - Create an account or sign in
   - Generate an API Key and Secret Key
   - Copy both to your `.env` file

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 🧠 Logic

### App Initialization (On Load)

1. **Generate VideoSDK JWT Token**: 
   - Generate JWT token using API_KEY and SECRET_KEY with `jsonwebtoken` library
   - Token includes permissions, roles, and expiration time
   - Store token in React Context for use throughout the app

2. **Create Two Rooms**:
   - Create Room A using `https://api.videosdk.live/v2/rooms` with the generated token
   - Create Room B using `https://api.videosdk.live/v2/rooms` with the generated token
   - Store both room IDs in Context

### Room Switching Logic

The room switching functionality is implemented using the following approach:

1. **State Management**: The `VideoContext` manages global state including:
   - Generated token (from API_KEY + SECRET)
   - Room A and Room B IDs (created on initialization)
   - Current active room
   - Meeting instances and connection status

2. **Room Switching Process**:
   ```javascript
   const handleRoomSwitch = async (targetRoom) => {
     // 1. Leave current room if active
     if (currentRoom) {
       leaveRoom();
       await delay(500); // Allow clean disconnection
     }
     
     // 2. Join new room using VideoSDK React SDK
     await joinRoom(targetRoom);
   };
   ```

3. **Media Continuity**: 
   - VideoSDK React SDK handles media stream management
   - Camera/microphone settings are preserved when possible during room switches
   - Brief reconnection delay (~1-2 seconds) during room switch

### Key Components

#### VideoContext
- Manages global VideoSDK state including token and room IDs
- Handles automatic token generation using API_KEY + SECRET
- Creates Room A and Room B on app initialization
- Provides room switching functionality
- Manages error states and loading states

#### MeetingRoom Component
- Renders video/audio streams for all participants
- Provides meeting controls (mic, camera, leave)
- Handles participant management
- Shows connection status and participant count

#### RoomSwitcher Component
- Provides intuitive room selection interface
- Shows current room status
- Handles room switching logic
- Displays connection errors and status

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_VIDEOSDK_API_KEY` | Your VideoSDK API Key | Yes | - |
| `VITE_VIDEOSDK_SECRET_KEY` | Your VideoSDK Secret Key | Yes | - |
| `VITE_PARTICIPANT_NAME` | Your display name | No | "User" |

### Room Management

- **Auto-generated Rooms**: Room A and Room B are created automatically on app initialization
- **Room Persistence**: Room IDs are stored in React Context for the session
- **Token Generation**: Token is generated automatically using API_KEY + SECRET_KEY

## 🔐 Token Security Notes

**⚠️ Important Security Consideration**: This frontend-only implementation exposes your VideoSDK API_KEY and SECRET_KEY in the browser, which is a security risk for production deployments.

### Security Risks:
- API_KEY and SECRET_KEY are visible in the browser's developer tools
- JWT tokens are generated in the browser, making them accessible to users
- Anyone can inspect the source code and extract your credentials
- Malicious users could potentially abuse your VideoSDK quota

### For Production Use:
- **Move token generation to a backend server**
- **Use environment variables securely on the server side**
- **Implement proper authentication and authorization**
- **Generate JWT tokens server-side using your API credentials**
- **Never expose API_KEY and SECRET_KEY in frontend code**

### For Development/Testing:
- The current implementation is suitable for development and testing
- Use test/demo API keys that have limited quotas
- Never use production credentials in frontend-only apps
- JWT tokens generated in browser are valid but not secure for production

## 🚨 Challenges and Limitations

### Technical Challenges

1. **Brief Reconnection Delay**
   - **Issue**: Small delay (500ms) when switching rooms for clean disconnection
   - **Impact**: Minimal user experience impact
   - **Solution**: Optimized cleanup process and loading states

2. **Token Security Risk**
   - **Issue**: API_KEY and SECRET_KEY exposed in frontend
   - **Impact**: Security vulnerability for production use
   - **Solution**: Move to backend token generation for production

3. **Media Stream Interruption**
   - **Issue**: Brief interruption of video/audio during room switch
   - **Impact**: ~1-2 second interruption during switch
   - **Solution**: Fast room switching with proper cleanup

### Browser Compatibility

- **Chrome/Edge**: Full support with WebRTC
- **Firefox**: Full support with WebRTC
- **Safari**: Full support with WebRTC
- **Mobile**: Supported on modern mobile browsers

### Network Requirements

- **Bandwidth**: Minimum 1 Mbps for video calls
- **Latency**: Works best with < 200ms latency
- **Firewall**: WebRTC ports (UDP 10000-60000) should be open

## 🧪 Testing

### Manual Testing

1. **Room Switching**
   - Join Room A
   - Switch to Room B
   - Verify no page reload occurs
   - Check media continuity

2. **Multiple Participants**
   - Open multiple browser tabs/windows
   - Join same room from different tabs
   - Test room switching with multiple participants

3. **Error Handling**
   - Test with invalid token
   - Test with network disconnection
   - Verify error messages are user-friendly

### Development Testing

```bash
# Run linting
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

- **Netlify**: Similar to Vercel, supports environment variables
- **AWS S3 + CloudFront**: Static hosting with CDN
- **Firebase Hosting**: Google's hosting platform

### Environment Variables for Production

Make sure to set these in your deployment platform:
- `VITE_VIDEOSDK_API_KEY`: Your VideoSDK API Key
- `VITE_VIDEOSDK_SECRET_KEY`: Your VideoSDK Secret Key

**⚠️ Security Note**: For production, consider moving token generation to a backend server to avoid exposing credentials in the frontend.

## 📚 API Reference

### VideoContext

```javascript
const {
  token,             // Generated VideoSDK token
  currentRoom,       // Current active room ('A' or 'B')
  roomAId,           // Room A ID (created on initialization)
  roomBId,           // Room B ID (created on initialization)
  isConnecting,      // Connection status
  isInitializing,    // Initialization status
  error,             // Error message
  joinRoom,          // Function to join a room
  leaveRoom,         // Function to leave current room
  clearError         // Function to clear errors
} = useVideoContext();
```

### VideoSDK Utils

```javascript
// Generate JWT token using API_KEY + SECRET_KEY
const token = await generateToken(apiKey, secretKey, roomId, participantId);

// Create a new meeting
const meetingId = await createMeeting(token);

// Validate a meeting
const isValid = await validateMeeting(meetingId, token);

// Get meeting details
const details = await getMeetingDetails(meetingId, token);
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **VideoSDK Documentation**: [https://docs.videosdk.live/](https://docs.videosdk.live/)
- **VideoSDK Support**: [https://support.videosdk.live/](https://support.videosdk.live/)
- **Issues**: Create an issue in this repository

## 🙏 Acknowledgments

- [VideoSDK.live](https://www.videosdk.live/) for the amazing video SDK
- [React](https://reactjs.org/) for the fantastic UI library
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Vite](https://vitejs.dev/) for the lightning-fast build tool

---

**Note**: This is a demonstration project. For production use, ensure proper security measures, error handling, and scalability considerations are implemented.
# satyam-assigment-video-call
