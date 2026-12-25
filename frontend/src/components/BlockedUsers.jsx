import { useLoad } from "../api/useLoad";

export default function BlockedUsers() {
  const { data, error, act } = useLoad("/blocks");

  return (
    <section className="sx-card">
      <header>
        <h2>Blocked users</h2>
        <p>Blocked people cannot message you.</p>
      </header>
      {error && <p className="sx-empty">{error}</p>}
      {data?.length === 0 && <p className="sx-empty">You have not blocked anyone.</p>}
      {data?.map((u) => (
        <div className="sx-row" key={u.id}>
          <strong>{u.fullName}</strong>
          <button type="button" className="sx-btn sx-btn--ghost"
            onClick={() => act(`/blocks/${u.id}`, "DELETE")}>
            Unblock
          </button>
        </div>
      ))}
    </section>
  );
}
