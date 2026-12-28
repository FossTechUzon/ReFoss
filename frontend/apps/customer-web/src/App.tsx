import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createBooking,
  getCustomerBookings,
  openBookingCheckout,
  type BookingRecord,
} from "../../../packages/booking-api/src/index";

type CustomerTab = "home" | "rooms" | "dining-pool" | "book-now" | "my-bookings";

const HERO_SLIDES = [
  {
    title: "Splash, Dine & Unwind at Reoss",
    subtitle: "Infinity swimming pools, wave pools, and cabanas surrounded by lush greenery.",
    badge: "Reoss • Water Resort & Family Getaway",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80",
  },
  {
    title: "Thrilling Water Slides & Wave Pool",
    subtitle: "Multi-lane aqua slides, lazy river, and kids splash zone for unforgettable weekends.",
    badge: "Unlimited Water Park Access",
    image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1400&q=80",
  },
  {
    title: "Poolside Rooms & All-Inclusive Dining",
    subtitle: "Spacious AC suites with breakfast, lunch, evening high tea, and dinner included.",
    badge: "Stay & Dine Packages",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80",
  },
];

const ROOMS = [
  {
    id: "poolside-deluxe",
    name: "Poolside Deluxe Room",
    capacity: "2 – 4 Guests",
    size: "420 sq. ft.",
    view: "Direct Poolside & Garden View",
    price: 5500,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80",
    features: ["Air Conditioning", "Unlimited Swimming Pool & Slides", "All-Inclusive Buffet Meals", "Private Balcony"],
  },
  {
    id: "lagoon-suite",
    name: "Lagoon Family Suite",
    capacity: "4 – 6 Guests",
    size: "680 sq. ft.",
    view: "Lagoon & Wave Pool View",
    price: 8500,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
    features: ["2 King Beds + Living Area", "Priority Water Park Access", "All-Inclusive Dining & High Tea", "Private Plunge Deck"],
  },
];

const PACKAGES = [
  { id: "weekday", label: "Weekday All-Inclusive Stay (Pool + Meals)", multiplier: 1 },
  { id: "weekend", label: "Weekend Splash Getaway", multiplier: 1.15 },
  { id: "offer", label: "Splash & Stay Advance Offer (10% Off)", multiplier: 0.9 },
];

export function App() {
  const [tab, setTab] = useState<CustomerTab>("home");
  const [slideIndex, setSlideIndex] = useState(0);
  const [roomId, setRoomId] = useState("poolside-deluxe");
  const [packageId, setPackageId] = useState("weekday");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkInTime, setCheckInTime] = useState("12:00 PM");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("10:00 AM");
  const [adults, setAdults] = useState(2);
  const [childrenUnder5, setChildrenUnder5] = useState(0);
  const [children5To12, setChildren5To12] = useState(0);
  const [extraGuests13Plus, setExtraGuests13Plus] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState("");
  const [bookingComplete, setBookingComplete] = useState(false);
  const [savingBooking, setSavingBooking] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  const summary = useMemo(() => {
    const room = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];
    const pkg = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];
    let nights = 1;
    if (checkInDate && checkOutDate) {
      const diff = (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24);
      if (diff >= 1) nights = Math.round(diff);
    }
    const roomSubtotal = Math.round(room.price * pkg.multiplier) * nights;
    const extraChildCost = children5To12 * 1000 * nights;
    const extraAdultCost = extraGuests13Plus * 1500 * nights;
    const subtotal = roomSubtotal + extraChildCost + extraAdultCost;
    const cgst = Math.round(subtotal * 0.06);
    const sgst = Math.round(subtotal * 0.06);
    return { room, pkg, nights, roomSubtotal, extraChildCost, extraAdultCost, cgst, sgst, total: subtotal + cgst + sgst };
  }, [roomId, packageId, checkInDate, checkOutDate, children5To12, extraGuests13Plus]);

  function openBooking(selectedRoom?: string) {
    if (selectedRoom) setRoomId(selectedRoom);
    setConfirmedRef(null);
    setTab("book-now");
  }

  async function handleBookingSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingBooking(true);
    setBookingError("");
    setBookingComplete(false);
    try {
      const booking = await createBooking({
        sourceDashboard: "customer-web",
        submittedByName: guestName,
        submittedByEmail: guestEmail,
        resortName: "Reoss Water Resort",
        roomId: summary.room.id,
        roomName: summary.room.name,
        packageId: summary.pkg.id,
        packageName: summary.pkg.label,
        checkInDate,
        checkInTime,
        checkOutDate,
        checkOutTime,
        adults,
        children: childrenUnder5 + children5To12,
        childrenUnder5,
        children5To12,
        extraGuests13Plus,
        guestName,
        email: guestEmail,
        phone: guestPhone,
        whatsappNumber: "",
        pincode: "",
        city: "",
        state: "",
        country: "",
        address: "",
        specialRequests: "",
        paymentMode: "Online",
        paymentMethod: "Razorpay",
        status: "Pending",
      });
      setConfirmedRef(booking.bookingCode);
      setLookupEmail(guestEmail);
      setLookupPhone(guestPhone);
      setMyBookings((previous) => [booking, ...previous.filter((item) => item.id !== booking.id)]);
      const paidBooking = await openBookingCheckout(booking, {
        name: guestName,
        email: guestEmail,
        phone: guestPhone,
      });
      setMyBookings((previous) => previous.map((item) => item.id === paidBooking.id ? paidBooking : item));
      setBookingComplete(true);
    } catch (submitError) {
      setBookingError(submitError instanceof Error ? submitError.message : "Could not save the booking.");
    } finally {
      setSavingBooking(false);
    }
  }

  async function loadCustomerBookings(email: string, phone: string) {
    setLoadingBookings(true);
    setLookupError("");
    try {
      setMyBookings(await getCustomerBookings(email.trim(), phone.trim()));
    } catch (loadError) {
      setLookupError(loadError instanceof Error ? loadError.message : "Could not load your bookings.");
    } finally {
      setLoadingBookings(false);
    }
  }

  async function handleBookingLookup(e: FormEvent) {
    e.preventDefault();
    await loadCustomerBookings(lookupEmail, lookupPhone);
  }

  async function handlePayBooking(booking: BookingRecord) {
    setPayingBookingId(booking.id);
    setLookupError("");
    try {
      const paidBooking = await openBookingCheckout(booking, {
        name: booking.guestName,
        email: booking.email,
        phone: booking.phone,
      });
      setMyBookings((previous) =>
        previous.map((item) => item.id === paidBooking.id ? paidBooking : item),
      );
      setConfirmedRef(paidBooking.bookingCode);
      setBookingComplete(true);
    } catch (paymentError) {
      setLookupError(paymentError instanceof Error ? paymentError.message : "Could not start payment.");
    } finally {
      setPayingBookingId(null);
    }
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: "system-ui, -apple-system, sans-serif", background: "#f8fafc", color: "#0f172a" }}>
      {/* Top Resort Navigation */}
      <header className="resort-header">
        <div>
          <strong style={{ fontSize: "1.3rem", letterSpacing: "0.02em" }}>Reoss Water Resort</strong>
          <span style={{ marginLeft: "10px", fontSize: "0.85rem", color: "#bae6fd" }}>Swimming Pool • Dining • Rooms</span>
        </div>
        <nav className="resort-nav">
          {(
            [
              { id: "home", label: "Home" },
              { id: "rooms", label: "Rooms" },
              { id: "dining-pool", label: "Pool & Dining" },
              { id: "book-now", label: "Book Now" },
              { id: "my-bookings", label: "My Bookings" },
            ] as { id: CustomerTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                if (item.id === "my-bookings" && lookupEmail.trim() && lookupPhone.trim()) {
                  void loadCustomerBookings(lookupEmail, lookupPhone);
                }
              }}
              className={`nav-btn ${tab === item.id ? "active" : ""}`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              window.location.href = "http://localhost:5173/login";
            }}
            className="nav-btn"
            style={{ border: "1px solid rgba(255,255,255,0.3)", color: "#fecaca" }}
          >
            Logout
          </button>
        </nav>
      </header>

      <main style={{ maxWidth: "1120px", margin: "24px auto", padding: "0 20px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {tab === "home" && (
          <div className="animate-fade-up" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <section className="hero-carousel">
              <div
                key={slideIndex}
                className="hero-slide-bg"
                style={{ backgroundImage: `url(${currentSlide.image})` }}
              />
              <div className="hero-overlay" />
              <button
                type="button"
                aria-label="Previous slide"
                className="carousel-arrow"
                style={{ left: "16px" }}
                onClick={() => setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next slide"
                className="carousel-arrow"
                style={{ right: "16px" }}
                onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
              >
                ›
              </button>
              <div className="carousel-dots">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    className={`carousel-dot ${idx === slideIndex ? "active" : ""}`}
                    onClick={() => setSlideIndex(idx)}
                  />
                ))}
              </div>
              <div className="hero-content">
                <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: "999px", background: "rgba(255,255,255,0.2)", fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase", marginBottom: "10px" }}>
                  {currentSlide.badge}
                </span>
                <h1 style={{ margin: "0 0 8px", fontSize: "2.2rem" }}>{currentSlide.title}</h1>
                <p style={{ margin: "0 0 20px", maxWidth: "680px", color: "#e0f2fe", lineHeight: 1.6 }}>
                  {currentSlide.subtitle}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", background: "rgba(255,255,255,0.96)", color: "#0f172a", padding: "16px", borderRadius: "12px", alignItems: "end" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                    Check-In
                    <input type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                    Check-Out
                    <input type="date" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                    Adults
                    <input type="number" min={1} max={12} value={adults} onChange={(e) => setAdults(Number(e.target.value))} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                  </label>
                  <button type="button" onClick={() => openBooking()} style={{ height: "38px", borderRadius: "8px", border: 0, background: "#f59e0b", color: "#0f172a", fontWeight: 700, cursor: "pointer" }}>
                    Book Now
                  </button>
                </div>
              </div>
            </section>

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
              {ROOMS.map((room) => (
                <div key={room.id} className="room-card">
                  <div style={{ overflow: "hidden" }}>
                    <img src={room.image} alt={room.name} className="room-card-img" />
                  </div>
                  <div style={{ padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <h3 style={{ margin: 0 }}>{room.name}</h3>
                        <strong style={{ color: "#0369a1" }}>₹{room.price.toLocaleString("en-IN")} / night</strong>
                      </div>
                      <p style={{ margin: "6px 0", fontSize: "0.86rem", color: "#64748b" }}>{room.view} • {room.capacity} • {room.size}</p>
                      <ul style={{ margin: "10px 0 0", paddingLeft: "18px", color: "#334155", lineHeight: 1.7 }}>
                        {room.features.map((f) => <li key={f}>{f}</li>)}
                      </ul>
                    </div>
                    <button type="button" onClick={() => openBooking(room.id)} style={{ padding: "10px 16px", borderRadius: "8px", border: 0, background: "#0369a1", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
                      Book {room.name}
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {tab === "rooms" && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
            {ROOMS.map((room) => (
              <div key={room.id} style={{ background: "#fff", padding: "22px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <h2 style={{ marginTop: 0 }}>{room.name}</h2>
                <p style={{ color: "#64748b" }}>{room.view} • {room.capacity} • {room.size}</p>
                <ul>{room.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <button type="button" onClick={() => openBooking(room.id)} style={{ marginTop: "10px", padding: "10px 16px", borderRadius: "8px", border: 0, background: "#0369a1", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
                  Reserve for ₹{room.price.toLocaleString("en-IN")} / night
                </button>
              </div>
            ))}
          </section>
        )}

        {tab === "dining-pool" && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
            <div style={{ background: "#fff", padding: "22px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <h2 style={{ marginTop: 0 }}>Swimming Pools &amp; Water Slides</h2>
              <ul style={{ lineHeight: 1.8, color: "#334155" }}>
                <li>Wave Pool &amp; Infinity Swimming Pool</li>
                <li>Multi-Lane Aqua Slides &amp; Lazy River</li>
                <li>Kids Splash Zone &amp; Rain Dance Arena</li>
              </ul>
            </div>
            <div style={{ background: "#fff", padding: "22px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <h2 style={{ marginTop: 0 }}>All-Inclusive Food &amp; Dining</h2>
              <ul style={{ lineHeight: 1.8, color: "#334155" }}>
                <li>Morning Breakfast Buffet &amp; Live Counters</li>
                <li>Veg, Non-Veg &amp; Jain Lunch &amp; Dinner</li>
                <li>Poolside High Tea &amp; Evening Snacks</li>
              </ul>
            </div>
          </section>
        )}

        {tab === "book-now" && (
          <div className="booking-layout animate-fade-up">
            <form onSubmit={handleBookingSubmit} style={{ background: "#fff", padding: "24px", borderRadius: "12px", border: "1px solid #e2e8f0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
              <h2 style={{ gridColumn: "1 / -1", margin: 0 }}>Book Your Stay at Reoss</h2>
              {confirmedRef && (
                <div style={{ gridColumn: "1 / -1", padding: "12px", borderRadius: "8px", background: "#dcfce7", color: "#166534", fontWeight: 600 }}>
                  {bookingComplete
                    ? `Booking paid and confirmed! Reference: ${confirmedRef}`
                    : `Booking saved with payment pending. Reference: ${confirmedRef}. ${bookingError ? "Retry payment from My Bookings." : "Complete payment in the Razorpay checkout."}`}
                </div>
              )}
              {bookingError && (
                <p role="alert" style={{ gridColumn: "1 / -1", margin: 0, color: "#b91c1c" }}>
                  {bookingError}
                </p>
              )}
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Room Category
                <select value={roomId} onChange={(e) => setRoomId(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                  {ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Package
                <select value={packageId} onChange={(e) => setPackageId(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                  {PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Check-In Date
                <input type="date" required value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Check-In Time
                <select value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="01:00 PM">01:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Check-Out Date
                <input type="date" required value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Check-Out Time
                <select value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Adults (Base 2 Included)
                <input type="number" min={1} max={6} value={adults} onChange={(e) => setAdults(Number(e.target.value))} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Children &lt; 5 yrs (Free)
                <input type="number" min={0} max={6} value={childrenUnder5} onChange={(e) => setChildrenUnder5(Number(e.target.value))} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Children 5–12 yrs (₹1,000/night)
                <input type="number" min={0} max={6} value={children5To12} onChange={(e) => setChildren5To12(Number(e.target.value))} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Extra Guests 13+ (₹1,500/night)
                <input type="number" min={0} max={6} value={extraGuests13Plus} onChange={(e) => setExtraGuests13Plus(Number(e.target.value))} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Full Name
                <input type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Phone Number
                <input type="tel" required value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Email Address
                <input type="email" required value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" disabled={savingBooking || (!!confirmedRef && !bookingComplete)} style={{ padding: "10px 20px", borderRadius: "8px", border: 0, background: "#0369a1", color: "#fff", fontWeight: 700, cursor: savingBooking ? "wait" : "pointer" }}>
                  {savingBooking ? "Saving booking..." : confirmedRef && !bookingComplete ? "Booking saved" : "Confirm Booking & Pay"}
                </button>
                {confirmedRef && !bookingComplete && (
                  <button type="button" onClick={() => setTab("my-bookings")} style={{ marginLeft: "10px", padding: "10px 16px", borderRadius: "8px", border: "1px solid #0369a1", background: "#fff", color: "#0369a1", fontWeight: 700, cursor: "pointer" }}>
                    View / Pay from My Bookings
                  </button>
                )}
              </div>
            </form>

            <aside style={{ background: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "10px" }}>
              <h3 style={{ margin: 0 }}>Payment Summary</h3>
              <div style={{ fontSize: "0.9rem", color: "#475569" }}>
                <div><strong>Room:</strong> {summary.room.name}</div>
                <div><strong>Package:</strong> {summary.pkg.label}</div>
                <div><strong>Stay:</strong> {summary.nights} night(s)</div>
              </div>
              <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", width: "100%" }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Room Charges</span><span>₹{summary.roomSubtotal.toLocaleString("en-IN")}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>CGST (6%)</span><span>₹{summary.cgst.toLocaleString("en-IN")}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>SGST (6%)</span><span>₹{summary.sgst.toLocaleString("en-IN")}</span></div>
              <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", width: "100%" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.08rem" }}>
                <span>Total Payable</span>
                <span>₹{summary.total.toLocaleString("en-IN")}</span>
              </div>
            </aside>
          </div>
        )}

        {tab === "my-bookings" && (
          <section style={{ background: "#fff", padding: "24px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <h2 style={{ marginTop: 0 }}>My Bookings</h2>
            <form onSubmit={handleBookingLookup} style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "end", marginBottom: "18px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Booking email
                <input type="email" required value={lookupEmail} onChange={(e) => setLookupEmail(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                Phone number
                <input type="tel" required value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} style={{ height: "38px", padding: "0 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
              </label>
              <button type="submit" disabled={loadingBookings} style={{ height: "38px", padding: "0 16px", borderRadius: "8px", border: 0, background: "#0369a1", color: "#fff", fontWeight: 700, cursor: loadingBookings ? "wait" : "pointer" }}>
                {loadingBookings ? "Loading..." : "Find Bookings"}
              </button>
            </form>
            {lookupError && <p role="alert" style={{ color: "#b91c1c" }}>{lookupError}</p>}
            {myBookings.length === 0 ? (
              <p style={{ color: "#475569" }}>No bookings found. Use the same email and phone number you entered when booking.</p>
            ) : (
              <div style={{ display: "grid", gap: "12px" }}>
                {myBookings.map((booking) => (
                  <article key={booking.id} style={{ padding: "16px", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                    <strong>{booking.bookingCode}</strong>
                    <div>{booking.roomName || booking.resortName} · {booking.packageName || "Stay"}</div>
                    <div>Check-in: {booking.checkInDate} · {booking.status}</div>
                    <div>Payment: {booking.paymentStatus} · ₹{booking.amount.toLocaleString("en-IN")}</div>
                    {booking.paymentStatus !== "Paid" && (
                      <button
                        type="button"
                        disabled={payingBookingId === booking.id}
                        onClick={() => void handlePayBooking(booking)}
                        style={{ marginTop: "10px", padding: "8px 14px", borderRadius: "8px", border: 0, background: "#0369a1", color: "#fff", fontWeight: 700, cursor: payingBookingId === booking.id ? "wait" : "pointer" }}
                      >
                        {payingBookingId === booking.id ? "Opening checkout..." : "Pay now"}
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
