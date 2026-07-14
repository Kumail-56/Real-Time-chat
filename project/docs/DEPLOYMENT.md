# Deployment Guide

This guide covers deploying the Nexus Chat frontend to Vercel, the backend to Render, and the database to MongoDB Atlas.

---

## 1. Database — MongoDB Atlas

1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new **M0 (free tier)** cluster.
3. Under **Database Access**, create a database user and note the username + password.
4. Under **Network Access**, allow `0.0.0.0/0` (or restrict to your backend host IPs).
5. Click **Connect → Drivers** and copy the connection string. Replace `<password>` with your user password.
6. Save this as `MONGODB_URI` for the backend.

---

## 2. Media — Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. From the dashboard, note your **Cloud Name**, **API Key**, and **API Secret**.
3. Save these as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

---

## 3. Backend — Render

1. Push your code to a GitHub repository.
2. Go to [render.com](https://render.com) and create a new **Web Service**.
3. Connect your GitHub repo and set the root directory to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables:

   | Key | Value |
   |-----|-------|
   | `PORT` | `5000` (Render assigns this automatically) |
   | `NODE_ENV` | `production` |
   | `CLIENT_URL` | `https://your-frontend.vercel.app` |
   | `MONGODB_URI` | your Atlas connection string |
   | `JWT_ACCESS_SECRET` | a long random string |
   | `JWT_REFRESH_SECRET` | a different long random string |
   | `JWT_ACCESS_EXPIRES` | `15m` |
   | `JWT_REFRESH_EXPIRES` | `7d` |
   | `CLOUDINARY_CLOUD_NAME` | your cloud name |
   | `CLOUDINARY_API_KEY` | your API key |
   | `CLOUDINARY_API_SECRET` | your API secret |

7. Deploy. Note the backend URL (e.g. `https://nexus-chat-api.onrender.com`).

---

## 4. Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) and import your GitHub repo.
2. Set the framework to **Vite**.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variables:

   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://nexus-chat-api.onrender.com/api` |
   | `VITE_SOCKET_URL` | `https://nexus-chat-api.onrender.com` |

6. Deploy. Vercel will give you a URL like `https://nexus-chat.vercel.app`.
7. Update the backend's `CLIENT_URL` env var to this URL and redeploy.

---

## 5. Post-Deployment Checklist

- [ ] Backend `/health` endpoint returns `{ status: "ok" }`
- [ ] Frontend loads and can register/login
- [ ] Socket.io connects without CORS errors
- [ ] Messages send and appear in real-time across two browser tabs
- [ ] Image upload works (Cloudinary configured)
- [ ] Dark/light mode toggle works
- [ ] Mobile responsive layout verified

---

## Notes

- The frontend includes a fully-functional mock service layer so it runs standalone without the backend. To switch to the live backend, replace the implementations in `src/lib/api.ts` with `axios` calls to `VITE_API_URL` and connect a Socket.io client to `VITE_SOCKET_URL`.
- Free-tier Render services sleep after inactivity; the first request after idle may take ~30s to wake.
