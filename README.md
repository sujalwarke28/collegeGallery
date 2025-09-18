# Digital Gallery - College Student Portfolio Platform

A comprehensive digital gallery platform for college students to upload, showcase, and get feedback on their multimedia work.

## Features

- **Multimedia Upload**: Support for images, videos, and audio files
- **User Authentication**: Google Sign-in via Firebase Auth
- **Portfolio Management**: Create and manage personal portfolios
- **Social Features**: Like, comment, and provide feedback on posts
- **Tagging System**: Organize content with tags
- **Real-time Updates**: Live comments and interactions

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Authentication**: Firebase Auth (Google Sign-in)
- **Database**: MongoDB (via MongoDB Compass)
- **Backend**: Node.js/Express API
- **File Storage**: Local file system (can be upgraded to cloud storage)

## Project Structure

```
collegeDiary/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── gallery.js
│   │   └── main.js
│   └── assets/
├── backend/
│   ├── server.js
│   ├── models/
│   ├── routes/
│   └── middleware/
├── uploads/
│   ├── images/
│   ├── videos/
│   └── audio/
└── docs/
    ├── schema.md
    └── api.md
```

## Setup Instructions

1. Install dependencies: `npm install`
2. Configure MongoDB connection
3. Set up Firebase project
4. Run backend: `npm run dev`
5. Open frontend in browser

## MongoDB Schema

### Collections Overview

1. **users** - User profiles and authentication data
2. **posts** - Multimedia posts with metadata
3. **comments** - Comments on posts
4. **likes** - Like relationships
5. **tags** - Tag system for categorization
6. **portfolios** - User portfolio collections

## API Endpoints

- `POST /api/auth/login` - User authentication
- `GET /api/posts` - Fetch all posts
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Add comment
- `GET /api/users/:id/portfolio` - Get user portfolio
