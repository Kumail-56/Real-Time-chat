# API Reference

Base URL: `https://your-backend.onrender.com/api`

All protected routes require `Authorization: Bearer <accessToken>`.

---

## Authentication

### Register
`POST /auth/register`

```json
{
  "fullName": "Jane Cooper",
  "username": "jane_cooper",
  "email": "jane@company.com",
  "password": "password123"
}
```

**201** — `{ user, accessToken, refreshToken }`

### Login
`POST /auth/login`

```json
{ "email": "jane@company.com", "password": "password123" }
```

**200** — `{ user, accessToken, refreshToken }`

### Refresh
`POST /auth/refresh`

```json
{ "refreshToken": "..." }
```

**200** — `{ accessToken }`

### Logout
`POST /auth/logout` *(protected)*

**200** — `{ message: "Logged out" }`

### Current User
`GET /auth/me` *(protected)*

**200** — User object

---

## Users

### Search Users
`GET /users/search?q=jane` *(protected)*

**200** — `User[]`

### Update Profile
`PUT /auth/profile` *(protected)*

```json
{ "fullName": "...", "username": "...", "bio": "...", "phone": "...", "avatarUrl": "..." }
```

---

## Conversations & Messages

### List Conversations
`GET /conversations` *(protected)*

**200** — `Conversation[]` (with populated members and lastMessage)

### Get Messages
`GET /conversations/:id/messages` *(protected)*

**200** — `Message[]`

### Send Message
`POST /conversations/:id/messages` *(protected)*

```json
{
  "text": "Hello!",
  "type": "text",
  "attachments": [],
  "replyTo": null,
  "mentions": []
}
```

**201** — `Message` (also emitted via Socket.io `message:received`)

### Edit Message
`PUT /messages/:id` *(protected, own messages only)*

```json
{ "text": "Updated text" }
```

### Delete Message
`DELETE /messages/:id` *(protected, own messages only)*

### Pin / Unpin
`PUT /messages/:id/pin` *(protected)*

### Star / Unstar
`PUT /messages/:id/star` *(protected)*

### Mark Read
`POST /conversations/:id/read` *(protected)*

### Search Messages
`GET /messages/search?q=hello` *(protected)*

---

## Groups

### Create Group
`POST /conversations/group` *(protected)*

```json
{ "name": "Design Guild", "description": "...", "memberIds": ["..."] }
```

### Rename Group
`PUT /conversations/:id` *(protected)*

```json
{ "name": "...", "description": "..." }
```

### Add Members
`POST /conversations/:id/members`

```json
{ "memberIds": ["..."] }
```

### Remove Member
`DELETE /conversations/:id/members/:userId`

---

## Friends

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/friends` | List friends |
| GET | `/friends/requests` | List incoming requests |
| POST | `/friends/request` | Send request `{ toId }` |
| PUT | `/friends/requests/:id/accept` | Accept |
| PUT | `/friends/requests/:id/reject` | Reject |
| POST | `/friends/block/:userId` | Block user |
| POST | `/friends/unblock/:userId` | Unblock user |

---

## Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notifications` | List notifications |
| GET | `/notifications/unread` | Unread count |
| PUT | `/notifications/read` | Mark all read |

---

## Media

### Upload File
`POST /upload` *(protected, multipart/form-data)*

Field: `file`

**200** — `{ url, name, size }`

---

## Socket.io Events

### Client → Server
| Event | Payload |
|-------|---------|
| `conversation:join` | `conversationId` |
| `typing:start` | `{ conversationId }` |
| `typing:stop` | `{ conversationId }` |

### Server → Client
| Event | Payload |
|-------|---------|
| `message:received` | `Message` |
| `message:updated` | `Message` |
| `message:deleted` | `{ messageId, conversationId }` |
| `message:read` | `{ conversationId, userId }` |
| `typing:start` | `{ conversationId, userId }` |
| `typing:stop` | `{ conversationId, userId }` |
| `presence:update` | `{ userId, status, lastSeen }` |
| `notification:received` | `Notification` |

---

## Rate Limits

- Global: 100 requests / 15 min
- Auth: 10 requests / 15 min

---

## Error Format

```json
{ "message": "Error description" }
```

| Status | Meaning |
|--------|---------|
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Not authorized |
| 404 | Not found |
| 409 | Conflict (duplicate) |
| 429 | Rate limited |
| 500 | Server error |
