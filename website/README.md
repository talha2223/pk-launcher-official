# PK Launcher Website

Official website for PK Launcher - Advanced Minecraft Launcher with modern UI and Firebase integration.

## Features

- **Animated Web Background**: Interactive particle system that responds to mouse movement
- **Firebase Authentication**: Secure login with email, Google, and GitHub
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **PK Launcher Integration**: Connects with the desktop launcher for remote management
- **Modern UI**: Dark theme with glassmorphism effects and smooth animations
- **Download Management**: Platform-specific downloads with progress tracking

## Getting Started

### Prerequisites

- Node.js 14+ (for development)
- Firebase account and project
- PK Launcher desktop application

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-repo/pk-launcher-website.git
cd pk-launcher-website
```

2. Install dependencies:
```bash
npm install
```

3. Set up Firebase:
   - Create a new Firebase project at https://console.firebase.google.com
   - Enable Authentication (Email, Google, GitHub providers)
   - Enable Firestore Database
   - Update `firebase-config.js` with your Firebase configuration

4. Start the development server:
```bash
npm start
```

The website will be available at `http://localhost:3000`

## Firebase Configuration

Update `firebase-config.js` with your actual Firebase project configuration:

```javascript
const firebaseConfig = {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
};
```

## Deployment

### Deploy to Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Deploy:
```bash
firebase deploy
```

### Manual Deployment

Simply upload the contents of the `website` folder to your web server. The website is fully static and works with any web host.

## PK Launcher Integration

The website can integrate with the PK Launcher desktop application for:

- Remote instance management
- Launching instances from the web
- Syncing settings and data
- Real-time status updates

### API Endpoints

The launcher exposes the following API endpoints:

- `GET /api/status` - Check launcher status
- `GET /api/instances` - Get all instances
- `POST /api/instances/{id}/launch` - Launch an instance
- `GET /api/settings` - Get launcher settings
- `PUT /api/settings` - Update settings
- `GET /api/downloads/progress` - Get download progress
- `POST /api/instances/{id}/mods/install` - Install a mod

### WebSocket Connection

For real-time updates, connect to `ws://localhost:8080/ws`:

```javascript
const integration = new PKLauncherIntegration();
const ws = integration.createWebSocketConnection();
```

## File Structure

```
website/
|-- index.html              # Main HTML file
|-- style.css               # Styles and animations
|-- web-animation.js        # Particle animation system
|-- app.js                  # Main application logic
|-- firebase-config.js      # Firebase configuration
|-- launcher-integration.js # PK Launcher integration
|-- firebase.json          # Firebase hosting configuration
|-- firestore.rules         # Firestore security rules
|-- package.json            # Node.js dependencies
|-- README.md               # This file
```

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with animations and glassmorphism
- **JavaScript ES6+** - Application logic and interactions
- **Firebase** - Authentication and database
- **Canvas API** - Particle animations
- **WebSocket** - Real-time communication

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Join our Discord server
- Email: support@pk-launcher.com

## Links

- **PK Launcher**: https://github.com/your-repo/pk-launcher
- **Website**: https://pk-launcher.firebaseapp.com
- **Documentation**: https://docs.pk-launcher.com
- **Discord**: https://discord.gg/pk-launcher
