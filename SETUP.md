# Digital Gallery Setup Instructions

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Firebase project with Authentication enabled
- Git

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp config.env.example .env
```

Edit `.env` with your configuration:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/digital_gallery
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/digital_gallery

# Firebase Admin Configuration
FIREBASE_PROJECT_ID=digital-gallery-b9da3
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@digital-gallery-b9da3.iam.gserviceaccount.com

# Server Configuration
PORT=3000
NODE_ENV=development

# File Upload Configuration
MAX_FILE_SIZE=50MB
ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/gif,image/webp
ALLOWED_VIDEO_TYPES=video/mp4,video/webm,video/ogg
ALLOWED_AUDIO_TYPES=audio/mp3,audio/wav,audio/ogg,audio/m4a
```

### 3. Firebase Admin Setup

1. Go to Firebase Console → Project Settings → Service Accounts
2. Click "Generate new private key"
3. Download the JSON file
4. Copy the `private_key`, `client_email`, and `project_id` to your `.env` file

### 4. Start Backend Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The backend will be available at `http://localhost:3000`

## Frontend Setup

### 1. Serve Frontend Files

You can serve the frontend using any static file server:

#### Option A: Using Python (if installed)
```bash
cd frontend
python -m http.server 8000
```

#### Option B: Using Node.js serve package
```bash
npm install -g serve
cd frontend
serve -s . -l 8000
```

#### Option C: Using Live Server (VS Code extension)
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html` → "Open with Live Server"

### 2. Access the Application

Open your browser and navigate to:
- `http://localhost:8000` (if using Python)
- `http://localhost:3000` (if using serve)
- Or the URL shown by Live Server

## MongoDB Setup

### Option A: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

### Option B: MongoDB Atlas (Cloud)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env` file

## Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Follow the setup wizard

### 2. Enable Authentication

1. In Firebase Console, go to Authentication
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Google" provider
5. Add your domain to authorized domains

### 3. Get Configuration

1. Go to Project Settings → General
2. Scroll down to "Your apps"
3. Click "Add app" → Web
4. Copy the Firebase configuration
5. The configuration is already included in `index.html`

## Testing the Application

### 1. Backend Health Check

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.456
}
```

### 2. Test Authentication

1. Open the frontend in your browser
2. Click "Sign In" button
3. Complete Google OAuth flow
4. You should see your profile in the top-right corner

### 3. Test File Upload

1. Sign in to the application
2. Click "Upload" button
3. Select an image, video, or audio file
4. Fill in the form and submit
5. Check if the post appears in the gallery

## Troubleshooting

### Common Issues

#### 1. CORS Errors
- Ensure the frontend URL is added to CORS origins in `server.js`
- Check that the backend is running on the correct port

#### 2. Firebase Authentication Errors
- Verify Firebase configuration in `index.html`
- Check that Google OAuth is enabled in Firebase Console
- Ensure the domain is added to authorized domains

#### 3. MongoDB Connection Errors
- Verify MongoDB is running (local) or accessible (Atlas)
- Check the connection string in `.env`
- Ensure the database name is correct

#### 4. File Upload Errors
- Check file size limits in `.env`
- Verify upload directories exist
- Check file type restrictions

#### 5. Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Logs

#### Backend Logs
```bash
# View real-time logs
npm run dev

# Check for errors in console output
```

#### Frontend Logs
- Open browser Developer Tools (F12)
- Check Console tab for JavaScript errors
- Check Network tab for failed requests

## Production Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "digital-gallery-api"
   ```

### Frontend Deployment

1. Upload frontend files to a web server
2. Update API URLs in JavaScript files if needed
3. Configure web server for SPA routing

### Database

1. Use MongoDB Atlas for production
2. Set up proper indexes for performance
3. Configure backup and monitoring

## Security Considerations

1. **Environment Variables**: Never commit `.env` files
2. **CORS**: Restrict origins in production
3. **File Uploads**: Implement virus scanning
4. **Rate Limiting**: Already configured in backend
5. **Authentication**: Use HTTPS in production
6. **Database**: Use connection string with credentials

## Performance Optimization

1. **Images**: Implement image compression and resizing
2. **CDN**: Use CDN for static assets
3. **Caching**: Implement Redis for session storage
4. **Database**: Add proper indexes
5. **Frontend**: Implement lazy loading for images

## Monitoring

1. **Backend**: Use PM2 monitoring or similar
2. **Database**: MongoDB Atlas monitoring
3. **Frontend**: Error tracking with Sentry
4. **Logs**: Centralized logging with Winston

## Support

For issues and questions:
1. Check this documentation
2. Review error logs
3. Check GitHub issues (if applicable)
4. Contact the development team
