export type ID = string;

export interface User {
  _id: ID;
  username: string;
  email: string;
  fullName: string;
  bio: string;
  phone: string;
  avatarUrl: string;
  status: "online" | "offline" | "away";
  lastSeen: number;
  createdAt: number;
}

export interface PublicUser {
  _id: ID;
  username: string;
  fullName: string;
  avatarUrl: string;
  bio: string;
  status: PresenceStatus;
  lastSeen: number;
}

export type PresenceStatus = "online" | "offline" | "away";

export type MessageType = "text" | "image" | "file";

export interface Attachment {
  id: ID;
  type: "image" | "file";
  name: string;
  mime: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
}

export interface Message {
  _id: ID;
  conversationId: ID;
  senderId: ID;
  type: MessageType;
  text: string;
  attachments: Attachment[];
  replyToId?: ID | null;
  editedAt?: number | null;
  deleted?: boolean;
  pinned?: boolean;
  starredBy: ID[];
  readBy: ID[];
  deliveredTo: ID[];
  mentions: ID[];
  createdAt: number;
  forwardedFrom?: { userId: ID; fullName: string } | null;
}

export type ConversationType = "dm" | "group";

export interface Conversation {
  _id: ID;
  type: ConversationType;
  name?: string;
  description?: string;
  avatarUrl?: string;
  memberIds: ID[];
  ownerId?: ID;
  adminIds?: ID[];
  pinnedMessageIds?: ID[];
  createdAt: number;
  updatedAt: number;
  lastMessageId?: ID | null;
}

export type FriendRequestStatus = "pending" | "accepted" | "rejected";

export interface FriendRequest {
  _id: ID;
  fromId: ID;
  toId: ID;
  status: FriendRequestStatus;
  createdAt: number;
}

export type NotificationType =
  | "friend_request"
  | "friend_accepted"
  | "group_invite"
  | "mention"
  | "message";

export interface AppNotification {
  _id: ID;
  userId: ID;
  type: NotificationType;
  title: string;
  body: string;
  actorId?: ID;
  conversationId?: ID;
  read: boolean;
  createdAt: number;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  userId: ID;
  expiresAt: number;
}
