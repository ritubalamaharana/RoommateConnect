import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Send, ArrowLeft, ImagePlus, Pin, PinOff, Reply, Trash2, X, Check, CheckCheck } from "lucide-react";
import { api } from "../api/client";
import Avatar from "../components/Avatar";
import "./Messages.css";
import "./MessagesExtra.css";
import "./ChatTools.css";

const initial = (name) => name.trim().charAt(0).toUpperCase();

const emoji = { LIKE: "👍", LOVE: "❤️", LAUGH: "😂", WOW: "😮", SAD: "😢", THANKS: "🙏" };

// The server sends UTC times without a zone
const time = (value) =>
  value
    ? new Date(value + "Z").toLocaleString("en-IN", {
        day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
      })
    : "";

// React runs effects twice in development, so the same chat request is shared
const opening = new Map();
const openChatWith = (userId) => {
  if (!opening.has(userId)) {
    opening.set(userId,
      api("/conversations", { method: "POST", body: { userId } })
        .finally(() => opening.delete(userId)));
  }
  return opening.get(userId);
};

export default function Messages() {
  const [params, setParams] = useSearchParams();
  const openId = Number(params.get("c")) || null;
  const userId = Number(params.get("user")) || null;

  const [chats, setChats] = useState(null);
  const [thread, setThread] = useState({ id: null, items: [] });
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [extras, setExtras] = useState({});
  const [pins, setPins] = useState([]);
  const [selected, setSelected] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);
  const bodyRef = useRef(null);

  const messages = thread.id === openId ? thread.items : [];
  const current = chats?.find((c) => c.id === openId);
  // Pinned chats stay on top
  const sorted = [...(chats ?? [])].sort((a, b) => pins.includes(b.id) - pins.includes(a.id));

  const loadPins = useCallback(
    () => api("/chat/pins").then(setPins).catch((e) => setError(e.message)),
    []
  );
  useEffect(() => {
    loadPins();
  }, [loadPins]);

  // "Message" button on a connection: open (or create) that chat
  useEffect(() => {
    if (!userId) return;
    openChatWith(userId)
      .then((c) => setParams({ c: c.id }, { replace: true }))
      .catch((e) => setError(e.message));
  }, [userId, setParams]);

  const loadChats = useCallback(
    () => api("/conversations").then(setChats).catch((e) => setError(e.message)),
    []
  );

  const loadMessages = useCallback(async () => {
    if (!openId) return;
    try {
      const items = await api(`/conversations/${openId}/messages?size=50`);
      setThread({ id: openId, items });
      if (items.length) {
        const ids = items.map((m) => m.id).join(",");
        const list = await api(`/chat/${openId}/extras?ids=${ids}`);
        setExtras(Object.fromEntries(list.map((x) => [x.messageId, x])));
      }
      if (items.some((m) => !m.mine && !m.readAt)) {
        await api(`/conversations/${openId}/read`, { method: "PATCH" });
      }
    } catch (e) {
      setError(e.message);
    }
  }, [openId]);

  // Check for new messages every 4 seconds
  useEffect(() => {
    const refresh = () => loadMessages().then(loadChats);
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => clearInterval(timer);
  }, [loadMessages, loadChats]);

  // Scroll down only when a new message arrives
  const lastId = messages.at(-1)?.id;
  useEffect(() => {
    const box = bodyRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lastId]);

  const open = (id) => {
    setError("");
    setText("");
    setReplyTo(null);
    setFile(null);
    setSelected(null);
    setParams({ c: id });
  };

  const send = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if ((!content && !file) || busy) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("text", content);
    if (replyTo) body.append("replyTo", replyTo.id);
    if (file) body.append("file", file);
    try {
      await api(`/chat/${openId}/send`, { method: "POST", body });
      setText("");
      setReplyTo(null);
      setFile(null);
      await loadMessages();
      await loadChats();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const act = async (url, method) => {
    setSelected(null);
    setError("");
    try {
      await api(url, { method });
      await loadMessages();
      await loadChats();
    } catch (e) {
      setError(e.message);
    }
  };

  const togglePin = async () => {
    try {
      await api(`/chat/pins/${openId}`, { method: pins.includes(openId) ? "DELETE" : "PUT" });
      await loadPins();
    } catch (e) {
      setError(e.message);
    }
  };

  const pickFile = (e) => {
    const picked = e.target.files[0];
    e.target.value = "";
    if (!picked) return;
    if (picked.size > 5 * 1024 * 1024) return setError("Maximum photo size is 5 MB.");
    setError("");
    setFile(picked);
  };

  const bubble = (m) => {
    const x = extras[m.id] ?? {};
    const counts = (x.reactions ?? []).reduce((all, r) => ({ ...all, [r]: (all[r] ?? 0) + 1 }), {});

    return (
      <div key={m.id} className={"ct-row " + (m.mine ? "me" : "them")}>
        <div className={"ms-bubble " + (m.mine ? "me" : "them") + (x.deleted ? " ct-deleted" : "")}
          onClick={() => !x.deleted && setSelected(selected === m.id ? null : m.id)}>
          {x.replyText && (
            <span className="ct-quote"><b>{x.replyName}</b>{x.replyText}</span>
          )}
          {x.imageUrl && (
            <a href={x.imageUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              <img className="ct-photo" src={x.imageUrl} alt="Shared" />
            </a>
          )}
          {!(x.imageUrl && m.content === "Photo") && m.content}
          <small>
            {time(m.sentAt)}
            {m.mine && !x.deleted && (m.readAt
              ? <CheckCheck size={14} className="ct-seen" aria-label="Seen" />
              : <Check size={14} aria-label="Sent" />)}
          </small>
        </div>

        {Object.keys(counts).length > 0 && (
          <div className="ct-reactions">
            {Object.entries(counts).map(([r, n]) => <span key={r}>{emoji[r]}{n > 1 ? n : ""}</span>)}
          </div>
        )}

        {selected === m.id && (
          <div className="ct-menu">
            {Object.entries(emoji).map(([type, icon]) => (
              <button key={type} type="button" className={x.myReaction === type ? "on" : ""}
                onClick={() => act(`/chat/messages/${m.id}/reaction?type=${type}`, "PUT")}>
                {icon}
              </button>
            ))}
            <button type="button" aria-label="Reply" onClick={() => { setReplyTo(m); setSelected(null); }}>
              <Reply size={16} />
            </button>
            {m.mine && (
              <button type="button" className="ct-delete" aria-label="Delete"
                onClick={() => window.confirm("Delete this message for everyone?") &&
                  act(`/chat/messages/${m.id}`, "DELETE")}>
                <Trash2 size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={"ms msx" + (openId ? " msx--open" : "")}>
      <aside className="ms-list">
        <div className="ms-list__head"><h2>Messages</h2></div>
        {chats?.length === 0 && (
          <p className="msx-hint">
            No chats yet. Go to <Link to="/dashboard/find-roommates">My connections</Link> and press Message.
          </p>
        )}
        {sorted.map((c) => (
          <button key={c.id} type="button" className={"ms-item" + (c.id === openId ? " active" : "")}
            onClick={() => open(c.id)}>
            {c.otherUserId
              ? <Avatar userId={c.otherUserId} name={c.title} size={52} />
              : <span className="ms-initials">{initial(c.title)}</span>}
            <span className="ms-item__text">
              <strong>{c.title}</strong>
              <small>{c.lastMessage?.content ?? "Say hello"}</small>
            </span>
            <span className="ms-item__meta">
              {pins.includes(c.id) && <Pin size={14} />}
              {c.unreadCount > 0 && c.id !== openId && <b>{c.unreadCount}</b>}
            </span>
          </button>
        ))}
      </aside>

      <section className="ms-chat">
        {error && <div className="msx-error" role="alert">{error}</div>}
        {!openId ? (
          <div className="msx-empty">Select a chat to start messaging.</div>
        ) : (
          <>
            <div className="ms-chat__head">
              <button type="button" className="msx-back" onClick={() => setParams({})} aria-label="Back">
                <ArrowLeft size={20} />
              </button>
              {current?.otherUserId
                ? <Avatar userId={current.otherUserId} name={current.title} size={52} />
                : <span className="ms-initials">{initial(current?.title ?? "?")}</span>}
              <strong>{current?.title}</strong>
              <button type="button" className="ct-pin" onClick={togglePin}>
                {pins.includes(openId) ? <><PinOff size={16} /> Unpin</> : <><Pin size={16} /> Pin</>}
              </button>
            </div>
            <div className="ms-body" ref={bodyRef}>
              {messages.length === 0 && <span className="ms-day">No messages yet</span>}
              {messages.map(bubble)}
            </div>
            {(replyTo || file) && (
              <div className="ct-bar">
                <span>{file ? `Photo: ${file.name}` : `Replying to: ${replyTo.content.slice(0, 60)}`}</span>
                <button type="button" aria-label="Cancel" onClick={() => { setFile(null); setReplyTo(null); }}>
                  <X size={16} />
                </button>
              </div>
            )}
            <form className="ms-input" onSubmit={send}>
              <button type="button" className="ct-attach" aria-label="Send a photo"
                onClick={() => fileRef.current.click()}>
                <ImagePlus size={20} />
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pickFile} />
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000}
                placeholder="Type a message" aria-label="Message" />
              <button type="submit" className="ms-send" disabled={busy || (!text.trim() && !file)} aria-label="Send">
                <Send size={18} />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
