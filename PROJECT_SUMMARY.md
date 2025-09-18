# Digital Gallery - College Portfolio Platform

## 🎯 Project Overview

A modern, full-stack digital gallery platform designed specifically for college students to showcase their creative work, connect with peers, and receive feedback on their projects.

## ✨ Key Features

### 🔐 Authentication & User Management
- **Google Sign-in** via Firebase Authentication
- User profile management with college/major information
- Secure JWT token-based API authentication

### 📱 Multimedia Support
- **Images**: JPEG, PNG, GIF, WebP with automatic thumbnail generation
- **Videos**: MP4, WebM, OGG with preview thumbnails
- **Audio**: MP3, WAV, OGG, M4A with custom audio players

### 🎨 Gallery Features
- **Responsive grid layout** with infinite scroll
- **Advanced filtering** by media type (images, videos, audio)
- **Search functionality** across posts, users, and tags
- **Real-time interactions** (likes, comments, views)

### 👥 Social Features
- **Like system** with real-time counters
- **Comment system** with nested replies support
- **User profiles** with portfolio showcases
- **Tag-based organization** for content discovery

### 🗂️ Portfolio Management
- **Personal portfolios** to curate best work
- **Public/private visibility** controls
- **Portfolio sharing** and discovery

## 🏗️ Technical Architecture

### Backend (Node.js + Express)
- **RESTful API** with comprehensive CRUD operations
- **MongoDB** with Mongoose ODM for data persistence
- **Firebase Admin SDK** for authentication verification
- **Multer** for file upload handling with Sharp for image processing
- **Rate limiting** and security middleware
- **CORS** configuration for frontend integration

### Frontend (Vanilla HTML/CSS/JS)
- **Modern, responsive design** optimized for college users
- **Firebase SDK** for Google authentication
- **Progressive enhancement** with graceful degradation
- **Mobile-first approach** with touch-friendly interactions
- **Real-time UI updates** without page refreshes

### Database (MongoDB)
- **6 collections** with optimized relationships
- **Comprehensive indexing** for performance
- **Data validation** and schema enforcement
- **Aggregation pipelines** for analytics

## 📊 Database Schema

### Collections Overview
1. **users** - User profiles and authentication data
2. **posts** - Multimedia posts with metadata
3. **comments** - Comments and replies system
4. **likes** - Like relationships and counters
5. **tags** - Tag system for content organization
6. **portfolios** - User portfolio collections

### Key Relationships
- User → Posts (One-to-Many)
- Post → Comments (One-to-Many)
- Post → Likes (Many-to-Many)
- User → Portfolio (One-to-Many)
- Portfolio → Posts (Many-to-Many)

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- Firebase project with Google Auth enabled

### Quick Setup
1. **Backend Setup**:
   ```bash
   cd backend
   npm install
   cp config.env.example .env
   # Configure .env with your MongoDB and Firebase credentials
   npm run dev
   ```

2. **Frontend Setup**:
   ```bash
   cd frontend
   # Serve with any static file server
   python -m http.server 8000
   # Or use Live Server extension in VS Code
   ```

3. **Access Application**:
   - Frontend: `http://localhost:8000`
   - Backend API: `http://localhost:3000/api`

## 📱 User Experience

### Landing Page
- **Hero section** with animated floating cards
- **Call-to-action** for Google sign-in
- **Feature highlights** for different media types

### Main Gallery
- **Filter tabs** for media type selection
- **Search bar** with real-time filtering
- **Infinite scroll** for seamless browsing
- **Hover effects** and smooth animations

### Upload Flow
- **Drag & drop** file upload interface
- **File type validation** with user feedback
- **Form validation** with helpful error messages
- **Progress indicators** for upload status

### Post Interaction
- **Modal-based** post detail view
- **Like/unlike** with instant feedback
- **Comment system** with user avatars
- **Responsive media** players for all types

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User registration/login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Posts
- `GET /api/posts` - List posts with filtering
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get single post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Social Features
- `POST /api/likes/post/:id` - Toggle like
- `POST /api/comments` - Add comment
- `GET /api/comments/post/:id` - Get comments

### Users & Portfolios
- `GET /api/users/:id` - Get user profile
- `GET /api/portfolios/user/:id` - Get user portfolios
- `POST /api/portfolios` - Create portfolio

## 🎨 Design Philosophy

### Visual Design
- **Modern gradient backgrounds** with glassmorphism effects
- **Consistent color palette** with purple/blue theme
- **Typography** using Inter font for readability
- **Iconography** with Font Awesome for clarity

### User Experience
- **Intuitive navigation** with clear visual hierarchy
- **Responsive design** for all device sizes
- **Accessibility** considerations with proper contrast
- **Performance** optimized with lazy loading

### College-Focused Features
- **College/major** information display
- **Graduation year** tracking
- **Academic context** in user profiles
- **Peer discovery** through college connections

## 🔒 Security Features

- **Firebase Authentication** with Google OAuth
- **JWT token verification** for all protected routes
- **File type validation** and size limits
- **Rate limiting** to prevent abuse
- **CORS configuration** for secure cross-origin requests
- **Input validation** and sanitization

## 📈 Performance Optimizations

- **Image thumbnails** for faster loading
- **Lazy loading** for gallery items
- **Database indexing** for query optimization
- **Efficient pagination** with cursor-based loading
- **CDN-ready** static file serving

## 🚀 Future Enhancements

### Planned Features
- **Real-time notifications** for likes/comments
- **Advanced search** with filters and sorting
- **User following** system
- **Content moderation** tools
- **Analytics dashboard** for users
- **Mobile app** with React Native

### Technical Improvements
- **Redis caching** for better performance
- **Cloud storage** integration (AWS S3)
- **Image optimization** with WebP conversion
- **Progressive Web App** features
- **Offline support** with service workers

## 📚 Documentation

- **Setup Guide** (`SETUP.md`) - Complete installation instructions
- **API Documentation** (`docs/api.md`) - Comprehensive API reference
- **Database Schema** (`docs/schema.md`) - MongoDB schema design
- **README** - Project overview and quick start

## 🎓 Educational Value

This project demonstrates:
- **Full-stack development** with modern technologies
- **Database design** with MongoDB and relationships
- **Authentication** with Firebase and JWT
- **File handling** and multimedia processing
- **RESTful API** design and implementation
- **Responsive web design** principles
- **User experience** design for specific demographics

## 🤝 Contributing

The project is structured for easy extension:
- **Modular architecture** with separate concerns
- **Well-documented code** with clear comments
- **Consistent coding style** and patterns
- **Error handling** throughout the application
- **Type safety** considerations for future TypeScript migration

## 📄 License

This project is created for educational purposes and evaluation criteria fulfillment.

---

**Built with ❤️ for college students to showcase their creative work and connect with their peers.**
