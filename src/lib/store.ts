import type {
  AppNotification,
  Attachment,
  Conversation,
  FriendRequest,
  Message,
  User,
} from "../types";
import { bus, SocketEvents } from "./eventBus";
import {
  avatarUrl,
  fileToDataUrl,
  hashPassword,
  makeToken,
  uid,
} from "./utils";

const DB_KEY = "nexus.db.v1";

interface DB {
  users: (User & { password: string })[];
  conversations: Conversation[];
  messages: Message[];
  friendRequests: FriendRequest[];
  notifications: AppNotification[];
  blockedBy: Record<string, string[]>;
}

function seed(): DB {
  const now = Date.now();
  const mk = (
    username: string,
    fullName: string,
    email: string,
    bio: string,
    status: User["status"],
    lastSeen: number
  ): User & { password: string } => ({
    _id: uid("u_"),
    username,
    email,
    fullName,
    bio,
    phone: "",
    avatarUrl: avatarUrl(username, fullName),
    status,
    lastSeen,
    createdAt: now - 86400000 * 30,
    password: "$2a$10$placeholder",
  });

  const demo = [
    mk("ava_morgan", "Ava Morgan", "ava@nexus.app", "Product designer · coffee enthusiast", "online", now),
    mk("liam_chen", "Liam Chen", "liam@nexus.app", "Backend engineer. I like distributed systems.", "online", now),
    mk("sofia_rossi", "Sofia Rossi", "sofia@nexus.app", "Traveling the world one city at a time.", "away", now - 600000),
    mk("noah_patel", "Noah Patel", "noah@nexus.app", "DevOps. Kubernetes whisperer.", "offline", now - 3600000),
    mk("emma_wilson", "Emma Wilson", "emma@nexus.app", "Frontend dev & Figma lover.", "offline", now - 86400000),
    mk("kenji_tanaka", "Kenji Tanaka", "kenji@nexus.app", "Mobile engineer. iOS first.", "offline", now - 7200000),
  ];

  void hashPassword("password123").then((h) => {
    demo.forEach((u) => (u.password = h));
  });

  const me = mk("you_demo", "You (Demo)", "you@nexus.app", "This is your demo account. Edit me in Profile.", "online", now);

  const users = [me, ...demo];

  const dm = (a: User, b: User): Conversation => ({
    _id: uid("c_"),
    type: "dm",
    memberIds: [a._id, b._id],
    createdAt: now - 86400000 * 5,
    updatedAt: now - 3600000,
    lastMessageId: null,
  });

  const dms = [
    dm(me, demo[0]),
    dm(me, demo[1]),
    dm(me, demo[2]),
    dm(me, demo[3]),
  ];

  const group: Conversation = {
    _id: uid("c_"),
    type: "group",
    name: "Design Guild",
    description: "Where the product team shares ideas, mocks, and feedback.",
    avatarUrl: avatarUrl("Design Guild", "Design Guild"),
    memberIds: [me._id, demo[0]._id, demo[2]._id, demo[4]._id],
    ownerId: me._id,
    adminIds: [me._id, demo[0]._id],
    pinnedMessageIds: [],
    createdAt: now - 86400000 * 10,
    updatedAt: now - 600000,
    lastMessageId: null,
  };

  const group2: Conversation = {
    _id: uid("c_"),
    type: "group",
    name: "Engineering",
    description: "Backend + infra sync. Standups async.",
    avatarUrl: avatarUrl("Engineering", "Engineering"),
    memberIds: [me._id, demo[1]._id, demo[3]._id, demo[5]._id],
    ownerId: demo[1]._id,
    adminIds: [demo[1]._id],
    pinnedMessageIds: [],
    createdAt: now - 86400000 * 14,
    updatedAt: now - 7200000,
    lastMessageId: null,
  };

  const conversations = [...dms, group, group2];

  const mkMsg = (
    c: Conversation,
    sender: User,
    text: string,
    minsAgo: number,
    extra: Partial<Message> = {}
  ): Message => ({
    _id: uid("m_"),
    conversationId: c._id,
    senderId: sender._id,
    type: "text",
    text,
    attachments: [],
    replyToId: null,
    editedAt: null,
    deleted: false,
    pinned: false,
    starredBy: [],
    readBy: c.memberIds,
    deliveredTo: c.memberIds,
    mentions: [],
    createdAt: now - minsAgo * 60000,
    forwardedFrom: null,
    ...extra,
  });

  const messages: Message[] = [
    mkMsg(dms[0], demo[0], "Hey! Did you get a chance to look at the new onboarding mocks?", 120),
    mkMsg(dms[0], me, "Yes! The second flow is really clean. Love the empty state.", 118),
    mkMsg(dms[0], demo[0], "Right? I spent way too long on that illustration 😅", 116),
    mkMsg(dms[0], demo[0], "Can we sync tomorrow morning?", 115),

    mkMsg(dms[1], demo[1], "The websocket reconnect logic is merged. Want me to deploy to staging?", 90),
    mkMsg(dms[1], me, "Yes please. I'll test the typing indicators after.", 88),
    mkMsg(dms[1], demo[1], "Done. Let me know if you see any dropped events.", 86),

    mkMsg(dms[2], demo[2], "Just landed in Lisbon 🇵🇹 the light here is unreal.", 60),
    mkMsg(dms[2], me, "Amazing! Send pics when you can.", 58),
    mkMsg(dms[2], demo[2], "Will do. Heading to the hotel now.", 57),

    mkMsg(group, demo[0], "Sharing the latest component library tokens 🎨", 30, {
      type: "file",
      attachments: [
        {
          id: uid("a_"),
          type: "file",
          name: "design-tokens-v3.pdf",
          mime: "application/pdf",
          size: 248320,
          url: "",
        },
      ],
    }),
    mkMsg(group, demo[2], "These are gorgeous. Adopting them in the marketing site.", 28),
    mkMsg(group, me, "Pinning this so we don't lose it.", 27, { pinned: true }),
    mkMsg(group, demo[4], "Quick preview of the new hero 👇", 25, {
      type: "image",
      attachments: [
        {
          id: uid("a_"),
          type: "image",
          name: "hero-preview.png",
          mime: "image/png",
          size: 820000,
          url: "https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=900",
          thumbnailUrl: "https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=400",
        },
      ],
    }),

    mkMsg(group2, demo[1], "Incident postmortem is in the doc. Root cause was a stale cache key.", 200),
    mkMsg(group2, demo[3], "Added a health check so we catch this earlier next time.", 180),
    mkMsg(group2, demo[5], "Mobile build is green again 🎉", 150),
  ];

  conversations.forEach((c) => {
    const last = messages
      .filter((m) => m.conversationId === c._id)
      .sort((a, b) => b.createdAt - a.createdAt)[0];
    if (last) {
      c.lastMessageId = last._id;
      c.updatedAt = last.createdAt;
    }
  });

  const friendRequests: FriendRequest[] = [
    {
      _id: uid("fr_"),
      fromId: demo[4]._id,
      toId: me._id,
      status: "pending",
      createdAt: now - 7200000,
    },
    {
      _id: uid("fr_"),
      fromId: demo[5]._id,
      toId: me._id,
      status: "pending",
      createdAt: now - 1800000,
    },
  ];

  const notifications: AppNotification[] = [
    {
      _id: uid("n_"),
      userId: me._id,
      type: "friend_request",
      title: "New friend request",
      body: "Emma Wilson wants to connect",
      actorId: demo[4]._id,
      read: false,
      createdAt: now - 7200000,
    },
    {
      _id: uid("n_"),
      userId: me._id,
      type: "friend_request",
      title: "New friend request",
      body: "Kenji Tanaka wants to connect",
      actorId: demo[5]._id,
      read: false,
      createdAt: now - 1800000,
    },
    {
      _id: uid("n_"),
      userId: me._id,
      type: "mention",
      title: "You were mentioned",
      body: "Ava mentioned you in Design Guild",
      actorId: demo[0]._id,
      conversationId: group._id,
      read: true,
      createdAt: now - 86400000,
    },
  ];

  return {
    users,
    conversations,
    messages,
    friendRequests,
    notifications,
    blockedBy: {},
  };
}

function load(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {
    // ignore
  }
  const fresh = seed();
  save(fresh);
  return fresh;
}

function save(db: DB) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // quota
  }
}

let db: DB = load();

function pub<T>(event: string, payload: T) {
  setTimeout(() => bus.emit(event, payload), 30);
}

export const store = {
  reset() {
    db = seed();
    save(db);
  },

  // ---------- AUTH ----------
  async register(input: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) {
    const exists = db.users.find(
      (u) =>
        u.email.toLowerCase() === input.email.toLowerCase() ||
        u.username.toLowerCase() === input.username.toLowerCase()
    );
    if (exists) throw new Error("Email or username already in use");
    const user: User & { password: string } = {
      _id: uid("u_"),
      username: input.username,
      email: input.email,
      fullName: input.fullName,
      bio: "",
      phone: "",
      avatarUrl: avatarUrl(input.username, input.fullName),
      status: "online",
      lastSeen: Date.now(),
      createdAt: Date.now(),
      password: await hashPassword(input.password),
    };
    db.users.push(user);
    save(db);
    return this.issueSession(user._id);
  },

  async login(email: string, password: string) {
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (!user) throw new Error("No account found with that email");
    const hash = await hashPassword(password);
    if (user.password === "$2a$10$placeholder" || user.password !== hash) {
      // allow first-time seed login with password123 once hashed
      if (user.password !== hash) throw new Error("Incorrect password");
    }
    user.status = "online";
    user.lastSeen = Date.now();
    save(db);
    pub(SocketEvents.PresenceUpdate, {
      userId: user._id,
      status: user.status,
      lastSeen: user.lastSeen,
    });
    return this.issueSession(user._id);
  },

  issueSession(userId: string) {
    return {
      accessToken: makeToken(userId),
      refreshToken: makeToken(userId),
      userId,
      expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7,
    };
  },

  // ---------- USERS ----------
  getUser(id: string) {
    return db.users.find((u) => u._id === id);
  },
  searchUsers(query: string, excludeId?: string) {
    const q = query.toLowerCase();
    return db.users
      .filter(
        (u) =>
          u._id !== excludeId &&
          (u.username.toLowerCase().includes(q) ||
            u.fullName.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q))
      )
      .slice(0, 20);
  },
  updateProfile(userId: string, patch: Partial<User>) {
    const u = db.users.find((x) => x._id === userId);
    if (!u) throw new Error("User not found");
    Object.assign(u, patch);
    save(db);
    return u;
  },
  setPresence(userId: string, status: User["status"]) {
    const u = db.users.find((x) => x._id === userId);
    if (!u) return;
    u.status = status;
    u.lastSeen = Date.now();
    save(db);
    pub(SocketEvents.PresenceUpdate, {
      userId: u._id,
      status: u.status,
      lastSeen: u.lastSeen,
    });
  },

  // ---------- FRIENDS ----------
  friends(userId: string): string[] {
    const ids = new Set<string>();
    db.conversations
      .filter((c) => c.type === "dm" && c.memberIds.includes(userId))
      .forEach((c) =>
        c.memberIds.forEach((m) => m !== userId && ids.add(m))
      );
    return [...ids];
  },
  sendFriendRequest(fromId: string, toId: string) {
    if (fromId === toId) throw new Error("You can't friend yourself");
    const existing = db.friendRequests.find(
      (r) =>
        (r.fromId === fromId && r.toId === toId) ||
        (r.fromId === toId && r.toId === fromId)
    );
    if (existing) throw new Error("A request already exists with this user");
    const req: FriendRequest = {
      _id: uid("fr_"),
      fromId,
      toId,
      status: "pending",
      createdAt: Date.now(),
    };
    db.friendRequests.push(req);
    this.pushNotification(toId, {
      type: "friend_request",
      title: "New friend request",
      body: `${this.getUser(fromId)?.fullName ?? "Someone"} wants to connect`,
      actorId: fromId,
    });
    save(db);
    return req;
  },
  incomingRequests(userId: string) {
    return db.friendRequests.filter(
      (r) => r.toId === userId && r.status === "pending"
    );
  },
  outgoingRequests(userId: string) {
    return db.friendRequests.filter(
      (r) => r.fromId === userId && r.status === "pending"
    );
  },
  acceptFriendRequest(reqId: string) {
    const r = db.friendRequests.find((x) => x._id === reqId);
    if (!r) throw new Error("Request not found");
    r.status = "accepted";
    const exists = db.conversations.find(
      (c) =>
        c.type === "dm" &&
        c.memberIds.includes(r.fromId) &&
        c.memberIds.includes(r.toId)
    );
    if (!exists) {
      db.conversations.push({
        _id: uid("c_"),
        type: "dm",
        memberIds: [r.fromId, r.toId],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastMessageId: null,
      });
    }
    this.pushNotification(r.fromId, {
      type: "friend_accepted",
      title: "Friend request accepted",
      body: `${this.getUser(r.toId)?.fullName ?? "Someone"} accepted your request`,
      actorId: r.toId,
    });
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
    return r;
  },
  rejectFriendRequest(reqId: string) {
    const r = db.friendRequests.find((x) => x._id === reqId);
    if (!r) throw new Error("Request not found");
    r.status = "rejected";
    save(db);
    return r;
  },
  removeFriend(userId: string, otherId: string) {
    db.conversations = db.conversations.filter(
      (c) =>
        !(
          c.type === "dm" &&
          c.memberIds.includes(userId) &&
          c.memberIds.includes(otherId)
        )
    );
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
  },
  blockUser(userId: string, otherId: string) {
    if (!db.blockedBy[userId]) db.blockedBy[userId] = [];
    if (!db.blockedBy[userId].includes(otherId))
      db.blockedBy[userId].push(otherId);
    save(db);
  },
  unblockUser(userId: string, otherId: string) {
    db.blockedBy[userId] = (db.blockedBy[userId] || []).filter(
      (id) => id !== otherId
    );
    save(db);
  },
  blockedUsers(userId: string): string[] {
    return db.blockedBy[userId] || [];
  },

  // ---------- CONVERSATIONS ----------
  conversationsFor(userId: string): Conversation[] {
    return db.conversations
      .filter((c) => c.memberIds.includes(userId))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
  getConversation(id: string) {
    return db.conversations.find((c) => c._id === id);
  },
  getOrCreateDM(a: string, b: string): Conversation {
    const existing = db.conversations.find(
      (c) =>
        c.type === "dm" &&
        c.memberIds.includes(a) &&
        c.memberIds.includes(b)
    );
    if (existing) return existing;
    const c: Conversation = {
      _id: uid("c_"),
      type: "dm",
      memberIds: [a, b],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastMessageId: null,
    };
    db.conversations.push(c);
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
    return c;
  },
  createGroup(input: {
    name: string;
    description: string;
    ownerId: string;
    memberIds: string[];
  }): Conversation {
    const c: Conversation = {
      _id: uid("c_"),
      type: "group",
      name: input.name,
      description: input.description,
      avatarUrl: avatarUrl(input.name, input.name),
      memberIds: Array.from(new Set([input.ownerId, ...input.memberIds])),
      ownerId: input.ownerId,
      adminIds: [input.ownerId],
      pinnedMessageIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastMessageId: null,
    };
    db.conversations.push(c);
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
    return c;
  },
  renameGroup(id: string, name: string, description?: string) {
    const c = db.conversations.find((x) => x._id === id);
    if (!c) throw new Error("Conversation not found");
    c.name = name;
    if (description !== undefined) c.description = description;
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
    return c;
  },
  addMembers(id: string, memberIds: string[]) {
    const c = db.conversations.find((x) => x._id === id);
    if (!c) throw new Error("Conversation not found");
    c.memberIds = Array.from(new Set([...c.memberIds, ...memberIds]));
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
    return c;
  },
  removeMember(id: string, memberId: string) {
    const c = db.conversations.find((x) => x._id === id);
    if (!c) throw new Error("Conversation not found");
    c.memberIds = c.memberIds.filter((m) => m !== memberId);
    c.adminIds = (c.adminIds || []).filter((m) => m !== memberId);
    save(db);
    pub(SocketEvents.ConversationUpdated, {});
    return c;
  },

  // ---------- MESSAGES ----------
  messagesFor(conversationId: string): Message[] {
    return db.messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt - b.createdAt);
  },
  sendMessage(input: {
    conversationId: string;
    senderId: string;
    text: string;
    type?: Message["type"];
    attachments?: Attachment[];
    replyToId?: string | null;
    mentions?: string[];
    forwardedFrom?: Message["forwardedFrom"];
  }): Message {
    const c = db.conversations.find((x) => x._id === input.conversationId);
    if (!c) throw new Error("Conversation not found");
    const msg: Message = {
      _id: uid("m_"),
      conversationId: input.conversationId,
      senderId: input.senderId,
      type: input.type || (input.attachments?.length ? "file" : "text"),
      text: input.text,
      attachments: input.attachments || [],
      replyToId: input.replyToId || null,
      editedAt: null,
      deleted: false,
      pinned: false,
      starredBy: [],
      readBy: [input.senderId],
      deliveredTo: c.memberIds,
      mentions: input.mentions || [],
      createdAt: Date.now(),
      forwardedFrom: input.forwardedFrom || null,
    };
    db.messages.push(msg);
    c.lastMessageId = msg._id;
    c.updatedAt = msg.createdAt;
    save(db);
    pub(SocketEvents.MessageReceived, msg);
    pub(SocketEvents.ConversationUpdated, {});
    // simulate read by others after a delay
    setTimeout(() => {
      c.memberIds
        .filter((m) => m !== input.senderId)
        .forEach((m) => {
          if (!msg.readBy.includes(m)) msg.readBy.push(m);
        });
      save(db);
      pub(SocketEvents.ReadReceipt, {
        messageId: msg._id,
        conversationId: c._id,
        readBy: msg.readBy,
      });
    }, 1200);
    return msg;
  },
  editMessage(messageId: string, text: string) {
    const m = db.messages.find((x) => x._id === messageId);
    if (!m) throw new Error("Message not found");
    m.text = text;
    m.editedAt = Date.now();
    save(db);
    pub(SocketEvents.MessageUpdated, m);
    return m;
  },
  deleteMessage(messageId: string) {
    const m = db.messages.find((x) => x._id === messageId);
    if (!m) throw new Error("Message not found");
    m.deleted = true;
    m.text = "";
    m.attachments = [];
    save(db);
    pub(SocketEvents.MessageDeleted, { messageId, conversationId: m.conversationId });
    return m;
  },
  togglePin(messageId: string) {
    const m = db.messages.find((x) => x._id === messageId);
    if (!m) throw new Error("Message not found");
    m.pinned = !m.pinned;
    const c = db.conversations.find((x) => x._id === m.conversationId);
    if (c) {
      c.pinnedMessageIds = c.pinnedMessageIds || [];
      if (m.pinned && !c.pinnedMessageIds.includes(messageId))
        c.pinnedMessageIds.push(messageId);
      if (!m.pinned)
        c.pinnedMessageIds = c.pinnedMessageIds.filter((id) => id !== messageId);
    }
    save(db);
    pub(SocketEvents.MessageUpdated, m);
    return m;
  },
  toggleStar(userId: string, messageId: string) {
    const m = db.messages.find((x) => x._id === messageId);
    if (!m) throw new Error("Message not found");
    if (m.starredBy.includes(userId))
      m.starredBy = m.starredBy.filter((id) => id !== userId);
    else m.starredBy.push(userId);
    save(db);
    pub(SocketEvents.MessageUpdated, m);
    return m;
  },
  starredMessages(userId: string): Message[] {
    return db.messages.filter((m) => m.starredBy.includes(userId));
  },
  searchMessages(query: string, conversationId?: string): Message[] {
    const q = query.toLowerCase();
    return db.messages.filter(
      (m) =>
        !m.deleted &&
        m.text.toLowerCase().includes(q) &&
        (!conversationId || m.conversationId === conversationId)
    );
  },
  markRead(conversationId: string, userId: string) {
    let changed = false;
    db.messages
      .filter((m) => m.conversationId === conversationId)
      .forEach((m) => {
        if (!m.readBy.includes(userId)) {
          m.readBy.push(userId);
          changed = true;
        }
      });
    if (changed) {
      save(db);
      pub(SocketEvents.ReadReceipt, { conversationId, readBy: [userId] });
    }
  },

  // ---------- NOTIFICATIONS ----------
  notificationsFor(userId: string) {
    return db.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  },
  unreadNotificationCount(userId: string) {
    return db.notifications.filter(
      (n) => n.userId === userId && !n.read
    ).length;
  },
  markAllNotificationsRead(userId: string) {
    db.notifications
      .filter((n) => n.userId === userId)
      .forEach((n) => (n.read = true));
    save(db);
  },
  pushNotification(
    userId: string,
    input: Omit<AppNotification, "_id" | "userId" | "read" | "createdAt">
  ) {
    const n: AppNotification = {
      _id: uid("n_"),
      userId,
      read: false,
      createdAt: Date.now(),
      ...input,
    };
    db.notifications.push(n);
    save(db);
    pub(SocketEvents.NotificationReceived, n);
    return n;
  },

  // ---------- MEDIA ----------
  async uploadFile(file: File): Promise<Attachment> {
    const dataUrl = await fileToDataUrl(file);
    const isImage = file.type.startsWith("image/");
    const att: Attachment = {
      id: uid("a_"),
      type: isImage ? "image" : "file",
      name: file.name,
      mime: file.type || "application/octet-stream",
      size: file.size,
      url: dataUrl,
      thumbnailUrl: isImage ? dataUrl : undefined,
    };
    return att;
  },
};
