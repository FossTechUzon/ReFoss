import { useMemo, useState, type FormEvent } from "react";

interface BookingPageProps {
  onBack: () => void;
  initialBranch?: string;
  initialDate?: string;
  initialGuests?: number;
  initialFood?: string;
  initialPackageId?: string;
}

const PACKAGES = [
  { id: "day-out", name: "Day Out Escape", price: 1499, desc: "Wave pool, slides, rain dance & buffet lunch" },
  { id: "premium", name: "Premium Family Package", price: 2499, desc: "Priority entry, cabana, lunch & high-tea" },
  { id: "stay", name: "Weekend Resort Stay", price: 6999, desc: "Garden cottage stay, all meals & park access" },
];

const FOOD_OPTIONS = [
  { label: "Lunch Included", addonPerGuest: 0 },
  { label: "No Food Included", addonPerGuest: -250 },
  { label: "Additional Paid Food", addonPerGuest: 450 },
  { label: "Lunch + Paid Food", addonPerGuest: 650 },
];

export function BookingPage({
  onBack,
  initialBranch = "Main Coastal Resort",
  initialDate = "",
  initialGuests = 2,
  initialFood = "Lunch Included",
  initialPackageId = "day-out",
}: BookingPageProps) {
  const [branch, setBranch] = useState(initialBranch);
  const [visitDate, setVisitDate] = useState(initialDate || new Date().toISOString().slice(0, 10));
  const [packageId, setPackageId] = useState(initialPackageId);
  const [guestCount, setGuestCount] = useState(Math.max(1, Math.min(10, initialGuests)));
  const [foodLabel, setFoodLabel] = useState(initialFood);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [specialNote, setSpecialNote] = useState("");
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const selectedPkg = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];
  const selectedFood = FOOD_OPTIONS.find((f) => f.label === foodLabel) ?? FOOD_OPTIONS[0];

  const pricing = useMemo(() => {
    const base = selectedPkg.price * guestCount;
    const foodAddon = selectedFood.addonPerGuest * guestCount;
    const subtotal = Math.max(0, base + foodAddon);
    const gst = Number((subtotal * 0.18).toFixed(2));
    const total = Number((subtotal + gst).toFixed(2));
    return { base, foodAddon, subtotal, gst, total };
  }, [selectedPkg, selectedFood, guestCount]);

  function handleConfirm(e: FormEvent) {
    e.preventDefault();
    const randomNum = Math.floor(10000 + Math.random() * 89999);
    setConfirmedId(`RST-2026-${randomNum}`);
  }

  if (confirmedId) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: "680px" }}>
          <div className="card" style={{ padding: "32px", textAlign: "center" }}>
            <span className="section-eyebrow">Booking Confirmed</span>
            <h2 style={{ margin: "6px 0 8px", color: "#0f4c5c" }}>Your Digital QR Ticket</h2>
            <p style={{ margin: "0 0 22px", color: "#526365" }}>
              One booking = one unique QR ticket. Show this at reception to receive individual RFID wristbands for all {guestCount} guest(s).
            </p>

            {/* Simple visual QR block (placeholder for server-generated token) */}
            <div
              style={{
                width: "160px",
                height: "160px",
                margin: "0 auto 18px",
                padding: "14px",
                borderRadius: "12px",
                background: "#fcfaf6",
                border: "2px solid #0f4c5c",
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: "5px",
              }}
              aria-label={`QR Ticket for ${confirmedId}`}
            >
              {[1,1,1,0,1, 1,0,1,1,0, 1,1,0,1,1, 0,1,1,0,1, 1,0,1,1,1].map((bit, i) => (
                <div
                  key={i}
                  style={{
                    borderRadius: "2px",
                    background: bit ? "#0f4c5c" : "transparent",
                  }}
                />
              ))}
            </div>

            <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "#0f4c5c", marginBottom: "18px" }}>
              {confirmedId}
            </div>

            <div
              style={{
                textAlign: "left",
                background: "#fcfaf6",
                border: "1px solid #e6e0d4",
                borderRadius: "10px",
                padding: "16px 18px",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px 16px",
                fontSize: "0.9rem",
                marginBottom: "22px",
              }}
            >
              <div><strong style={{ color: "#526365" }}>Resort:</strong><div>{branch}</div></div>
              <div><strong style={{ color: "#526365" }}>Visit Date:</strong><div>{visitDate}</div></div>
              <div><strong style={{ color: "#526365" }}>Package:</strong><div>{selectedPkg.name}</div></div>
              <div><strong style={{ color: "#526365" }}>Guests:</strong><div>{guestCount} Guest(s)</div></div>
              <div><strong style={{ color: "#526365" }}>Food:</strong><div>{foodLabel}</div></div>
              <div><strong style={{ color: "#526365" }}>Total Paid:</strong><div style={{ color: "#15803d", fontWeight: 700 }}>₹{pricing.total.toLocaleString("en-IN")}</div></div>
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-print btn-md" onClick={() => window.print()}>
                Print Ticket
              </button>
              <button type="button" className="btn btn-create btn-md" onClick={onBack}>
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "24px" }}>
          <div>
            <span className="section-eyebrow">Online Reservation</span>
            <h1 style={{ margin: "4px 0 0", color: "#0f4c5c", fontSize: "1.9rem" }}>Complete Your Booking</h1>
          </div>
          <button type="button" className="btn btn-cancel btn-md" onClick={onBack}>
            ← Back to Home
          </button>
        </div>

        <form
          onSubmit={handleConfirm}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* Left Form */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px", gridColumn: "span 1" }}>
            <div className="card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", color: "#0f4c5c" }}>1. Choose Resort &amp; Date</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div className="field">
                  <label htmlFor="bp-branch">Resort / Branch</label>
                  <select id="bp-branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
                    <option value="Main Coastal Resort">Main Coastal Resort</option>
                    <option value="Lagoon Water Park">Lagoon Water Park</option>
                    <option value="Palm Garden Retreat">Palm Garden Retreat</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="bp-date">Visit Date</label>
                  <input id="bp-date" type="date" required value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="bp-guests">Guest Count</label>
                  <input
                    id="bp-guests"
                    type="number"
                    min={1}
                    max={25}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="bp-food">Food Preference</label>
                  <select id="bp-food" value={foodLabel} onChange={(e) => setFoodLabel(e.target.value)}>
                    {FOOD_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.label}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", color: "#0f4c5c" }}>2. Select Package</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {PACKAGES.map((pkg) => {
                  const active = pkg.id === packageId;
                  return (
                    <label
                      key={pkg.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        padding: "12px 14px",
                        borderRadius: "10px",
                        border: active ? "2px solid #0f4c5c" : "1px solid #e6e0d4",
                        background: active ? "#e6f2f4" : "#fcfaf6",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <input
                          type="radio"
                          name="package"
                          checked={active}
                          onChange={() => setPackageId(pkg.id)}
                          style={{ accentColor: "#0f4c5c" }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: "#162a2c" }}>{pkg.name}</div>
                          <div style={{ fontSize: "0.82rem", color: "#526365" }}>{pkg.desc}</div>
                        </div>
                      </div>
                      <strong style={{ color: "#0f4c5c", whiteSpace: "nowrap" }}>
                        ₹{pkg.price.toLocaleString("en-IN")}
                      </strong>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", color: "#0f4c5c" }}>3. Primary Guest Details</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div className="field">
                  <label htmlFor="bp-name">Full Name *</label>
                  <input id="bp-name" type="text" required placeholder="Rahul Sharma" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="bp-email">Email *</label>
                  <input id="bp-email" type="email" required placeholder="rahul@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="bp-mobile">Mobile Number *</label>
                  <input id="bp-mobile" type="tel" required placeholder="+91 98765 43210" value={mobile} onChange={(e) => setMobile(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="bp-note">Special Request</label>
                  <input id="bp-note" type="text" placeholder="Jain food / early check-in..." value={specialNote} onChange={(e) => setSpecialNote(e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary Card */}
          <aside className="card" style={{ padding: "24px", position: "sticky", top: "90px" }}>
            <h3 style={{ margin: "0 0 16px", color: "#0f4c5c" }}>Booking Summary</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.92rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#526365" }}>{selectedPkg.name} × {guestCount}</span>
                <strong>₹{pricing.base.toLocaleString("en-IN")}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#526365" }}>Food ({foodLabel})</span>
                <strong>{pricing.foodAddon >= 0 ? `+₹${pricing.foodAddon}` : `-₹${Math.abs(pricing.foodAddon)}`}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#526365" }}>GST (18%)</span>
                <strong>₹{pricing.gst.toLocaleString("en-IN")}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: "12px",
                  marginTop: "4px",
                  borderTop: "1px solid #e6e0d4",
                  fontSize: "1.12rem",
                  color: "#0f4c5c",
                }}
              >
                <strong>Total Payable</strong>
                <strong>₹{pricing.total.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <button type="submit" className="btn btn-save btn-lg" style={{ width: "100%", marginTop: "20px" }}>
              Confirm &amp; Generate QR Ticket
            </button>

            <p style={{ margin: "12px 0 0", fontSize: "0.78rem", color: "#64748b", textAlign: "center" }}>
              Instant confirmation • 1 booking-level QR ticket • Individual RFID bands issued at reception
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
