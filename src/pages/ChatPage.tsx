import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  HiOutlineArrowLeft,
  HiOutlineSearch,
  HiOutlineDotsVertical,
  HiOutlinePaperClip,
  HiOutlineEmojiHappy,
  HiOutlinePaperAirplane,
  HiOutlineReply,
  HiOutlineTrash,
  HiOutlinePencil,
  HiOutlineStar,
  HiOutlineBookmark,
  HiOutlineClipboard,
  HiOutlineArrowCircleRight,
  HiOutlineX,
  HiOutlineInformationCircle,
  HiOutlineUsers,
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineEye,
  HiOutlineDownload,
  HiOutlinePhotograph,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useSocketEvent } from "../context/SocketContext";
import { SocketEvents } from "../context/SocketContext";
import { api } from "../lib/api";
import { bus } from "../lib/eventBus";
import { Avatar, EmptyState, Modal, Skeleton } from "../components/ui";
import {
  cx,
  formatDateLabel,
  formatFileSize,
  formatTime,
  formatLastSeen,
} from "../lib/utils";
import type { Attachment, Conversation, Message, User } from "../types";
import ConversationList from "../components/chat/ConversationList";
import GroupInfoModal from "../components/chat/GroupInfoModal";
import ForwardModal from "../components/chat/ForwardModal";
import ImagePreviewModal from "../components/chat/ImagePreviewModal";
import MessageMenu from "../components/chat/MessageMenu";

export default function ChatPage() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!conversationId) {
    return (
      <div className="flex h-full">
        <ConversationList activeId={null} />
        <div className="flex flex-1 items-center justify-center bg-ink-50 dark:bg-ink-950">
          <EmptyState
            icon={<HiOutlineInformationCircle size={32} />}
            title="Select a conversation"
            description="Choose a chat from the list to start messaging."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <ConversationList activeId={conversationId} />
      <ChatWindow conversationId={conversationId} onBack={() => navigate("/app")} />
    </div>
  );
}

function ChatWindow({
  conversationId,
  onBack,
}: {
  conversationId: string;
  onBack: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [typing, setTyping] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Message[]>([]);
  const [menuFor, setMenuFor] = useState<{ msg: Message; x: number; y: number } | null>(null);
  const [forwardMsg, setForwardMsg] = useState<Message | null>(null);
  const [previewImg, setPreviewImg] = useState<Attachment | null>(null);
  const [loading, setLoading] = useState(true);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshMessages = () => {
    setMessages(api.messages.list(conversationId));
    setConversation(api.conversations.get(conversationId) || null);
  };

  useEffect(() => {
    setLoading(true);
    refreshMessages();
    const c = api.conversations.get(conversationId);
    setConversation(c || null);
    if (c && c.type === "dm" && user) {
      const otherId = c.memberIds.find((id) => id !== user._id);
      setOtherUser(otherId ? api.users.me(otherId) || null : null);
    } else {
      setOtherUser(null);
    }
    setLoading(false);
    if (user) api.messages.markRead(conversationId, user._id);
  }, [conversationId, user]);

  useSocketEvent(SocketEvents.MessageReceived, (m: Message) => {
    if (m.conversationId !== conversationId) return;
    setMessages((prev) => {
      if (prev.some((x) => x._id === m._id)) return prev;
      return [...prev, m];
    });
    if (user && m.senderId !== user._id) api.messages.markRead(conversationId, user._id);
  });

  useSocketEvent(SocketEvents.MessageUpdated, (m: Message) => {
    setMessages((prev) => prev.map((x) => (x._id === m._id ? m : x)));
  });

  useSocketEvent(SocketEvents.MessageDeleted, ({ messageId }) => {
    setMessages((prev) =>
      prev.map((x) => (x._id === messageId ? { ...x, deleted: true, text: "", attachments: [] } : x))
    );
  });

  useSocketEvent(SocketEvents.ReadReceipt, () => {
    refreshMessages();
  });

  useSocketEvent(SocketEvents.PresenceUpdate, (p: { userId: string }) => {
    if (otherUser && p.userId === otherUser._id) {
      setOtherUser({ ...api.users.me(p.userId)! });
    }
  });

  useSocketEvent(SocketEvents.TypingStart, (p: { conversationId: string; userId: string }) => {
    if (p.conversationId === conversationId && user && p.userId !== user._id) {
      setTyping(true);
    }
  });

  useSocketEvent(SocketEvents.TypingStop, (p: { conversationId: string; userId: string }) => {
    if (p.conversationId === conversationId) setTyping(false);
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const usersById = useMemo(() => {
    const map = new Map<string, User>();
    conversation?.memberIds.forEach((id) => {
      const u = api.users.me(id);
      if (u) map.set(id, u);
    });
    if (user) map.set(user._id, user);
    return map;
  }, [conversation, user]);

  const isGroup = conversation?.type === "group";
  const title = isGroup ? conversation?.name : otherUser?.fullName;
  const avatar = isGroup ? conversation?.avatarUrl : otherUser?.avatarUrl;
  const status = isGroup ? undefined : otherUser?.status;
  const subtitle = isGroup
    ? `${conversation?.memberIds.length} members`
    : otherUser
    ? formatLastSeen(otherUser.lastSeen, otherUser.status)
    : "";

  const send = () => {
    if (!user || !conversation) return;
    if (!text.trim() && fileQueue.length === 0) return;
    const mentions = extractMentions(text);
    api.messages.send({
      conversationId,
      senderId: user._id,
      text: text.trim(),
      attachments: fileQueue,
      replyToId: replyTo?._id || null,
      mentions,
    });
    setText("");
    setReplyTo(null);
    setFileQueue([]);
    emitTypingStop();
  };

  const extractMentions = (t: string): string[] => {
    const matches = t.match(/@(\w+)/g) || [];
    return matches
      .map((m) => m.slice(1))
      .map((uname) => usersById.get(Array.from(usersById.values()).find((u) => u.username === uname)?._id || "")?._id || "")
      .filter(Boolean);
  };

  const [fileQueue, setFileQueue] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const atts: Attachment[] = [];
      for (const f of Array.from(e.target.files)) {
        atts.push(await api.media.upload(f));
      }
      setFileQueue((q) => [...q, ...atts]);
    } catch {
      toast("Upload failed", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onType = (v: string) => {
    setText(v);
    emitTypingStart();
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(emitTypingStop, 2000);
  };

  const emitTypingStart = () => {
    if (!user || !conversation) return;
    bus.emit(SocketEvents.TypingStart, { conversationId, userId: user._id });
  };
  const emitTypingStop = () => {
    if (!user || !conversation) return;
    bus.emit(SocketEvents.TypingStop, { conversationId, userId: user._id });
  };

  const openMenu = (e: React.MouseEvent, msg: Message) => {
    e.preventDefault();
    setMenuFor({ msg, x: e.clientX, y: e.clientY });
  };

  const runAction = (action: string, msg: Message) => {
    setMenuFor(null);
    switch (action) {
      case "reply":
        setReplyTo(msg);
        break;
      case "edit":
        setEditing(msg);
        setText(msg.text);
        break;
      case "copy":
        navigator.clipboard.writeText(msg.text);
        toast("Copied to clipboard", "success");
        break;
      case "pin":
        api.messages.pin(msg._id);
        toast(msg.pinned ? "Unpinned" : "Message pinned", "success");
        break;
      case "star":
        if (user) api.messages.star(user._id, msg._id);
        toast(msg.starredBy.includes(user?._id || "") ? "Unstarred" : "Starred", "success");
        break;
      case "forward":
        setForwardMsg(msg);
        break;
      case "delete":
        api.messages.delete(msg._id);
        toast("Message deleted", "success");
        break;
    }
  };

  const saveEdit = () => {
    if (!editing) return;
    api.messages.edit(editing._id, text.trim());
    setEditing(null);
    setText("");
  };

  const doSearch = (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    setSearchResults(api.messages.search(q, conversationId));
  };

  const pinnedMessages = messages.filter((m) => m.pinned);

  return (
    <div className="relative flex h-full flex-1 flex-col bg-ink-50 dark:bg-ink-950">
      {/* Header */}
      <header className="z-20 flex items-center gap-3 border-b border-ink-200 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-ink-800 dark:bg-ink-900/80">
        <button onClick={onBack} className="btn-ghost !p-2 lg:hidden">
          <HiOutlineArrowLeft size={20} />
        </button>
        <Avatar src={avatar} name={title || ""} size={40} status={status} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-base font-bold text-ink-900 dark:text-white">
            {title}
          </h2>
          <p className="truncate text-xs text-ink-500 dark:text-ink-400">
            {typing ? (
              <span className="text-brand-500">typing…</span>
            ) : (
              subtitle
            )}
          </p>
        </div>
        <button
          onClick={() => setShowSearch((s) => !s)}
          className="btn-ghost !p-2"
          aria-label="Search"
        >
          <HiOutlineSearch size={20} />
        </button>
        {isGroup && (
          <button onClick={() => setShowInfo(true)} className="btn-ghost !p-2" aria-label="Group info">
            <HiOutlineUsers size={20} />
          </button>
        )}
        <button className="btn-ghost !p-2" aria-label="More">
          <HiOutlineDotsVertical size={20} />
        </button>
      </header>

      {/* Search bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-ink-200 bg-white px-4 dark:border-ink-800 dark:bg-ink-900"
          >
            <div className="relative py-2">
              <HiOutlineSearch
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                size={18}
              />
              <input
                value={searchQuery}
                onChange={(e) => doSearch(e.target.value)}
                className="input pl-10"
                placeholder="Search messages in this chat"
                autoFocus
              />
              {searchResults.length > 0 && (
                <div className="mt-2 max-h-40 space-y-1 overflow-y-auto pb-2">
                  {searchResults.map((m) => (
                    <button
                      key={m._id}
                      onClick={() => {
                        const el = document.getElementById(`msg-${m._id}`);
                        el?.scrollIntoView({ behavior: "smooth", block: "center" });
                        el?.classList.add("ring-2", "ring-brand-500");
                        setTimeout(() => el?.classList.remove("ring-2", "ring-brand-500"), 1500);
                      }}
                      className="block w-full truncate rounded-lg px-3 py-1.5 text-left text-sm text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
                    >
                      {m.text}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pinned banner */}
      {pinnedMessages.length > 0 && (
        <div className="flex items-center gap-2 border-b border-ink-200 bg-brand-50/60 px-4 py-2 text-xs text-brand-700 dark:border-ink-800 dark:bg-brand-500/10 dark:text-brand-300">
          <HiOutlineBookmark size={14} />
          <span className="truncate">
            {pinnedMessages.length} pinned · {pinnedMessages[0].text || "Attachment"}
          </span>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className={cx("h-14", i % 2 ? "ml-auto w-1/2" : "w-1/2")} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={<HiOutlinePaperAirplane size={32} />}
            title="No messages yet"
            description="Say hello and start the conversation."
          />
        ) : (
          <MessageList
            messages={messages}
            usersById={usersById}
            meId={user?._id || ""}
            onMenu={openMenu}
            onPreviewImage={setPreviewImg}
          />
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-ink-200 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
        {replyTo && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm dark:bg-brand-500/10">
            <HiOutlineReply size={16} className="text-brand-500" />
            <span className="truncate text-ink-600 dark:text-ink-300">
              Replying to{" "}
              <strong>{usersById.get(replyTo.senderId)?.fullName}</strong>:{" "}
              {replyTo.text || "Attachment"}
            </span>
            <button onClick={() => setReplyTo(null)} className="ml-auto text-ink-400">
              <HiOutlineX size={16} />
            </button>
          </div>
        )}
        {editing && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-warning-50 px-3 py-2 text-sm dark:bg-warning-500/10">
            <HiOutlinePencil size={16} className="text-warning-600" />
            <span className="text-ink-600 dark:text-ink-300">Editing message</span>
            <button
              onClick={() => {
                setEditing(null);
                setText("");
              }}
              className="ml-auto text-ink-400"
            >
              <HiOutlineX size={16} />
            </button>
          </div>
        )}
        {fileQueue.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {fileQueue.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-2 rounded-lg bg-ink-100 px-3 py-2 text-xs dark:bg-ink-800"
              >
                {a.type === "image" ? (
                  <img src={a.url} alt="" className="h-8 w-8 rounded object-cover" />
                ) : (
                  <HiOutlinePaperClip size={16} className="text-brand-500" />
                )}
                <span className="max-w-32 truncate">{a.name}</span>
                <button
                  onClick={() => setFileQueue((q) => q.filter((x) => x.id !== a.id))}
                  className="text-ink-400 hover:text-error-500"
                >
                  <HiOutlineX size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            ref={fileRef}
            type="file"
            multiple
            onChange={onFile}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.txt,.zip"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="btn-ghost !p-2.5"
            aria-label="Attach"
          >
            {uploading ? <Skeleton className="h-5 w-5 rounded-full" /> : <HiOutlinePaperClip size={20} />}
          </button>
          <div className="relative flex-1">
            <textarea
              value={text}
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  editing ? saveEdit() : send();
                }
              }}
              rows={1}
              placeholder={editing ? "Edit message…" : "Type a message…  Use @ to mention"}
              className="input max-h-32 resize-none py-2.5"
              style={{ minHeight: 42 }}
            />
          </div>
          <button className="btn-ghost !p-2.5" aria-label="Emoji">
            <HiOutlineEmojiHappy size={20} />
          </button>
          <button
            onClick={editing ? saveEdit : send}
            disabled={!text.trim() && fileQueue.length === 0}
            className="btn-primary !p-2.5"
            aria-label="Send"
          >
            <HiOutlinePaperAirplane size={20} />
          </button>
        </div>
      </div>

      {/* Context menu */}
      <MessageMenu
        menuFor={menuFor}
        onClose={() => setMenuFor(null)}
        onAction={runAction}
        isOwn={menuFor?.msg.senderId === user?._id}
      />

      {/* Modals */}
      {isGroup && conversation && (
        <GroupInfoModal
          open={showInfo}
          onClose={() => setShowInfo(false)}
          conversation={conversation}
          onUpdate={refreshMessages}
        />
      )}
      <ForwardModal
        message={forwardMsg}
        onClose={() => setForwardMsg(null)}
      />
      <ImagePreviewModal attachment={previewImg} onClose={() => setPreviewImg(null)} />
    </div>
  );
}

function MessageList({
  messages,
  usersById,
  meId,
  onMenu,
  onPreviewImage,
}: {
  messages: Message[];
  usersById: Map<string, User>;
  meId: string;
  onMenu: (e: React.MouseEvent, m: Message) => void;
  onPreviewImage: (a: Attachment) => void;
}) {
  let lastDate = "";
  return (
    <div className="mx-auto max-w-3xl space-y-1">
      {messages.map((m, i) => {
        const dateLabel = formatDateLabel(m.createdAt);
        const showDate = dateLabel !== lastDate;
        lastDate = dateLabel;
        const sender = usersById.get(m.senderId);
        const mine = m.senderId === meId;
        const prev = messages[i - 1];
        const grouped = prev && prev.senderId === m.senderId && !showDate;
        const reply = m.replyToId ? messages.find((x) => x._id === m.replyToId) : null;

        return (
          <div key={m._id}>
            {showDate && (
              <div className="my-4 flex items-center justify-center">
                <span className="glass chip text-xs font-medium text-ink-500 dark:text-ink-400">
                  {dateLabel}
                </span>
              </div>
            )}
            <motion.div
              id={`msg-${m._id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={cx("flex gap-2.5", mine ? "flex-row-reverse" : "flex-row", grouped ? "mt-0.5" : "mt-3")}
            >
              {!mine && (
                <div className="w-8 shrink-0">
                  {!grouped && <Avatar src={sender?.avatarUrl} name={sender?.fullName || ""} size={32} />}
                </div>
              )}
              <div className={cx("group relative max-w-[75%]", mine && "items-end")}>
                {!mine && !grouped && isGroupChat(messages, m) && (
                  <div className="mb-0.5 text-xs font-semibold text-brand-600 dark:text-brand-400">
                    {sender?.fullName}
                  </div>
                )}
                {reply && (
                  <div
                    className={cx(
                      "mb-1 rounded-lg border-l-2 px-2.5 py-1 text-xs text-ink-500 dark:text-ink-400",
                      mine ? "border-white/40 bg-white/10" : "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                    )}
                  >
                    <span className="font-semibold">{usersById.get(reply.senderId)?.fullName}: </span>
                    {reply.text || "Attachment"}
                  </div>
                )}
                <div
                  onContextMenu={(e) => onMenu(e, m)}
                  className={cx(
                    "relative cursor-default rounded-2xl px-3.5 py-2.5 text-sm shadow-sm transition",
                    mine
                      ? "bg-brand-500 text-white rounded-br-md"
                      : "bg-white text-ink-800 dark:bg-ink-800 dark:text-ink-100 rounded-bl-md",
                    m.deleted && "italic opacity-60"
                  )}
                >
                  {m.forwardedFrom && (
                    <div className={cx("mb-1 flex items-center gap-1 text-[11px] font-medium", mine ? "text-white/70" : "text-ink-400")}>
                      <HiOutlineArrowCircleRight size={12} /> Forwarded from {m.forwardedFrom.fullName}
                    </div>
                  )}
                  {m.attachments.map((a) =>
                    a.type === "image" ? (
                      <button key={a.id} onClick={() => onPreviewImage(a)} className="mb-2 block">
                        <img
                          src={a.thumbnailUrl || a.url}
                          alt={a.name}
                          className="max-h-64 max-w-full rounded-lg object-cover"
                        />
                      </button>
                    ) : (
                      <a
                        key={a.id}
                        href={a.url}
                        download={a.name}
                        className={cx(
                          "mb-2 flex items-center gap-3 rounded-lg p-2.5 transition",
                          mine ? "bg-white/15 hover:bg-white/25" : "bg-ink-100 dark:bg-ink-700"
                        )}
                      >
                        <div className={cx("flex h-10 w-10 items-center justify-center rounded-lg", mine ? "bg-white/20" : "bg-brand-500/10")}>
                          <HiOutlinePaperClip size={18} className={mine ? "text-white" : "text-brand-500"} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold">{a.name}</div>
                          <div className={cx("text-[11px]", mine ? "text-white/70" : "text-ink-400")}>
                            {formatFileSize(a.size)}
                          </div>
                        </div>
                        <HiOutlineDownload size={16} className={mine ? "text-white" : "text-ink-400"} />
                      </a>
                    )
                  )}
                  {m.deleted ? (
                    <span className="italic">🚫 This message was deleted</span>
                  ) : (
                    <span className="whitespace-pre-wrap break-words">{renderText(m.text, mine)}</span>
                  )}
                  {m.editedAt && !m.deleted && (
                    <span className={cx("ml-1 text-[10px]", mine ? "text-white/60" : "text-ink-400")}>edited</span>
                  )}
                  <div className={cx("mt-0.5 flex items-center gap-1 text-[10px]", mine ? "justify-end text-white/70" : "text-ink-400")}>
                    <span>{formatTime(m.createdAt)}</span>
                    {m.starredBy.length > 0 && <HiOutlineStar size={11} className="text-warning-500" />}
                    {mine && <ReadReceipts message={m} />}
                  </div>
                </div>
                <button
                  onClick={(e) => onMenu(e, m)}
                  className={cx(
                    "absolute top-1 opacity-0 transition group-hover:opacity-100",
                    mine ? "-left-8" : "-right-8"
                  )}
                >
                  <HiOutlineDotsVertical size={16} className="text-ink-400 hover:text-ink-700 dark:hover:text-ink-200" />
                </button>
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

function isGroupChat(_messages: Message[], _m: Message) {
  return true;
}

function renderText(text: string, _mine: boolean) {
  if (!text) return null;
  const parts = text.split(/(@\w+)/g);
  return parts.map((p, i) =>
    p.startsWith("@") ? (
      <span key={i} className="font-semibold text-brand-300 bg-brand-500/20 rounded px-1">
        {p}
      </span>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}

function ReadReceipts({ message }: { message: Message }) {
  const readCount = message.readBy.filter((id) => id !== message.senderId).length;
  const delivered = message.deliveredTo.length > 1;
  if (readCount > 0) return <HiOutlineCheckCircle size={13} className="text-white" />;
  if (delivered) return <HiOutlineCheck size={13} className="text-white/80" />;
  return <HiOutlineCheck size={13} className="text-white/60" />;
}
