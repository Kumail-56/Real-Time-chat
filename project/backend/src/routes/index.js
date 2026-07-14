import express from "express";
import multer from "multer";
import { storage } from "../config/cloudinary.js";
import { protect } from "../utils/auth.js";
import * as authController from "../controllers/authController.js";
import * as messageController from "../controllers/messageController.js";
import * as groupController from "../controllers/groupController.js";
import * as friendController from "../controllers/friendController.js";
import * as notificationController from "../controllers/notificationController.js";

const router = express.Router();
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

router.use(protect);

// Auth
router.get("/auth/me", authController.me);
router.put("/auth/profile", authController.updateProfile);
router.post("/auth/logout", authController.logout);
router.get("/users/search", authController.search);

// Conversations & messages
router.get("/conversations", messageController.listConversations);
router.post("/conversations/group", groupController.createGroup);
router.put("/conversations/:id", groupController.renameGroup);
router.post("/conversations/:id/members", groupController.addMembers);
router.delete("/conversations/:id/members/:userId", groupController.removeMember);

router.get("/conversations/:id/messages", messageController.getMessages);
router.post("/conversations/:id/messages", messageController.sendMessage);
router.put("/messages/:id", messageController.editMessage);
router.delete("/messages/:id", messageController.deleteMessage);
router.put("/messages/:id/pin", messageController.togglePin);
router.put("/messages/:id/star", messageController.toggleStar);
router.post("/conversations/:id/read", messageController.markRead);
router.get("/messages/search", messageController.searchMessages);

// Friends
router.get("/friends", friendController.listFriends);
router.get("/friends/requests", friendController.listRequests);
router.post("/friends/request", friendController.sendRequest);
router.put("/friends/requests/:id/accept", friendController.acceptRequest);
router.put("/friends/requests/:id/reject", friendController.rejectRequest);
router.post("/friends/block/:userId", friendController.blockUser);
router.post("/friends/unblock/:userId", friendController.unblockUser);

// Notifications
router.get("/notifications", notificationController.list);
router.get("/notifications/unread", notificationController.unreadCount);
router.put("/notifications/read", notificationController.markAllRead);

// Media
router.post("/upload", upload.single("file"), (req, res) => {
  res.json({ url: req.file.path, name: req.file.originalname, size: req.file.size });
});

export default router;
