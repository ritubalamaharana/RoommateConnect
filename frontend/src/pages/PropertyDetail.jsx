import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, MapPin } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import SaveButton from "../components/SaveButton";
import "./PersonProfile.css";
import "./PropertyDetail.css";

// 9 AM se 8 PM tak, har aadhe ghante par
const times = Array.from({ length: 23 }, (_, i) => {
  const h = 9 + Math.floor(i / 2);
  const m = i % 2 ? "30" : "00";
  return { value: `${String(h).padStart(2, "0")}:${m}`, text: `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}` };
});

const label = (v) => (v === "PG" ? "PG" : nice(v).replace(/^./, (c) => c.toUpperCase()));

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: home, error } = useLoad(`/properties/${id}`);
  const [photo, setPhoto] = useState(0);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");

  if (!home) return <div className="pp"><p>{error || "Loading..."}</p></div>;

  const photos = home.images.length ? home.images.map((i) => i.imageUrl) : [fallback];
  const beds = home.rooms.reduce((total, r) => total + r.availableBeds, 0);

  const today = new Date().toLocaleDateString("en-CA");

  const requestVisit = async (e) => {
    e.preventDefault();
    const when = `${day}T${time}`;
    if (new Date(when) <= new Date()) return setNote("Choose a future time.");
    try {
      await api("/visits", { method: "POST", body: { propertyId: home.id, proposedDateTime: when } });
      setNote("Visit requested. Track it under Property visits.");
      setDay("");
      setTime("");
    } catch (err) {
      setNote(err.message);
    }
  };

  const report = async () => {
    const description = window.prompt("What is wrong with this listing?");
    if (!description) return;
    try {
      await api("/reports", { method: "POST", body: { propertyId: home.id, reason: "FAKE_LISTING", description } });
      setNote("Report sent to admin.");
    } catch (err) {
      setNote(err.message);
    }
  };

  return (
      <div className="pp pd-page">
        <button type="button" className="pp-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="pd-layout">
          <div className="pd-left">
            <div className="sv-wrap">
              <img className="pd-main" src={photos[photo]} alt={home.title} />
              <SaveButton id={home.id} />
            </div>
            {photos.length > 1 && (
                <div className="pd-thumbs">
                  {photos.map((src, i) => (
                      <button type="button" key={src} className={i === photo ? "on" : ""} onClick={() => setPhoto(i)}>
                        <img src={src} alt={`Photo ${i + 1}`} />
                      </button>
                  ))}
                </div>
            )}
          </div>

          <aside className="pd-side">
            <section className="pp-card">
              <h1>{home.title}</h1>
              <p className="pd-muted pd-place">
                <MapPin size={15} />
                {[...new Set([home.approximateAddress, home.locality, home.city].filter(Boolean))].join(", ")}
              </p>
              <p className="pd-price">{money(home.monthlyRent)} <small>/ month</small></p>
              {home.verificationStatus === "VERIFIED" && (
                  <span className="pp-score"><Check size={13} /> Verified</span>
              )}
              <p className="pd-muted">{home.verificationNote}</p>

              {!home.ownedByMe && (
                  <div className="pd-book">
                    <h2>Visit this home</h2>
                    {home.rooms.length > 0 && beds === 0 ? (
                        <p className="pd-muted">No beds available right now.</p>
                    ) : (
                        <form className="pd-visit" onSubmit={requestVisit}>
                          <input type="date" aria-label="Visit date" min={today} value={day}
                                 onChange={(e) => setDay(e.target.value)} required />
                          <select aria-label="Visit time" value={time} onChange={(e) => setTime(e.target.value)} required>
                            <option value="">Select time</option>
                            {times.map((t) => <option key={t.value} value={t.value}>{t.text}</option>)}
                          </select>
                          <button type="submit" className="pp-btn">Request visit</button>
                        </form>
                    )}
                    {note && <p className="pd-muted" role="status">{note}</p>}
                    <button type="button" className="pd-report" onClick={report}>Report this listing</button>
                  </div>
              )}
            </section>
          </aside>
        </div>

        <div className="pd-info">
          <section className="pp-card">
            <h2>Details</h2>
            <dl>
              <div><dt>Type</dt><dd>{label(home.propertyType)}</dd></div>
              <div><dt>Deposit</dt><dd>{home.deposit ? money(home.deposit) : "Not mentioned"}</dd></div>
              <div><dt>Available from</dt><dd>{home.availableFrom
                  ? new Date(`${home.availableFrom}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                  : "Not mentioned"}</dd></div>
              <div><dt>Status</dt><dd>{label(home.availabilityStatus)}</dd></div>
              <div><dt>Owner</dt><dd>{home.owner.fullName}</dd></div>
            </dl>
          </section>

          {home.description && (
              <section className="pp-card">
                <h2>About this home</h2>
                <p>{home.description}</p>
              </section>
          )}

          {home.amenities.length > 0 && (
              <section className="pp-card">
                <h2>Amenities</h2>
                <div className="pd-chips">
                  {home.amenities.map((a) => <span key={a}>{label(a)}</span>)}
                </div>
              </section>
          )}

          {home.rooms.length > 0 && (
              <section className="pp-card">
                <h2>Rooms</h2>
                {home.rooms.map((r) => (
                    <div className="pp-reason" key={r.id}>
                      <strong>{label(r.roomType)}</strong>
                      <span>{r.availableBeds} of {r.totalBeds} beds free · {money(r.monthlyRentPerBed)} per bed</span>
                    </div>
                ))}
              </section>
          )}
        </div>
      </div>
  );
}
