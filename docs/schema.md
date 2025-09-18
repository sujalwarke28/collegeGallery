# MongoDB Schema Design

## Database: `digital_gallery`

### Collection 1: `users`

```json
{
  "_id": ObjectId("..."),
  "firebaseUid": "firebase_user_id",
  "email": "student@college.edu",
  "displayName": "John Doe",
  "photoURL": "https://lh3.googleusercontent.com/...",
  "bio": "Computer Science Student",
  "college": "University of Technology",
  "major": "Computer Science",
  "graduationYear": 2025,
  "createdAt": ISODate("2024-01-15T10:30:00Z"),
  "updatedAt": ISODate("2024-01-15T10:30:00Z"),
  "isActive": true,
  "portfolio": {
    "title": "My Creative Portfolio",
    "description": "A showcase of my best work",
    "isPublic": true
  }
}
```

### Collection 2: `posts`

```json
{
  "_id": ObjectId("..."),
  "authorId": ObjectId("user_id"),
  "title": "My Digital Art Project",
  "description": "A creative interpretation of modern architecture",
  "mediaType": "image", // "image", "video", "audio"
  "mediaUrl": "/uploads/images/artwork_123.jpg",
  "thumbnailUrl": "/uploads/thumbnails/artwork_123_thumb.jpg",
  "fileSize": 2048576, // bytes
  "duration": null, // for video/audio in seconds
  "dimensions": {
    "width": 1920,
    "height": 1080
  },
  "tags": ["digital-art", "architecture", "creative"],
  "likes": 15,
  "comments": 8,
  "views": 120,
  "isPublic": true,
  "createdAt": ISODate("2024-01-15T14:20:00Z"),
  "updatedAt": ISODate("2024-01-15T14:20:00Z")
}
```

### Collection 3: `comments`

```json
{
  "_id": ObjectId("..."),
  "postId": ObjectId("post_id"),
  "authorId": ObjectId("user_id"),
  "content": "This is amazing! Great work on the composition.",
  "parentCommentId": null, // for replies
  "likes": 3,
  "createdAt": ISODate("2024-01-15T15:30:00Z"),
  "updatedAt": ISODate("2024-01-15T15:30:00Z"),
  "isEdited": false
}
```

### Collection 4: `likes`

```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("user_id"),
  "postId": ObjectId("post_id"),
  "createdAt": ISODate("2024-01-15T16:00:00Z")
}
```

### Collection 5: `tags`

```json
{
  "_id": ObjectId("..."),
  "name": "digital-art",
  "description": "Digital artwork and illustrations",
  "usageCount": 45,
  "createdAt": ISODate("2024-01-15T10:00:00Z")
}
```

### Collection 6: `portfolios`

```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("user_id"),
  "title": "My Best Work",
  "description": "A curated collection of my favorite projects",
  "postIds": [ObjectId("post1"), ObjectId("post2"), ObjectId("post3")],
  "isPublic": true,
  "createdAt": ISODate("2024-01-15T12:00:00Z"),
  "updatedAt": ISODate("2024-01-15T12:00:00Z")
}
```

## Indexes

### Users Collection
- `{ "firebaseUid": 1 }` - Unique index for Firebase authentication
- `{ "email": 1 }` - Unique index for email lookup

### Posts Collection
- `{ "authorId": 1, "createdAt": -1 }` - For user's posts timeline
- `{ "tags": 1 }` - For tag-based searches
- `{ "createdAt": -1 }` - For global timeline
- `{ "likes": -1 }` - For popular posts

### Comments Collection
- `{ "postId": 1, "createdAt": 1 }` - For post comments
- `{ "authorId": 1 }` - For user's comments

### Likes Collection
- `{ "userId": 1, "postId": 1 }` - Unique compound index
- `{ "postId": 1 }` - For post like count

## Relationships

1. **User → Posts**: One-to-Many (user can have multiple posts)
2. **Post → Comments**: One-to-Many (post can have multiple comments)
3. **User → Comments**: One-to-Many (user can make multiple comments)
4. **User → Likes**: One-to-Many (user can like multiple posts)
5. **Post → Likes**: One-to-Many (post can be liked by multiple users)
6. **User → Portfolio**: One-to-Many (user can have multiple portfolios)
7. **Portfolio → Posts**: Many-to-Many (portfolio can contain multiple posts)

## Sample Queries

### Get user's posts with pagination
```javascript
db.posts.find({ "authorId": ObjectId("user_id") })
  .sort({ "createdAt": -1 })
  .limit(10)
  .skip(0)
```

### Get popular posts
```javascript
db.posts.find({ "isPublic": true })
  .sort({ "likes": -1, "createdAt": -1 })
  .limit(20)
```

### Get posts by tag
```javascript
db.posts.find({ "tags": "digital-art", "isPublic": true })
  .sort({ "createdAt": -1 })
```

### Get post with comments
```javascript
db.posts.aggregate([
  { $match: { "_id": ObjectId("post_id") } },
  {
    $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "postId",
      as: "comments"
    }
  }
])
```
