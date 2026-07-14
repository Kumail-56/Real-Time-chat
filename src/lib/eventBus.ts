type Handler = (payload: any) => void;

class EventBus {
  private handlers = new Map<string, Set<Handler>>();

  on(event: string, handler: Handler): () => void {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler);
    return () => this.off(event, handler);
  }

  off(event: string, handler: Handler): void {
    this.handlers.get(event)?.delete(handler);
  }

  emit(event: string, payload?: any): void {
    this.handlers.get(event)?.forEach((h) => h(payload));
  }
}

export const bus = new EventBus();

export const SocketEvents = {
  MessageReceived: "message:received",
  MessageUpdated: "message:updated",
  MessageDeleted: "message:deleted",
  TypingStart: "typing:start",
  TypingStop: "typing:stop",
  PresenceUpdate: "presence:update",
  ConversationUpdated: "conversation:updated",
  NotificationReceived: "notification:received",
  ReadReceipt: "message:read",
} as const;
