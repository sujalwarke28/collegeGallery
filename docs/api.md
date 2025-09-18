# Digital Gallery API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a Firebase ID token in the Authorization header:
```
Authorization: Bearer <firebase_id_token>
```

## Endpoints

### Authentication

#### POST /auth/login
Register or update user after Firebase authentication.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "firebaseUid": "firebase_uid",
    "email": "user@example.com",
    "displayName": "John Doe",
    "photoURL": "https://...",
    "bio": "Student bio",
    "college": "University Name",
    "major": "Computer Science",
    "graduationYear": 2025,
    "portfolio": {
      "title": "My Portfolio",
      "description": "Portfolio description",
      "isPublic": true
    }
  }
}
```

#### GET /auth/me
Get current user profile.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "firebaseUid": "firebase_uid",
    "email": "user@example.com",
    "displayName": "John Doe",
    "photoURL": "https://...",
    "bio": "Student bio",
    "college": "University Name",
    "major": "Computer Science",
    "graduationYear": 2025,
    "portfolio": {
      "title": "My Portfolio",
      "description": "Portfolio description",
      "isPublic": true
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### PUT /auth/profile
Update user profile.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "bio": "Updated bio",
  "college": "New University",
  "major": "New Major",
  "graduationYear": 2026,
  "portfolio": {
    "title": "Updated Portfolio",
    "description": "Updated description",
    "isPublic": true
  }
}
```

### Posts

#### GET /posts
Get all posts with pagination and filtering.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Posts per page (default: 20)
- `sortBy` (string): Sort field (default: 'createdAt')
- `sortOrder` (string): 'asc' or 'desc' (default: 'desc')
- `mediaType` (string): Filter by media type ('image', 'video', 'audio')
- `tags` (string): Comma-separated tags
- `search` (string): Search in title and description

**Response:**
```json
{
  "success": true,
  "posts": [
    {
      "_id": "post_id",
      "authorId": {
        "_id": "user_id",
        "displayName": "John Doe",
        "photoURL": "https://...",
        "college": "University",
        "major": "Computer Science"
      },
      "title": "My Artwork",
      "description": "Description of the artwork",
      "mediaType": "image",
      "mediaUrl": "/uploads/images/artwork.jpg",
      "thumbnailUrl": "/uploads/thumbnails/thumb-artwork.jpg",
      "fileSize": 2048576,
      "dimensions": {
        "width": 1920,
        "height": 1080
      },
      "tags": ["digital-art", "design"],
      "likes": 15,
      "comments": 8,
      "views": 120,
      "isPublic": true,
      "createdAt": "2024-01-15T14:20:00Z",
      "updatedAt": "2024-01-15T14:20:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

#### GET /posts/:id
Get single post by ID.

**Response:**
```json
{
  "success": true,
  "post": {
    "_id": "post_id",
    "authorId": {
      "_id": "user_id",
      "displayName": "John Doe",
      "photoURL": "https://...",
      "college": "University",
      "major": "Computer Science",
      "bio": "Student bio"
    },
    "title": "My Artwork",
    "description": "Description of the artwork",
    "mediaType": "image",
    "mediaUrl": "/uploads/images/artwork.jpg",
    "thumbnailUrl": "/uploads/thumbnails/thumb-artwork.jpg",
    "fileSize": 2048576,
    "dimensions": {
      "width": 1920,
      "height": 1080
    },
    "tags": ["digital-art", "design"],
    "likes": 15,
    "comments": 8,
    "views": 121,
    "isPublic": true,
    "createdAt": "2024-01-15T14:20:00Z",
    "updatedAt": "2024-01-15T14:20:00Z"
  }
}
```

#### POST /posts
Create new post.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: multipart/form-data`

**Body (Form Data):**
- `media` (file): Media file (image, video, or audio)
- `title` (string): Post title
- `description` (string): Post description
- `tags` (string): Comma-separated tags
- `isPublic` (boolean): Whether post is public

**Response:**
```json
{
  "success": true,
  "post": {
    "_id": "post_id",
    "authorId": {
      "_id": "user_id",
      "displayName": "John Doe",
      "photoURL": "https://...",
      "college": "University",
      "major": "Computer Science"
    },
    "title": "My Artwork",
    "description": "Description of the artwork",
    "mediaType": "image",
    "mediaUrl": "/uploads/images/artwork.jpg",
    "thumbnailUrl": "/uploads/thumbnails/thumb-artwork.jpg",
    "fileSize": 2048576,
    "dimensions": {
      "width": 1920,
      "height": 1080
    },
    "tags": ["digital-art", "design"],
    "likes": 0,
    "comments": 0,
    "views": 0,
    "isPublic": true,
    "createdAt": "2024-01-15T14:20:00Z",
    "updatedAt": "2024-01-15T14:20:00Z"
  }
}
```

#### PUT /posts/:id
Update post.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "tags": "updated, tags",
  "isPublic": true
}
```

#### DELETE /posts/:id
Delete post.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

**Response:**
```json
{
  "success": true,
  "message": "Post deleted successfully"
}
```

#### GET /posts/user/:userId
Get user's posts.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Posts per page (default: 20)

### Comments

#### GET /comments/post/:postId
Get comments for a post.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Comments per page (default: 50)

**Response:**
```json
{
  "success": true,
  "comments": [
    {
      "_id": "comment_id",
      "postId": "post_id",
      "authorId": {
        "_id": "user_id",
        "displayName": "John Doe",
        "photoURL": "https://..."
      },
      "content": "Great work!",
      "parentCommentId": null,
      "likes": 3,
      "isEdited": false,
      "createdAt": "2024-01-15T15:30:00Z",
      "updatedAt": "2024-01-15T15:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 25,
    "pages": 1
  }
}
```

#### POST /comments
Create new comment.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "postId": "post_id",
  "content": "Great work!",
  "parentCommentId": "parent_comment_id" // Optional, for replies
}
```

#### PUT /comments/:id
Update comment.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "content": "Updated comment"
}
```

#### DELETE /comments/:id
Delete comment.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

### Likes

#### POST /likes/post/:postId
Toggle like on a post.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

**Response:**
```json
{
  "success": true,
  "liked": true,
  "likeCount": 16,
  "message": "Post liked"
}
```

#### GET /likes/post/:postId/status
Check if user liked a post.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

**Response:**
```json
{
  "success": true,
  "liked": true
}
```

#### GET /likes/post/:postId
Get likes for a post.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Likes per page (default: 20)

### Users

#### GET /users/:id
Get user profile by ID.

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "displayName": "John Doe",
    "photoURL": "https://...",
    "bio": "Student bio",
    "college": "University",
    "major": "Computer Science",
    "graduationYear": 2025,
    "portfolio": {
      "title": "My Portfolio",
      "description": "Portfolio description",
      "isPublic": true
    },
    "postCount": 15
  }
}
```

#### GET /users
Search users.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Users per page (default: 20)
- `search` (string): Search in name, bio, college, major
- `college` (string): Filter by college
- `major` (string): Filter by major

#### GET /users/:id/portfolio
Get user's portfolio.

**Response:**
```json
{
  "success": true,
  "user": {
    "displayName": "John Doe",
    "photoURL": "https://...",
    "portfolio": {
      "title": "My Portfolio",
      "description": "Portfolio description",
      "isPublic": true
    }
  },
  "posts": [
    {
      "_id": "post_id",
      "title": "My Artwork",
      "mediaType": "image",
      "mediaUrl": "/uploads/images/artwork.jpg",
      "thumbnailUrl": "/uploads/thumbnails/thumb-artwork.jpg",
      "createdAt": "2024-01-15T14:20:00Z"
    }
  ]
}
```

#### GET /users/:id/stats
Get user's statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "postCount": 15,
    "totalLikes": 150,
    "totalComments": 75,
    "totalViews": 1200
  }
}
```

### Portfolios

#### GET /portfolios/user/:userId
Get user's portfolios.

**Response:**
```json
{
  "success": true,
  "portfolios": [
    {
      "_id": "portfolio_id",
      "userId": "user_id",
      "title": "My Best Work",
      "description": "A curated collection",
      "postIds": [
        {
          "_id": "post_id",
          "title": "Artwork 1",
          "mediaType": "image",
          "mediaUrl": "/uploads/images/artwork1.jpg",
          "thumbnailUrl": "/uploads/thumbnails/thumb-artwork1.jpg",
          "createdAt": "2024-01-15T14:20:00Z"
        }
      ],
      "isPublic": true,
      "createdAt": "2024-01-15T12:00:00Z",
      "updatedAt": "2024-01-15T12:00:00Z"
    }
  ]
}
```

#### GET /portfolios/:id
Get single portfolio.

**Response:**
```json
{
  "success": true,
  "portfolio": {
    "_id": "portfolio_id",
    "userId": {
      "_id": "user_id",
      "displayName": "John Doe",
      "photoURL": "https://...",
      "college": "University",
      "major": "Computer Science"
    },
    "title": "My Best Work",
    "description": "A curated collection",
    "postIds": [
      {
        "_id": "post_id",
        "title": "Artwork 1",
        "mediaType": "image",
        "mediaUrl": "/uploads/images/artwork1.jpg",
        "thumbnailUrl": "/uploads/thumbnails/thumb-artwork1.jpg",
        "createdAt": "2024-01-15T14:20:00Z"
      }
    ],
    "isPublic": true,
    "createdAt": "2024-01-15T12:00:00Z",
    "updatedAt": "2024-01-15T12:00:00Z"
  }
}
```

#### POST /portfolios
Create portfolio.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "title": "My Portfolio",
  "description": "Portfolio description",
  "postIds": ["post_id_1", "post_id_2"],
  "isPublic": true
}
```

#### PUT /portfolios/:id
Update portfolio.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "title": "Updated Portfolio",
  "description": "Updated description",
  "postIds": ["post_id_1", "post_id_2", "post_id_3"],
  "isPublic": false
}
```

#### DELETE /portfolios/:id
Delete portfolio.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

#### POST /portfolios/:id/posts
Add post to portfolio.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "postId": "post_id"
}
```

#### DELETE /portfolios/:id/posts/:postId
Remove post from portfolio.

**Headers:**
- `Authorization: Bearer <firebase_id_token>`

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Not authorized to perform this action"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Detailed error message (development only)"
}
```

## Rate Limiting

API requests are rate limited to 100 requests per 15-minute window per IP address.

## File Upload Limits

- **Maximum file size**: 50MB
- **Allowed image types**: JPEG, PNG, GIF, WebP
- **Allowed video types**: MP4, WebM, OGG
- **Allowed audio types**: MP3, WAV, OGG, M4A

## Response Headers

All responses include:
- `Content-Type: application/json`
- `Access-Control-Allow-Origin: *` (CORS)
- `X-RateLimit-Limit: 100`
- `X-RateLimit-Remaining: 99`
- `X-RateLimit-Reset: 1642248000`
