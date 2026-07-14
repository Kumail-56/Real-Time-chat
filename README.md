# Nexus Chat

A premium, enterprise-grade real-time chat application built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, Socket.io, MongoDB Atlas, JWT auth, and Cloudinary.

Inspired by Discord, Slack, Microsoft Teams, Telegram Desktop, and WhatsApp Web.

---

## ✨ Features

### Real-time
- Instant messaging (one-to-one & group)
- Live typing indicators
- Online / offline / away presence with last seen
- Read receipts & delivered status
- Live message updates via Socket.io

### Chat
- Send, edit, delete, reply, forward, copy, pin, and star messages
- Search messages within a conversation
- Mention users with `@username`
- Message bubble animations and date separators

### Media
- Image, PDF, and document upload (Cloudinary in production)
- Inline image preview with lightbox
- File download

### Groups
- Create, rename, add/remove members
- Group avatar & description
- Owner & admin roles

### Contacts
- Search users, send/accept/reject friend requests
- Remove friend, block/unblock users

### Profile
- Avatar, full name, username, bio, email, phone
- Online status & last seen

### UI / UX
- Discord-style icon sidebar
- Telegram-style conversation list
- WhatsApp-style chat window
- Glassmorphism cards, premium typography (Inter + Plus Jakarta Sans)
- Dark & light mode with smooth transitions
- Loading skeletons, empty states, toast notifications
- Framer Motion animations throughout
- Fully responsive

### Security (backend)
- JWT access & refresh tokens
- bcrypt password hashing
- Protected routes, input validation, rate limiting, Helmet, CORS

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, React Icons, Axios |
| Backend | Node.js, Express, Socket.io |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT (access + refresh), bcrypt |
| Media | Cloudinary |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## 🚀 Getting Started

### Frontend

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

**Demo login:** `you@nexus.app` · password: `password123`

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

The API runs at `http://localhost:5000`.

---

## 📁 Project Structure

```
nexus-chat/
├── src/                      # Frontend
│   ├── components/
│   │   ├── chat/             # Chat-specific components
│   │   └── ui/              # Reusable UI primitives
│   ├── context/              # Auth, Socket, Theme, Toast contexts
│   ├── layout/               # App shell, sidebar, auth layout
│   ├── lib/                  # API service, store, event bus, utils
│   ├── pages/                # Route pages
│   ├── types/                # TypeScript types
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── backend/                  # Backend (Express + Socket.io + Mongoose)
│   └── src/
│       ├── config/           # DB & Cloudinary config
│       ├── controllers/      # Route controllers
│       ├── middleware/       # Rate limiting
│       ├── models/           # Mongoose models
│       ├── routes/           # Express routes
│       ├── sockets/          # Socket.io setup
│       ├── utils/            # JWT helpers
│       ├── validators/       # Express-validator schemas
│       └── server.js
├── package.json
└── README.md
```

---

## 📊 Database Collections

- **Users** — accounts, profile, presence
- **Conversations** — DM and group chats
- **Messages** — text, images, files, replies, edits, pins, stars
- **Groups** — group metadata (embedded in conversations)
- **FriendRequests** — pending/accepted/rejected
- **Notifications** — friend requests, mentions, messages
- **UserStatus** — presence & last seen

---

## 🔌 API Overview

See [`docs/API.md`](docs/API.md) for the full REST API reference.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh token |
| GET | `/api/auth/me` | Current user |
| GET | `/api/conversations` | List conversations |
| POST | `/api/conversations/:id/messages` | Send message |
| PUT | `/api/messages/:id` | Edit message |
| DELETE | `/api/messages/:id` | Delete message |
| GET | `/api/friends` | List friends |
| POST | `/api/friends/request` | Send friend request |
| POST | `/api/upload` | Upload media |

---

## 🚢 Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the full guide.

- **Frontend** → Vercel
- **Backend** → Render
- **Database** → MongoDB Atlas

---

## 📝 Notes

The frontend ships with a fully-functional in-browser mock service layer (`src/lib/store.ts`) that simulates the backend using `localStorage` and an event bus, so the entire product is exercisable end-to-end without provisioning a database. To go live, swap the calls in `src/lib/api.ts` for `axios` calls to the Express backend.

---

## 📄 License

MIT — built for portfolio and internship showcase.
