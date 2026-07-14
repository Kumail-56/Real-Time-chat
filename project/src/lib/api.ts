import { store } from "./store";

// In a production deployment this layer would call the Express backend via axios.
// Here it wraps the in-browser mock store so the full product is exercisable end-to-end.
// Swap the implementations below for `axios.post('/api/...')` calls to go live.

export const api = {
  auth: {
    register: (input: {
      fullName: string;
      username: string;
      email: string;
      password: string;
    }) => store.register(input),
    login: (email: string, password: string) => store.login(email, password),
  },
  users: {
    me: (id: string) => store.getUser(id),
    search: (q: string, excludeId?: string) => store.searchUsers(q, excludeId),
    update: (id: string, patch: any) => store.updateProfile(id, patch),
  },
  friends: {
    list: (id: string) => store.friends(id),
    requests: (id: string) => store.incomingRequests(id),
    outgoing: (id: string) => store.outgoingRequests(id),
    send: (from: string, to: string) => store.sendFriendRequest(from, to),
    accept: (id: string) => store.acceptFriendRequest(id),
    reject: (id: string) => store.rejectFriendRequest(id),
    remove: (u: string, o: string) => store.removeFriend(u, o),
    block: (u: string, o: string) => store.blockUser(u, o),
    unblock: (u: string, o: string) => store.unblockUser(u, o),
    blocked: (u: string) => store.blockedUsers(u),
  },
  conversations: {
    list: (id: string) => store.conversationsFor(id),
    get: (id: string) => store.getConversation(id),
    dm: (a: string, b: string) => store.getOrCreateDM(a, b),
    createGroup: (input: any) => store.createGroup(input),
    rename: (id: string, name: string, desc?: string) =>
      store.renameGroup(id, name, desc),
    addMembers: (id: string, ids: string[]) => store.addMembers(id, ids),
    removeMember: (id: string, m: string) => store.removeMember(id, m),
  },
  messages: {
    list: (cId: string) => store.messagesFor(cId),
    send: (input: any) => store.sendMessage(input),
    edit: (id: string, text: string) => store.editMessage(id, text),
    delete: (id: string) => store.deleteMessage(id),
    pin: (id: string) => store.togglePin(id),
    star: (userId: string, id: string) => store.toggleStar(userId, id),
    starred: (userId: string) => store.starredMessages(userId),
    search: (q: string, cId?: string) => store.searchMessages(q, cId),
    markRead: (cId: string, uId: string) => store.markRead(cId, uId),
  },
  notifications: {
    list: (id: string) => store.notificationsFor(id),
    unread: (id: string) => store.unreadNotificationCount(id),
    markAll: (id: string) => store.markAllNotificationsRead(id),
  },
  media: {
    upload: (file: File) => store.uploadFile(file),
  },
  reset: () => store.reset(),
};
