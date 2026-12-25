import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MessageSquare, UserPlus, Ban } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import Avatar from "../components/Avatar";
import "./PersonProfile.css";

const habits = [
  ["cleanlinessPreference", "Cleanliness"],
  ["noisePreference", "Noise"],
  ["socialPreference", "Social life"],
  ["smokingPreference", "Smoking"],
  ["foodPreference", "Food"],
  ["sharingPreference", "Sharing"],
];

export default function PersonProfile() {
  const { id } = useParams();
  const personId = Number(id);
  const navigate = useNavigate();

  // Match details include the score; some profiles only allow the basic view
  const details = useLoad(`/matches/${personId}`);
  const basic = useLoad(`/profiles/${personId}`);
  const accepted = useLoad("/connections");
  const sent = useLoad("/connections/sent");
  const received = useLoad("/connections/received?status=PENDING");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const person = details.data?.profile ?? basic.data;
  const match = details.data?.match;

  const connected = (accepted.data ?? []).some(
    (c) => c.sender.id === personId || c.receiver.id === personId
  );
  const mine = (sent.data ?? []).find((c) => c.receiver.id === personId);
  const incoming = (received.data ?? []).find((c) => c.sender.id === personId);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await Promise.all([accepted.reload(), sent.reload(), received.reload()]);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  const block = () => {
    if (!window.confirm(`Block ${person.fullName}? They will not appear in your matches or be able to message you.`))
      return;
    run(async () => {
      await api(`/blocks/${personId}`, { method: "POST" });
      navigate("/dashboard/find-roommates");
    });
  };

  if (!person)
    return <div className="pp"><p>{basic.error || "Loading..."}</p></div>;

  return (
    <div className="pp">
      <button type="button" className="pp-back" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back
      </button>

      <section className="pp-card pp-head">
        <Avatar userId={personId} name={person.fullName} size={64} />
        <div className="pp-name">
          <h1>{person.fullName}</h1>
          <p>{nice(person.occupation)} · {person.preferredLocality || person.preferredCity}</p>
        </div>
        {match && <span className="pp-score">{Math.round(match.totalScore)}% match</span>}

        <div className="pp-actions">
          {connected ? (
            <Link className="pp-btn" to={`/dashboard/messages?user=${personId}`}>
              <MessageSquare size={16} /> Message
            </Link>
          ) : incoming ? (
            <button type="button" className="pp-btn" disabled={busy}
              onClick={() => run(() => api(`/connections/${incoming.id}/accept`, { method: "PATCH" }))}>
              Accept request
            </button>
          ) : mine?.status === "PENDING" ? (
            <button type="button" className="pp-btn" disabled>Request sent</button>
          ) : mine?.status === "REJECTED" ? (
            <button type="button" className="pp-btn" disabled>Request declined</button>
          ) : (
            <button type="button" className="pp-btn" disabled={busy}
              onClick={() => run(() => api("/connections", { method: "POST", body: { receiverId: personId } }))}>
              <UserPlus size={16} /> Connect
            </button>
          )}
          <button type="button" className="pp-btn pp-btn--danger" disabled={busy} onClick={block}>
            <Ban size={16} /> Block
          </button>
        </div>
      </section>

      {error && <div className="pp-error" role="alert">{error}</div>}

      {person.bio && (
        <section className="pp-card">
          <h2>About</h2>
          <p>{person.bio}</p>
        </section>
      )}

      <section className="pp-card">
        <h2>Looking for</h2>
        <dl>
          <div><dt>Area</dt><dd>{person.preferredLocality || "-"}, {person.preferredCity}</dd></div>
          <div><dt>Budget</dt><dd>{money(person.monthlyBudgetMin)} - {money(person.monthlyBudgetMax)}</dd></div>
          <div><dt>Move-in</dt><dd>{person.moveInDate || "-"}</dd></div>
          <div><dt>Room type</dt><dd>{nice(person.accommodationType)}</dd></div>
        </dl>
      </section>

      <section className="pp-card">
        <h2>Lifestyle</h2>
        <dl>
          {habits.map(([key, label]) => (
            <div key={key}><dt>{label}</dt><dd>{nice(person.preferences?.[key])}</dd></div>
          ))}
        </dl>
      </section>

      {match && (
        <section className="pp-card">
          <h2>Why you match</h2>
          {match.components.map((c) => (
            <div className="pp-reason" key={c.factor}>
              <strong>{c.factor}</strong>
              <span>{c.reason}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
