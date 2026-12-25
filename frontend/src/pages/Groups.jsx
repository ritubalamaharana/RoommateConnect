import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Users, MessageSquare, UserPlus } from "lucide-react";
import { api } from "../api/client";
import { money, useLoad } from "../api/useLoad";
import EditGroup from "../components/EditGroup";
import "./GroupsExtra.css";

const budget = (g) =>
  g.budgetMin == null ? "Budget not set" : `${money(g.budgetMin)} - ${money(g.budgetMax)}`;
const place = (g) => (g.locality ? `${g.locality}, ${g.city}` : g.city);

export default function Groups() {
  const me = useLoad("/auth/me");
  const mine = useLoad("/groups/mine");
  const open = useLoad("/groups?size=30");
  const invitations = useLoad("/invitations/received?status=PENDING");
  const connections = useLoad("/connections");
  const [creating, setCreating] = useState(false);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const people = (connections.data ?? []).map((c) =>
    c.sender.id === me.data?.id ? c.receiver : c.sender
  );
  const myIds = new Set((mine.data ?? []).map((g) => g.id));
  const others = (open.data?.items ?? []).filter((g) => !myIds.has(g.id));

  const run = async (action, success) => {
    setBusy(true);
    setNote(null);
    let ok = false;
    try {
      await action();
      ok = true;
      if (success) setNote({ ok: true, text: success });
    } catch (e) {
      setNote({ ok: false, text: e.message });
    }
    await Promise.all([mine.reload(), open.reload(), invitations.reload()]);
    setBusy(false);
    return ok;
  };

  const create = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const body = {
      groupName: f.groupName.trim(),
      city: f.city.trim(),
      locality: f.locality.trim() || null,
      budgetMin: f.budgetMin || null,
      budgetMax: f.budgetMax || null,
      requiredMembers: Number(f.requiredMembers),
    };
    if (await run(() => api("/groups", { method: "POST", body }), "Group created.")) setCreating(false);
  };

  const invite = (e, groupId) => {
    e.preventDefault();
    const form = e.target;
    const receiverId = Number(form.receiverId.value);
    run(async () => {
      await api(`/groups/${groupId}/invitations`, { method: "POST", body: { receiverId } });
      form.reset();
    }, "Invitation sent.");
  };

  const openChat = (groupId) =>
    run(async () => {
      const chat = await api("/conversations", { method: "POST", body: { groupId } });
      navigate(`/dashboard/messages?c=${chat.id}`);
    });

  return (
    <div className="gx">
      <div className="gx-top">
        <div>
          <h1>Groups</h1>
          <p>Team up with people you’re connected with and search for a home together.</p>
        </div>
        <button type="button" className="gx-btn" onClick={() => setCreating(!creating)}>
          <Plus size={16} /> {creating ? "Cancel" : "Create group"}
        </button>
      </div>

      {note && <div className={"gx-note" + (note.ok ? " ok" : "")} role="status">{note.text}</div>}
      {mine.error && <div className="gx-note">{mine.error}</div>}

      {creating && (
        <form className="gx-card gx-form" onSubmit={create}>
          <label>Group name<input name="groupName" minLength={3} maxLength={120} required /></label>
          <label>City<input name="city" required /></label>
          <label>Area<input name="locality" /></label>
          <label>Members needed<input name="requiredMembers" type="number" min="2" max="10" defaultValue="3" required /></label>
          <label>Minimum budget (₹)<input name="budgetMin" type="number" min="0" /></label>
          <label>Maximum budget (₹)<input name="budgetMax" type="number" min="0" /></label>
          <button type="submit" className="gx-btn" disabled={busy}>Create</button>
        </form>
      )}

      {invitations.data?.length > 0 && (
        <>
          <h2>Invitations</h2>
          {invitations.data.map((i) => (
            <div className="gx-card gx-line" key={i.id}>
              <span><strong>{i.sender.fullName}</strong> invited you to <strong>{i.groupName}</strong></span>
              <div className="gx-actions">
                <button type="button" className="gx-btn" disabled={busy}
                  onClick={() => run(() => api(`/invitations/${i.id}/accept`, { method: "PATCH" }), "You joined the group.")}>
                  Accept
                </button>
                <button type="button" className="gx-btn ghost" disabled={busy}
                  onClick={() => run(() => api(`/invitations/${i.id}/reject`, { method: "PATCH" }))}>
                  Decline
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      <h2>My groups</h2>
      {mine.data?.length === 0 && <p className="gx-empty">You are not in any group yet.</p>}
      <div className="gx-grid">
        {mine.data?.map((g) => {
          const canInvite = people.filter((p) => !g.members.some((m) => m.id === p.id));
          return (
            <article className="gx-card" key={g.id}>
              <h3>{g.groupName}</h3>
              <p className="gx-muted">{place(g)} · {budget(g)}</p>
              <p className="gx-count"><Users size={15} /> {g.memberCount} of {g.requiredMembers} members
                {g.status !== "OPEN" && ` · ${g.status.toLowerCase()}`}</p>
              <div className="gx-chips">
                {g.members.map((m) => <span key={m.id}>{m.fullName}</span>)}
              </div>

              {g.createdByMe && g.status === "OPEN" && <EditGroup group={g} onSaved={mine.reload} />}

              {g.createdByMe && g.status === "OPEN" && g.spotsLeft > 0 && (
                canInvite.length > 0 ? (
                  <form className="gx-invite" onSubmit={(e) => invite(e, g.id)}>
                    <select name="receiverId" required defaultValue="">
                      <option value="" disabled>Invite a connection</option>
                      {canInvite.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                    </select>
                    <button type="submit" className="gx-btn" disabled={busy}>Invite</button>
                  </form>
                ) : (
                  <p className="gx-muted">Connect with more people to invite them.</p>
                )
              )}

              <div className="gx-actions">
                <button type="button" className="gx-btn ghost" disabled={busy} onClick={() => openChat(g.id)}>
                  <MessageSquare size={15} /> Group chat
                </button>
                {g.createdByMe ? (
                  g.status === "OPEN" && (
                    <button type="button" className="gx-btn danger" disabled={busy}
                      onClick={() => window.confirm("Close this group?") &&
                        run(() => api(`/groups/${g.id}/close`, { method: "PATCH" }), "Group closed.")}>
                      Close
                    </button>
                  )
                ) : (
                  <button type="button" className="gx-btn danger" disabled={busy}
                    onClick={() => window.confirm("Leave this group?") &&
                      run(() => api(`/groups/${g.id}/members/me`, { method: "DELETE" }), "You left the group.")}>
                    Leave
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <h2>Open groups</h2>
      {open.data && others.length === 0 && <p className="gx-empty">No other open groups right now.</p>}
      <div className="gx-grid">
        {others.map((g) => {
          const connected = people.some((p) => p.id === g.creator.id);
          return (
            <article className="gx-card" key={g.id}>
              <h3>{g.groupName}</h3>
              <p className="gx-muted">{place(g)} · {budget(g)}</p>
              <p className="gx-count"><Users size={15} /> {g.spotsLeft} of {g.requiredMembers} spots left</p>
              <p className="gx-muted">Created by {g.creator.fullName}</p>
              {connected ? (
                <p className="gx-muted">You are connected. Ask them for an invitation.</p>
              ) : (
                <button type="button" className="gx-btn ghost" disabled={busy}
                  onClick={() => run(() => api("/connections", { method: "POST", body: { receiverId: g.creator.id } }), "Request sent.")}>
                  <UserPlus size={15} /> Connect to join
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
