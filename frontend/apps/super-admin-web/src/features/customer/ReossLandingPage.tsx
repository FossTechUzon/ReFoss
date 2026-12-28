import { useState } from "react";

interface ReossLandingPageProps {
  onBookNow: (presetRoom?: string) => void;
}

const ROOMS = [
  {
    id: "poolside-deluxe",
    name: "Poolside Deluxe Room",
    capacity: "2 – 4 Guests",
    size: "420 sq. ft.",
    view: "Direct Poolside & Garden View",
    price: 5500,
    features: ["Air Conditioning", "Complimentary Water Park & Pool Access", "All-Inclusive Buffet Meals", "Private Balcony"],
  },
  {
    id: "lagoon-suite",
    name: "Lagoon Family Suite",
    capacity: "4 – 6 Guests",
    size: "680 sq. ft.",
    view: "Lagoon & Wave Pool View",
    price: 8500,
    features: ["2 King Beds + Living Area", "Priority Water Slides & Pool Access", "All-Inclusive Dining & Snacks", "Private Plunge Deck"],
  },
];

const INCLUDED_AMENITIES = [
  "Wave Pool & Infinity Swimming Pool",
  "Lazy River & Kids Splash Zone",
  "All-Inclusive Breakfast, Lunch, High Tea & Dinner",
  "Rain Dance Arena & Poolside Cabanas",
];

const ADVENTURE_ACTIVITIES = [
  "Multi-Lane Aqua Slides",
  "Poolside Volley & Water Polo",
  "Evening Live Music & Bonfire",
  "Indoor Games & Kids Play Zone",
];

export function ReossLandingPage({ onBookNow }: ReossLandingPageProps) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Hero + Quick Booking Bar */}
      <section
        className="card"
        style={{
          background: "linear-gradient(135deg, #0c4a6e 0%, #0369a1 55%, #0f766e 100%)",
          color: "#ffffff",
          padding: "32px",
        }}
      >
        <div style={{ maxWidth: "760px" }}>
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.16)",
              fontSize: "0.78rem",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              marginBottom: "12px",
            }}
          >
            Reoss • Premier Water Resort &amp; Dining
          </span>
          <h2 style={{ fontSize: "2rem", margin: "0 0 10px", lineHeight: 1.2 }}>
            Welcome to Reoss Water Resort
          </h2>
          <p style={{ margin: "0 0 22px", color: "#e0f2fe", lineHeight: 1.6 }}>
            Dive into refreshing swimming pools, thrilling water slides, curated multi-cuisine dining,
            and spacious poolside rooms designed for families and weekend getaways.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "12px",
            background: "rgba(255,255,255,0.96)",
            color: "#0f172a",
            padding: "16px",
            borderRadius: "12px",
            alignItems: "end",
          }}
        >
          <div className="form-field">
            <label htmlFor="reoss-checkin">Check-in</label>
            <input
              id="reoss-checkin"
              type="date"
              className="input"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="reoss-checkout">Check-out</label>
            <input
              id="reoss-checkout"
              type="date"
              className="input"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="reoss-adults">Adults</label>
            <input
              id="reoss-adults"
              type="number"
              min={1}
              max={12}
              className="input"
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="reoss-children">Children</label>
            <input
              id="reoss-children"
              type="number"
              min={0}
              max={10}
              className="input"
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
            />
          </div>
          <button
            type="button"
            className="btn btn-create"
            style={{ height: "38px" }}
            onClick={() => onBookNow()}
          >
            Book Now
          </button>
        </div>
      </section>

      {/* Seasonal Offer Banner */}
      <section
        className="card"
        style={{
          background: "#ecfeff",
          border: "1px solid #a5f3fc",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <strong style={{ color: "#155e75" }}>Splash &amp; Stay All-Inclusive Offer</strong>
          <p style={{ margin: "4px 0 0", color: "#334155", fontSize: "0.92rem" }}>
            Save up to 15% on weekday stays with unlimited swimming pool access, breakfast, lunch, evening snacks, and dinner.
          </p>
        </div>
        <button type="button" className="btn btn-save btn-md" onClick={() => onBookNow()}>
          Claim Offer &amp; Book
        </button>
      </section>

      {/* Accommodation Showcase */}
      <section className="card">
        <h3 style={{ marginTop: 0 }}>Rooms &amp; Suites at Reoss</h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
          }}
        >
          {ROOMS.map((room) => (
            <div
              key={room.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                padding: "18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <h4 style={{ margin: 0 }}>{room.name}</h4>
                  <strong style={{ color: "#0369a1" }}>₹{room.price.toLocaleString("en-IN")} / night</strong>
                </div>
                <p style={{ margin: "6px 0", fontSize: "0.86rem", color: "#64748b" }}>
                  {room.view} • {room.capacity} • {room.size}
                </p>
                <ul style={{ margin: "10px 0 0", paddingLeft: "18px", fontSize: "0.9rem", color: "#334155" }}>
                  {room.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                className="btn btn-create"
                onClick={() => onBookNow(room.id)}
              >
                Book {room.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Water Park, Pool & Dining */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
        }}
      >
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Swimming Pool &amp; Dining Included</h3>
          <ul style={{ margin: 0, paddingLeft: "18px", lineHeight: 1.8, color: "#334155" }}>
            {INCLUDED_AMENITIES.map((act) => (
              <li key={act}>{act}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Water Park &amp; Resort Activities</h3>
          <ul style={{ margin: 0, paddingLeft: "18px", lineHeight: 1.8, color: "#334155" }}>
            {ADVENTURE_ACTIVITIES.map((act) => (
              <li key={act}>{act}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
