"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BellOff,
  CheckCheck,
  FilePlus2,
  Forward,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Reply,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useActivity } from "@/contexts/WebSocketContext";
import {
  clearChat,
  deleteChatMessage,
  editChatMessage,
  forwardChatMessage,
  getChatMedia,
  getChatMessages,
  getChatPeople,
  getConversation,
  getInbox,
  hideChatMessage,
  leaveGroup,
  muteChat,
  reactChatMessage,
  readChat,
  sendChatAttachment,
  sendChatText,
  setChatTyping,
  shareChatLocation,
  startDirect,
  startGroup,
  stopLiveLocation,
  updateLiveLocation,
  type ChatConversation,
  type ChatMessage,
  type ChatPerson,
} from "@/lib/api";
import ChatAttachment from "@/components/ChatAttachment";
import Modal from "@/components/Modal";

function conversationTitle(chat: ChatConversation, me?: string) {
  return chat.isGroup
    ? chat.title || "Group chat"
    : chat.members.find((member) => member.id !== me)?.displayName ||
        chat.members.find((member) => member.id !== me)?.username ||
        "Conversation";
}

function MessagesScreen() {
  const { user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const [inbox, setInbox] = useState<ChatConversation[]>([]);
  const [selected, setSelected] = useState<ChatConversation | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const conversationId = params.get("conversation");
  const to = params.get("to") || params.get("user");
  useEffect(() => {
    if (!user) return;
    let active = true;
    let busy = false;
    const abort = new AbortController();
    const poll = async () => {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const rows = await getInbox(abort.signal);
        if (active) {
          setInbox(rows);
          setSelected(
            (current) => rows.find((row) => row.id === current?.id) || current,
          );
          setError("");
        }
      } catch (failure) {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load messages.",
          );
      } finally {
        busy = false;
        if (active) setLoading(false);
      }
    };
    void poll();
    const timer = setInterval(() => {
      void poll();
    }, 10000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      active = false;
      abort.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [user]);
  useEffect(() => {
    if (!user || (!conversationId && !to)) return;
    let cancelled = false;
    const request = conversationId
      ? getConversation(conversationId)
      : startDirect(to!);
    request
      .then((chat) => {
        if (cancelled) return;
        setSelected(chat);
        setInbox((rows) => [chat, ...rows.filter((row) => row.id !== chat.id)]);
        if (!conversationId)
          router.replace(`/messages?conversation=${chat.id}`, {
            scroll: false,
          });
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not open this conversation.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [conversationId, to, user, router]);
  const select = (chat: ChatConversation) => {
    setSelected(chat);
    router.replace(`/messages?conversation=${chat.id}`, { scroll: false });
  };
  const close = () => {
    setSelected(null);
    router.replace("/messages", { scroll: false });
  };
  return (
    <div className="flex h-[calc(100dvh-8rem)] min-h-96 overflow-hidden rounded-3xl border border-border bg-card">
      <aside
        className={`${selected ? "hidden md:flex" : "flex"} w-full shrink-0 flex-col md:w-64 md:border-r md:border-border`}
      >
        <header className="flex items-center justify-between border-b border-border p-4">
          <h1 className="text-xl font-black">Messages</h1>
          <button
            onClick={() => setCreating(true)}
            aria-label="New chat"
            className="rounded-full p-2 hover:bg-surface"
          >
            <Plus size={20} />
          </button>
        </header>
        {error && (
          <p role="alert" className="p-4 text-xs text-red-500">
            {error}
          </p>
        )}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <Loader2 className="mx-auto my-8 animate-spin text-muted" />
          )}
          {!loading && !inbox.length && (
            <p className="p-6 text-sm text-muted">
              Start a conversation with someone you follow.
            </p>
          )}
          {inbox.map((chat) => (
            <button
              key={chat.id}
              onClick={() => select(chat)}
              className={`flex w-full items-center gap-3 border-b border-border p-4 text-left ${chat.id === selected?.id ? "bg-accent/10" : "hover:bg-surface"}`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-accent">
                {chat.isGroup ? (
                  <Users size={20} />
                ) : (
                  <MessageCircle size={20} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm">
                  {conversationTitle(chat, user?.id)}
                </strong>
                <span className="mt-1 block truncate text-xs text-muted">
                  {chat.lastMessage || "Start chatting"}
                </span>
              </span>
              {chat.muted ? (
                <BellOff size={14} className="text-muted" />
              ) : (
                chat.unreadCount > 0 && (
                  <span className="rounded-full bg-accent px-2 py-1 text-xs font-bold text-white">
                    {chat.unreadCount}
                  </span>
                )
              )}
            </button>
          ))}
        </div>
      </aside>
      {selected ? (
        <ChatWindow
          key={selected.id}
          chat={selected}
          inbox={inbox}
          onBack={close}
          onChanged={(chat) => {
            setSelected(chat);
            setInbox((rows) => [
              chat,
              ...rows.filter((row) => row.id !== chat.id),
            ]);
          }}
          onLeft={() => {
            setInbox((rows) => rows.filter((row) => row.id !== selected.id));
            close();
          }}
        />
      ) : (
        <div className="hidden flex-1 flex-col items-center justify-center gap-4 p-8 text-center text-muted md:flex">
          <MessageCircle size={40} />
          <p>Choose a chat or start a new one.</p>
          <button onClick={() => setCreating(true)} className="primary-button">
            New chat
          </button>
        </div>
      )}
      {creating && (
        <NewChat
          onClose={() => setCreating(false)}
          onCreated={(chat) => {
            setCreating(false);
            select(chat);
          }}
        />
      )}
    </div>
  );
}

function NewChat({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (chat: ChatConversation) => void;
}) {
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<ChatPerson[]>([]);
  const [group, setGroup] = useState(false);
  const [title, setTitle] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      getChatPeople(query)
        .then((rows) => {
          if (!cancelled) setPeople(rows);
        })
        .catch((failure: unknown) => {
          if (!cancelled)
            setError(
              failure instanceof Error
                ? failure.message
                : "Could not search people.",
            );
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);
  const create = async (username?: string) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      onCreated(
        group
          ? await startGroup(chosen, title)
          : await startDirect(username || query.trim()),
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not start this chat.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title={group ? "New group" : "New chat"} onClose={onClose}>
      <div className="space-y-4">
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={group}
            onChange={(event) => setGroup(event.target.checked)}
          />
          Create a group
        </label>
        {group && (
          <label className="grid gap-2 text-sm">
            Group name
            <input
              value={title}
              maxLength={80}
              onChange={(event) => setTitle(event.target.value)}
              className="field"
            />
          </label>
        )}
        <input
          aria-label="Search people"
          placeholder="Search a username or name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="field"
        />
        <p className="text-xs text-muted">
          Groups need at least two people you follow or who follow you.
        </p>
        {chosen.length > 0 && (
          <p className="text-xs text-accent">
            Selected: {chosen.map((name) => `@${name}`).join(", ")}
          </p>
        )}
        <div className="max-h-64 overflow-y-auto">
          {people.map((person) => (
            <button
              key={person.id}
              disabled={busy}
              onClick={() =>
                group
                  ? setChosen((rows) =>
                      rows.includes(person.username)
                        ? rows.filter((name) => name !== person.username)
                        : [...rows, person.username].slice(0, 31),
                    )
                  : void create(person.username)
              }
              className="flex w-full items-center justify-between rounded-xl p-3 text-left hover:bg-surface"
            >
              <span>
                <strong className="text-sm">
                  {person.displayName || person.username}
                </strong>
                <span className="block text-xs text-muted">
                  @{person.username}
                  {person.relation ? ` · ${person.relation}` : ""}
                </span>
              </span>
              {group && (
                <input
                  type="checkbox"
                  checked={chosen.includes(person.username)}
                  readOnly
                  tabIndex={-1}
                  className="pointer-events-none"
                />
              )}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
        {group ? (
          <button
            disabled={busy || chosen.length < 2}
            onClick={() => create()}
            className="primary-button w-full"
          >
            {busy && <Loader2 size={18} className="animate-spin" />}Create group
          </button>
        ) : (
          query.trim() && (
            <button
              disabled={busy}
              onClick={() => create()}
              className="secondary-button w-full"
            >
              Message @{query.trim()}
            </button>
          )
        )}
      </div>
    </Modal>
  );
}

function ChatWindow({
  chat,
  inbox,
  onBack,
  onChanged,
  onLeft,
}: {
  chat: ChatConversation;
  inbox: ChatConversation[];
  onBack: () => void;
  onChanged: (chat: ChatConversation) => void;
  onLeft: () => void;
}) {
  const { user } = useAuth();
  const { refreshUnreadMessages } = useActivity();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [clock, setClock] = useState(() => Date.now());
  const [typing, setTyping] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [older, setOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [action, setAction] = useState<ChatMessage | null>(null);
  const [forward, setForward] = useState(false);
  const [targets, setTargets] = useState<string[]>([]);
  const [details, setDetails] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    "clear" | "leave" | "delete" | null
  >(null);
  const [media, setMedia] = useState<ChatMessage[] | null>(null);
  const [locationDialog, setLocationDialog] = useState(false);
  const [live, setLive] = useState<string | null>(null);
  const cursor = useRef<string | null>(null);
  const initialized = useRef(false);
  const pollBusy = useRef(false);
  const revision = useRef(0);
  const mounted = useRef(true);
  const readId = useRef("");
  const hiddenIds = useRef(new Set<string>());
  const scroll = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const typingAt = useRef(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const upload = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const locationWatch = useRef<{
    watch: number;
    messageId: string;
    expiresAt: number;
  } | null>(null);
  const locationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshRef = useRef<() => Promise<void>>(async () => {});

  const merge = useCallback((rows: ChatMessage[]) => {
    setMessages((current) => {
      const map = new Map(current.map((message) => [message.id, message]));
      rows.forEach((message) => map.set(message.id, message));
      return [...map.values()]
        .filter((message) => !hiddenIds.current.has(message.id))
        .sort(
          (a, b) =>
            a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
        );
    });
  }, []);
  useEffect(() => {
    mounted.current = true;
    const abort = new AbortController();
    const poll = async () => {
      if (document.hidden || pollBusy.current) return;
      pollBusy.current = true;
      const generation = revision.current;
      try {
        const result = await getChatMessages(chat.id, undefined, abort.signal);
        if (!mounted.current || generation !== revision.current) return;
        setClock(Date.now());
        merge(result.messages);
        setTyping(result.typing);
        setError("");
        if (!initialized.current) {
          initialized.current = true;
          cursor.current = result.nextCursor;
          setHasMore(result.hasMore);
        }
        const latest = result.messages[0]?.id;
        if (latest && latest !== readId.current) {
          readId.current = latest;
          await readChat(chat.id);
          await refreshUnreadMessages();
        }
      } catch (failure) {
        if (!abort.signal.aborted && mounted.current)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load this chat.",
          );
      } finally {
        pollBusy.current = false;
        if (mounted.current) setLoading(false);
      }
    };
    refreshRef.current = poll;
    void poll();
    const timer = setInterval(() => {
      void poll();
    }, 3000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      mounted.current = false;
      abort.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
      if (typingTimer.current) clearTimeout(typingTimer.current);
      void setChatTyping(chat.id, false).catch(() => {});
      upload.current?.abort();
      if (locationTimer.current) clearTimeout(locationTimer.current);
      const active = locationWatch.current;
      if (active) {
        navigator.geolocation.clearWatch(active.watch);
        void stopLiveLocation(active.messageId).catch(() => {});
      }
    };
  }, [chat.id, merge, refreshUnreadMessages]);
  useEffect(() => {
    if (nearBottom.current)
      scroll.current?.scrollTo({
        top: scroll.current.scrollHeight,
        behavior: "instant",
      });
  }, [messages]);
  const loadOlder = async () => {
    if (older || !cursor.current) return;
    setOlder(true);
    const height = scroll.current?.scrollHeight || 0;
    const generation = revision.current;
    try {
      const result = await getChatMessages(chat.id, cursor.current);
      if (!mounted.current || generation !== revision.current) return;
      nearBottom.current = false;
      merge(result.messages);
      cursor.current = result.nextCursor;
      setHasMore(result.hasMore);
      requestAnimationFrame(() => {
        if (scroll.current)
          scroll.current.scrollTop += scroll.current.scrollHeight - height;
      });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not load older messages.",
      );
    } finally {
      if (mounted.current) setOlder(false);
    }
  };
  const changedText = (value: string) => {
    setText(value);
    if (editing) return;
    if (Date.now() - typingAt.current > 2500) {
      typingAt.current = Date.now();
      void setChatTyping(chat.id, !!value.trim()).catch(() => {});
    }
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      void setChatTyping(chat.id, false).catch(() => {});
    }, 2500);
  };
  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      if (editing) await editChatMessage(editing.id, text.trim());
      else {
        const message = await sendChatText(chat.id, text.trim(), reply?.id);
        nearBottom.current = true;
        merge([message]);
      }
      setText("");
      setReply(null);
      setEditing(null);
      await setChatTyping(chat.id, false).catch(() => {});
      await refreshRef.current();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not send this message.",
      );
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  const attach = async (file?: File) => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    const abort = new AbortController();
    upload.current = abort;
    try {
      const message = await sendChatAttachment(chat.id, file, abort.signal);
      if (mounted.current) {
        nearBottom.current = true;
        merge([message]);
      }
    } catch (failure) {
      if (mounted.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not send this attachment.",
        );
    } finally {
      upload.current = null;
      if (mounted.current) setBusy(false);
    }
  };
  const mutate = async (operation: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await operation();
      setAction(null);
      setForward(false);
      setConfirmAction(null);
      await refreshRef.current();
      await refreshUnreadMessages();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not complete that action.",
      );
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  const stopLocation = async () => {
    const active = locationWatch.current;
    if (!active) return;
    navigator.geolocation.clearWatch(active.watch);
    locationWatch.current = null;
    if (locationTimer.current) clearTimeout(locationTimer.current);
    setLive(null);
    await stopLiveLocation(active.messageId);
    await refreshRef.current();
  };
  const shareLocation = (minutes?: number) => {
    if (busy) return;
    if (!navigator.geolocation) {
      setError("Location sharing is unavailable in this browser.");
      return;
    }
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (!mounted.current) return;
        try {
          if (locationWatch.current) await stopLocation();
          const message = await shareChatLocation(
            chat.id,
            position.coords.latitude,
            position.coords.longitude,
            minutes,
          );
          nearBottom.current = true;
          merge([message]);
          setLocationDialog(false);
          if (minutes) {
            let lastUpdate = 0;
            const watch = navigator.geolocation.watchPosition(
              (next) => {
                if (Date.now() - lastUpdate < 15000) return;
                lastUpdate = Date.now();
                void updateLiveLocation(
                  message.id,
                  next.coords.latitude,
                  next.coords.longitude,
                ).catch(() => {});
              },
              () =>
                setError(
                  "Location updates stopped. Check your browser location permission.",
                ),
              { enableHighAccuracy: true, maximumAge: 15000 },
            );
            locationWatch.current = {
              watch,
              messageId: message.id,
              expiresAt: Date.now() + minutes * 60000,
            };
            setLive(message.id);
            locationTimer.current = setTimeout(() => {
              void stopLocation().catch(() => {});
            }, minutes * 60000);
          }
        } catch (failure) {
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not share your location.",
          );
        } finally {
          if (mounted.current) setBusy(false);
        }
      },
      () => {
        if (mounted.current) {
          setBusy(false);
          setError(
            "Allow location access in your browser to share a location.",
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-border p-4">
        <button
          onClick={onBack}
          aria-label="Back to inbox"
          className="rounded-full p-1 md:hidden"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold">
            {conversationTitle(chat, user?.id)}
          </h2>
          <p className="truncate text-xs text-muted">
            {typing.length
              ? `${typing.join(", ")} typing…`
              : chat.isGroup
                ? `${chat.members.length} members`
                : chat.members.find((member) => member.id !== user?.id)
                    ?.username}
          </p>
        </div>
        {chat.muted && <BellOff size={16} className="text-muted" />}
        <button
          onClick={() => setDetails(true)}
          aria-label="Chat details"
          className="rounded-full p-2 hover:bg-surface"
        >
          <Info size={20} />
        </button>
      </header>
      <div
        ref={scroll}
        onScroll={() => {
          const element = scroll.current;
          if (element)
            nearBottom.current =
              element.scrollHeight - element.scrollTop - element.clientHeight <
              120;
        }}
        className="flex-1 space-y-3 overflow-y-auto p-4"
        aria-label="Messages"
      >
        {hasMore && (
          <button
            onClick={loadOlder}
            disabled={older}
            className="secondary-button mx-auto flex"
          >
            {older && <Loader2 size={16} className="animate-spin" />}Older
            messages
          </button>
        )}
        {loading && (
          <Loader2 className="mx-auto my-8 animate-spin text-muted" />
        )}
        {!loading && !messages.length && (
          <p className="py-10 text-center text-sm text-muted">
            Say hello to start the conversation.
          </p>
        )}
        {messages.map((message) => {
          const mine = message.sender.id === user?.id;
          return (
            <article
              key={message.id}
              className={`group flex items-start gap-1 ${mine ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`max-w-[85%] space-y-2 rounded-2xl px-4 py-3 text-sm sm:max-w-[75%] ${mine ? "bg-accent/15" : "bg-surface"}`}
              >
                {chat.isGroup && !mine && (
                  <Link
                    href={`/user/${encodeURIComponent(message.sender.username)}`}
                    className="block text-xs font-bold text-accent"
                  >
                    @{message.sender.username}
                  </Link>
                )}
                {message.forwarded && (
                  <p className="flex items-center gap-1 text-xs text-muted">
                    <Forward size={12} />
                    Forwarded
                  </p>
                )}
                {message.replyTo && (
                  <div className="rounded-xl bg-black/5 p-2 text-xs text-muted">
                    <strong>@{message.replyTo.senderUsername}</strong>
                    <p className="line-clamp-2">{message.replyTo.text}</p>
                  </div>
                )}
                {message.isDeleted ? (
                  <p className="italic text-muted">This message was deleted.</p>
                ) : (
                  <>
                    {message.content && (
                      <p className="whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                    )}
                    {message.fileUrl && <ChatAttachment message={message} />}
                    {message.latitude !== null &&
                      message.longitude !== null && (
                        <a
                          href={`https://www.openstreetmap.org/?mlat=${message.latitude}&mlon=${message.longitude}#map=16/${message.latitude}/${message.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-xl bg-black/5 p-3"
                        >
                          <MapPin size={20} />
                          <span>
                            {message.type === "LIVE_LOCATION"
                              ? "Live location"
                              : "Shared location"}
                            <span className="mt-1 block text-xs text-muted">
                              {message.liveUntil
                                ? new Date(message.liveUntil).getTime() > clock
                                  ? `Until ${new Date(message.liveUntil).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                                  : "Sharing ended"
                                : "Open map"}
                            </span>
                          </span>
                        </a>
                      )}
                  </>
                )}
                {message.reactions.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {message.reactions.map((reaction) => (
                      <button
                        key={reaction.emoji}
                        onClick={() =>
                          mutate(() =>
                            reactChatMessage(
                              message.id,
                              reaction.mine ? null : reaction.emoji,
                            ),
                          )
                        }
                        aria-label={`${reaction.emoji}, ${reaction.count} reactions`}
                        className={`rounded-full border px-2 py-0.5 text-xs ${reaction.mine ? "border-accent" : "border-border"}`}
                      >
                        {reaction.emoji} {reaction.count}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-end gap-1 text-[10px] text-muted">
                  {message.editedAt && <span>Edited · </span>}
                  <time dateTime={message.createdAt}>
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                  {mine && (
                    <CheckCheck
                      size={13}
                      className={message.isRead ? "text-accent" : ""}
                    />
                  )}
                </div>
              </div>
              {!message.isDeleted && (
                <button
                  onClick={() => {
                    setAction(message);
                    setForward(false);
                    setTargets([]);
                  }}
                  aria-label="Message actions"
                  className="rounded-full p-2 text-muted hover:bg-surface"
                >
                  <MoreHorizontal size={16} />
                </button>
              )}
            </article>
          );
        })}
      </div>
      {live && (
        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2 text-xs text-accent">
          <span>Sharing your live location while this chat stays open.</span>
          <button
            onClick={() =>
              stopLocation().catch(() =>
                setError(
                  "Could not stop sharing on the server. Updates have stopped on this browser.",
                ),
              )
            }
            className="font-bold"
          >
            Stop sharing
          </button>
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="border-t border-border px-4 py-2 text-xs text-red-500"
        >
          {error}
        </p>
      )}
      {(reply || editing) && (
        <div className="flex items-center gap-2 border-t border-border p-3 text-xs">
          <span className="min-w-0 flex-1 truncate">
            {editing ? "Editing: " : `Replying to @${reply?.sender.username}: `}
            {(editing || reply)?.content ||
              (editing || reply)?.fileName ||
              "Attachment"}
          </span>
          <button
            onClick={() => {
              setReply(null);
              setEditing(null);
              if (editing) setText("");
            }}
            aria-label="Cancel reply or edit"
          >
            <X size={16} />
          </button>
        </div>
      )}
      <form
        onSubmit={send}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <input
          ref={fileInput}
          type="file"
          className="hidden"
          onChange={(event) => {
            void attach(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy || !!editing}
          onClick={() => fileInput.current?.click()}
          aria-label="Attach file"
          className="rounded-full p-2.5 text-accent disabled:opacity-40"
        >
          <FilePlus2 size={20} />
        </button>
        <button
          type="button"
          disabled={busy || !!editing}
          onClick={() => setLocationDialog(true)}
          aria-label="Share location"
          className="rounded-full p-2.5 text-accent disabled:opacity-40"
        >
          <MapPin size={20} />
        </button>
        <textarea
          rows={1}
          maxLength={2000}
          value={text}
          onChange={(event) => changedText(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Write a message…"
          aria-label="Message"
          className="field max-h-36 min-h-11 resize-y text-sm"
        />
        <button
          disabled={busy || !text.trim()}
          aria-label={editing ? "Save edit" : "Send message"}
          className="rounded-full bg-accent p-3 text-white disabled:opacity-40"
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>
      {action && !forward && (
        <Modal title="Message" onClose={() => setAction(null)}>
          <div className="space-y-3">
            <p className="line-clamp-3 rounded-xl bg-surface p-3 text-sm">
              {action.content || action.fileName || "Shared location"}
            </p>
            <div className="flex flex-wrap gap-2" aria-label="React to message">
              {["❤️", "👍", "😂", "😮", "😢", "🙏"].map((emoji) => (
                <button
                  key={emoji}
                  disabled={busy}
                  onClick={() =>
                    mutate(() =>
                      reactChatMessage(
                        action.id,
                        action.reactions.some(
                          (reaction) =>
                            reaction.mine && reaction.emoji === emoji,
                        )
                          ? null
                          : emoji,
                      ),
                    )
                  }
                  className="rounded-full bg-surface p-3 text-xl"
                  aria-label={`React ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setReply(action);
                setEditing(null);
                setAction(null);
              }}
              className="secondary-button w-full"
            >
              <Reply size={16} />
              Reply
            </button>
            {action.sender.id === user?.id && action.type === "TEXT" && (
              <button
                onClick={() => {
                  setEditing(action);
                  setText(action.content);
                  setReply(null);
                  setAction(null);
                }}
                className="secondary-button w-full"
              >
                <Pencil size={16} />
                Edit message
              </button>
            )}
            <button
              onClick={() => setForward(true)}
              className="secondary-button w-full"
            >
              <Forward size={16} />
              Forward
            </button>
            <button
              disabled={busy}
              onClick={() =>
                mutate(async () => {
                  await hideChatMessage(action.id);
                  hiddenIds.current.add(action.id);
                  setMessages((rows) =>
                    rows.filter((row) => row.id !== action.id),
                  );
                })
              }
              className="secondary-button w-full"
            >
              Delete for me
            </button>
            {action.sender.id === user?.id && (
              <button
                onClick={() => {
                  setConfirmAction("delete");
                }}
                className="secondary-button w-full text-red-500"
              >
                <Trash2 size={16} />
                Delete for everyone
              </button>
            )}
          </div>
        </Modal>
      )}
      {action && forward && (
        <Modal
          title="Forward message"
          onClose={() => {
            setForward(false);
            setAction(null);
          }}
        >
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {inbox.map((row) => (
              <label
                key={row.id}
                className="flex items-center gap-3 rounded-xl p-3 hover:bg-surface"
              >
                <input
                  type="checkbox"
                  checked={targets.includes(row.id)}
                  onChange={() =>
                    setTargets((ids) =>
                      ids.includes(row.id)
                        ? ids.filter((id) => id !== row.id)
                        : [...ids, row.id].slice(0, 10),
                    )
                  }
                />
                {conversationTitle(row, user?.id)}
              </label>
            ))}
          </div>
          <button
            disabled={busy || !targets.length}
            onClick={() => mutate(() => forwardChatMessage(action.id, targets))}
            className="primary-button mt-5 w-full"
          >
            Forward to {targets.length} chat(s)
          </button>
        </Modal>
      )}
      {details && (
        <Modal
          title="Chat details"
          onClose={() => {
            setDetails(false);
            setMedia(null);
          }}
        >
          <div className="space-y-4">
            <div>
              {chat.members.map((member) => (
                <Link
                  key={member.id}
                  href={`/user/${encodeURIComponent(member.username)}`}
                  className="block rounded-xl p-3 text-sm hover:bg-surface"
                >
                  {member.displayName || member.username}
                  <span className="block text-xs text-muted">
                    @{member.username}
                  </span>
                </Link>
              ))}
            </div>
            <button
              disabled={busy}
              onClick={() =>
                mutate(async () => {
                  await muteChat(chat.id, !chat.muted);
                  onChanged({ ...chat, muted: !chat.muted });
                })
              }
              className="secondary-button w-full"
            >
              {chat.muted ? "Unmute chat" : "Mute chat"}
            </button>
            <button
              disabled={busy}
              onClick={() =>
                mutate(async () => setMedia(await getChatMedia(chat.id)))
              }
              className="secondary-button w-full"
            >
              Shared media and files
            </button>
            {media && (
              <div className="max-h-80 space-y-4 overflow-y-auto">
                {media.length ? (
                  media.map((message) => (
                    <ChatAttachment key={message.id} message={message} />
                  ))
                ) : (
                  <p className="text-sm text-muted">No shared files yet.</p>
                )}
              </div>
            )}
            <button
              onClick={() => {
                setDetails(false);
                setConfirmAction("clear");
              }}
              className="secondary-button w-full"
            >
              Clear history for me
            </button>
            {chat.isGroup && (
              <button
                onClick={() => {
                  setDetails(false);
                  setConfirmAction("leave");
                }}
                className="secondary-button w-full text-red-500"
              >
                Leave group
              </button>
            )}
          </div>
        </Modal>
      )}
      {confirmAction && (
        <Modal
          title={
            confirmAction === "clear"
              ? "Clear chat history?"
              : confirmAction === "leave"
                ? "Leave this group?"
                : "Delete for everyone?"
          }
          onClose={() => setConfirmAction(null)}
        >
          <p className="mb-5 text-sm text-muted">
            {confirmAction === "clear"
              ? "This removes the history from your view. Other members keep their messages."
              : confirmAction === "leave"
                ? "You will no longer receive new messages in this group."
                : "This message will be removed for all members."}
          </p>
          <button
            disabled={busy}
            onClick={() =>
              mutate(async () => {
                if (confirmAction === "clear") {
                  await clearChat(chat.id);
                  revision.current += 1;
                  initialized.current = false;
                  cursor.current = null;
                  setMessages([]);
                  setHasMore(false);
                } else if (confirmAction === "leave") {
                  await leaveGroup(chat.id);
                  onLeft();
                } else if (action) await deleteChatMessage(action.id);
              })
            }
            className="primary-button w-full"
          >
            Confirm
          </button>
        </Modal>
      )}
      {locationDialog && (
        <Modal
          title="Share your location"
          onClose={() => setLocationDialog(false)}
        >
          <p className="mb-5 text-sm text-muted">
            Your location is shared with the members of this chat. Live updates
            stop when you leave this chat or close the page.
          </p>
          <div className="grid gap-3">
            <button
              disabled={busy}
              onClick={() => shareLocation()}
              className="primary-button"
            >
              Send current location
            </button>
            {[
              { minutes: 15, label: "15 minutes" },
              { minutes: 60, label: "1 hour" },
              { minutes: 480, label: "8 hours" },
            ].map((option) => (
              <button
                key={option.minutes}
                disabled={busy}
                onClick={() => shareLocation(option.minutes)}
                className="secondary-button"
              >
                Share live for {option.label}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </section>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
      <MessagesScreen />
    </Suspense>
  );
}
