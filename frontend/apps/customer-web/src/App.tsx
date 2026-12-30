import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createBooking,
  getBookingReceipt,
  getCustomerBookings,
  openBookingCheckout,
  type BookingRecord,
  type PaymentReceipt,
} from "../../../packages/booking-api/src/index";

type CustomerView = "landing" | "book-now" | "my-bookings";

const ROOMS = [
  {
    id: "poolside-deluxe",
    name: "Poolside Deluxe Room",
    capacity: "2 – 4 Guests",
    size: "420 sq. ft.",
    view: "Direct Poolside & Garden View",
    price: 5500,
    features: ["Air Conditioning", "Unlimited Swimming Pool & Slides", "All-Inclusive Buffet Meals", "Private Balcony"],
  },
  {
    id: "lagoon-suite",
    name: "Lagoon Family Suite",
    capacity: "4 – 6 Guests",
    size: "680 sq. ft.",
    view: "Lagoon & Wave Pool View",
    price: 8500,
    features: ["2 King Beds + Living Area", "Priority Water Park Access", "All-Inclusive Dining & High Tea", "Private Plunge Deck"],
  },
];

const PACKAGES = [
  {
    id: "weekday",
    name: "Day Out Escape",
    label: "Weekday All-Inclusive Stay (Pool + Meals)",
    tag: "Lunch Included",
    price: "₹5,500",
    unit: "/ night",
    multiplier: 1,
    description: "Full access to the wave pool, water slides, rain dance, lawn games, and buffet dining.",
    gradient: "linear-gradient(135deg, #0f4c5c, #2a8c98)",
  },
  {
    id: "weekend",
    name: "Premium Family Package",
    label: "Weekend Splash Getaway",
    tag: "Lunch + Paid Food Wallet",
    price: "₹6,325",
    unit: "/ night",
    multiplier: 1.15,
    description: "Priority park entry, cabana seating, unlimited slides, buffet lunch, and evening high-tea.",
    gradient: "linear-gradient(135deg, #1b4332, #40916c)",
  },
  {
    id: "offer",
    name: "Weekend Resort Stay",
    label: "Splash & Stay Advance Offer (10% Off)",
    tag: "All Meals Included",
    price: "₹4,950",
    unit: "/ night",
    multiplier: 0.9,
    description: "Serene garden cottage stay with breakfast, buffet lunch, sunset poolside dinner, and park access.",
    gradient: "linear-gradient(135deg, #5f4324, #b88a44)",
  },
];

const AMENITIES = [
  { title: "Wave Pool & Slides", desc: "Family-friendly pools, thrilling rides, and dedicated kids splash zone." },
  { title: "Garden Cottages", desc: "Spacious air-conditioned stays surrounded by lush coastal greenery." },
  { title: "RFID Cashless Wristbands", desc: "Tap once for park entry, included meals, and wallet food purchases." },
  { title: "Instant Digital QR Ticket", desc: "One booking-level QR ticket sent immediately after online confirmation." },
  { title: "Veg, Non-Veg & Jain Dining", desc: "Curated multi-cuisine buffets and poolside snacks for every guest." },
  { title: "Events & Group Outings", desc: "Corporate retreats, school picnics, destination weddings, and birthdays." },
  { title: "Dedicated Parking", desc: "Ample complimentary parking with easy reception check-in." },
  { title: "24×7 Hospitality", desc: "Trained resort staff and lifeguards ensuring a safe, relaxing day." },
];

const REVIEWS = [
  { quote: "Super smooth check-in with the single QR ticket and RFID bands for the whole family. The wave pool and food were fantastic!", author: "Rahul Deshmukh — Mumbai" },
  { quote: "Feels peaceful like a boutique coastal retreat yet packed with fun for kids. We will definitely book again.", author: "Priya Nair — Pune" },
  { quote: "Clean rooms, attentive staff, and cashless dining made our weekend company outing completely stress-free.", author: "Vikram Shah — Surat" },
];

const CUSTOMER_BOOKING_DRAFT_KEY = "refoss_customer_booking_draft";

function formatSummaryDate(date: string) {
  if (!date) return "Not selected";
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function BookingSummaryRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="booking-summary__row">
      <div className="booking-summary__label">
        <span className="booking-summary__icon" aria-hidden="true">{icon}</span>
        <span>{label}</span>
      </div>
      <span className="booking-summary__value">{value}</span>
    </div>
  );
}

function readBookingDraft(): Record<string, unknown> {
  try {
    const stored = localStorage.getItem(CUSTOMER_BOOKING_DRAFT_KEY);
    return stored ? JSON.parse(stored) as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

function draftValue<T>(key: string, fallback: T): T {
  const value = readBookingDraft()[key];
  return value === undefined ? fallback : value as T;
}

export function App() {
  const [view, setView] = useState<CustomerView>("landing");
  const [resortName, setResortName] = useState("ReFoss Coastal Resort");
  const [roomId, setRoomId] = useState(draftValue("roomId", "poolside-deluxe"));
  const [packageId, setPackageId] = useState(draftValue("packageId", "weekday"));
  const [checkInDate, setCheckInDate] = useState(draftValue("checkInDate", ""));
  const [checkInTime, setCheckInTime] = useState(draftValue("checkInTime", "12:00 PM"));
  const [checkOutDate, setCheckOutDate] = useState(draftValue("checkOutDate", ""));
  const [checkOutTime, setCheckOutTime] = useState(draftValue("checkOutTime", "10:00 AM"));
  const [adults, setAdults] = useState(draftValue("adults", 2));
  const [childrenUnder5, setChildrenUnder5] = useState(draftValue("childrenUnder5", 0));
  const [children5To12, setChildren5To12] = useState(draftValue("children5To12", 0));
  const [extraGuests13Plus, setExtraGuests13Plus] = useState(draftValue("extraGuests13Plus", 0));
  const [guestName, setGuestName] = useState(draftValue("guestName", ""));
  const [guestPhone, setGuestPhone] = useState(draftValue("guestPhone", ""));
  const [guestEmail, setGuestEmail] = useState(draftValue("guestEmail", ""));
  const [lookupEmail, setLookupEmail] = useState(draftValue("guestEmail", ""));
  const [lookupPhone, setLookupPhone] = useState(draftValue("guestPhone", ""));
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState("");
  const [bookingComplete, setBookingComplete] = useState(false);
  const [savingBooking, setSavingBooking] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [specialRequests, setSpecialRequests] = useState(draftValue("specialRequests", ""));
  const [guestPricing, setGuestPricing] = useState({
    adultPrice: 2000,
    childUnder5Price: 0,
    child5To12Price: 1000,
    extraGuest13PlusPrice: 1500,
  });

  useEffect(() => {
    fetch("/api/v1/modules/guest-pricing")
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const latest = rows[0];
          setGuestPricing({
            adultPrice: Number(latest.adultPrice ?? 2000),
            childUnder5Price: Number(latest.childUnder5Price ?? 0),
            child5To12Price: Number(latest.child5To12Price ?? 1000),
            extraGuest13PlusPrice: Number(latest.extraGuest13PlusPrice ?? 1500),
          });
        }
      })
      .catch(() => {});
  }, []);

  const summary = useMemo(() => {
    const room = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];
    const pkg = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];
    let nights = 1;
    if (checkInDate && checkOutDate) {
      const diff = (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24);
      if (diff >= 1) nights = Math.round(diff);
    }
    const adultCost = adults * guestPricing.adultPrice * nights;
    const childUnder5Cost = childrenUnder5 * guestPricing.childUnder5Price * nights;
    const extraChildCost = children5To12 * guestPricing.child5To12Price * nights;
    const extraAdultCost = extraGuests13Plus * guestPricing.extraGuest13PlusPrice * nights;
    const subtotal = adultCost + childUnder5Cost + extraChildCost + extraAdultCost;
    const cgst = Math.round(subtotal * 0.06);
    const sgst = Math.round(subtotal * 0.06);
    return {
      room,
      pkg,
      nights,
      adultCost,
      childUnder5Cost,
      extraChildCost,
      extraAdultCost,
      subtotal,
      cgst,
      sgst,
      total: subtotal + cgst + sgst,
    };
  }, [roomId, packageId, checkInDate, checkOutDate, adults, childrenUnder5, children5To12, extraGuests13Plus, guestPricing]);

  function openBooking(selectedPkg?: string) {
    if (selectedPkg) setPackageId(selectedPkg);
    setConfirmedRef(null);
    setBookingError("");
    setView("book-now");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        resortName,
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
        specialRequests,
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
      setMyBookings((previous) => previous.map((item) => (item.id === paidBooking.id ? paidBooking : item)));
      setBookingComplete(true);
      try {
        setReceipt(await getBookingReceipt(paidBooking.id));
      } catch {
        // receipt can still be viewed from My Bookings
      }
    } catch (submitError) {
      setBookingError(submitError instanceof Error ? submitError.message : "Could not save the booking.");
    } finally {
      setSavingBooking(false);
    }
  }

  async function handleBookingLookup(e: FormEvent) {
    e.preventDefault();
    setLoadingBookings(true);
    setLookupError("");
    try {
      setMyBookings(await getCustomerBookings(lookupEmail.trim(), lookupPhone.trim()));
    } catch (loadError) {
      setLookupError(loadError instanceof Error ? loadError.message : "Could not load your bookings.");
    } finally {
      setLoadingBookings(false);
    }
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
      setMyBookings((previous) => previous.map((item) => (item.id === paidBooking.id ? paidBooking : item)));
      setConfirmedRef(paidBooking.bookingCode);
      setBookingComplete(true);
      try {
        setReceipt(await getBookingReceipt(paidBooking.id));
      } catch {
        // fallback if receipt fetch fails
      }
    } catch (paymentError) {
      setLookupError(paymentError instanceof Error ? paymentError.message : "Could not start payment.");
    } finally {
      setPayingBookingId(null);
    }
  }

  async function handleViewReceipt(bookingId: string) {
    setLookupError("");
    try {
      setReceipt(await getBookingReceipt(bookingId));
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : "Could not load receipt.");
    }
  }

  useEffect(() => {
    const draft = readBookingDraft();
    if (Object.keys(draft).length === 0) return;
    setRoomId(draftValue("roomId", roomId));
    setPackageId(draftValue("packageId", packageId));
    setCheckInDate(draftValue("checkInDate", checkInDate));
    setCheckInTime(draftValue("checkInTime", checkInTime));
    setCheckOutDate(draftValue("checkOutDate", checkOutDate));
    setCheckOutTime(draftValue("checkOutTime", checkOutTime));
    setAdults(draftValue("adults", adults));
    setChildrenUnder5(draftValue("childrenUnder5", childrenUnder5));
    setChildren5To12(draftValue("children5To12", children5To12));
    setExtraGuests13Plus(draftValue("extraGuests13Plus", extraGuests13Plus));
    setGuestName(draftValue("guestName", guestName));
    setGuestPhone(draftValue("guestPhone", guestPhone));
    setGuestEmail(draftValue("guestEmail", guestEmail));
    setSpecialRequests(draftValue("specialRequests", specialRequests));
  }, []);

  useEffect(() => {
    const draft: Record<string, unknown> = {
      roomId,
      packageId,
      checkInDate,
      checkInTime,
      checkOutDate,
      checkOutTime,
      adults,
      childrenUnder5,
      children5To12,
      extraGuests13Plus,
      guestName,
      guestPhone,
      guestEmail,
      specialRequests,
    };
    localStorage.setItem(CUSTOMER_BOOKING_DRAFT_KEY, JSON.stringify(draft));
  }, [roomId, packageId, checkInDate, checkInTime, checkOutDate, checkOutTime, adults, childrenUnder5, children5To12, extraGuests13Plus, guestName, guestPhone, guestEmail, specialRequests]);

  useEffect(() => {
    const email = lookupEmail.trim();
    const phone = lookupPhone.trim();
    if (!email || !phone) return;

    let cancelled = false;
    getCustomerBookings(email, phone)
      .then((bookings) => {
        if (!cancelled) setMyBookings(bookings);
      })
      .catch(() => {
        // Manual lookup can retry and display errors.
      });

    return () => {
      cancelled = true;
    };
  }, [lookupEmail, lookupPhone]);

  if (receipt) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "40px 16px" }}>
        <div className="card" style={{ maxWidth: "680px", margin: "0 auto", padding: "28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", borderBottom: "1px solid var(--border)", paddingBottom: "16px", marginBottom: "18px" }}>
            <div>
              <span className="section-eyebrow">Payment Successful</span>
              <h1 style={{ margin: "4px 0 2px", fontSize: "1.55rem", color: "var(--brand)" }}>Payment Receipt</h1>
              <div style={{ fontSize: "0.86rem", color: "var(--muted)" }}>Receipt No: <strong>{receipt.receiptNumber}</strong></div>
            </div>
            <span style={{ background: "#dcfce7", color: "#15803d", padding: "5px 12px", borderRadius: "999px", fontSize: "0.8rem", fontWeight: 700 }}>
              {receipt.paymentStatus}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 18px", fontSize: "0.9rem", marginBottom: "20px" }}>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Booking Code</div><strong>{receipt.bookingCode}</strong></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Resort</div><strong>{receipt.resortName}</strong></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Razorpay Payment ID</div><code style={{ fontSize: "0.82rem" }}>{receipt.razorpayPaymentId}</code></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Razorpay Order ID</div><code style={{ fontSize: "0.82rem" }}>{receipt.razorpayOrderId}</code></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Guest Name</div><strong>{receipt.guestName}</strong></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Contact</div><div>{receipt.email} · {receipt.phone}</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Check-In</div><div>{receipt.checkInDate} at {receipt.checkInTime || "—"}</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Check-Out</div><div>{receipt.checkOutDate || "—"}{receipt.checkOutDate ? ` at ${receipt.checkOutTime || "—"}` : ""}</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Adults</div><div>{receipt.adults}</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Children</div><div>{receipt.children} total ({receipt.childrenUnder5} under 5, {receipt.children5To12} aged 5–12)</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Extra Guests 13+</div><div>{receipt.extraGuests13Plus}</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Special Requests</div><div>{receipt.specialRequests || "None"}</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Payment Method</div><div>{receipt.paymentMode} ({receipt.paymentMethod})</div></div>
            <div><div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>Paid At</div><div>{new Date(receipt.paidAtUtc).toLocaleString()}</div></div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", marginBottom: "20px" }}>
            <span style={{ fontWeight: 600, color: "#166534" }}>Total Amount Paid</span>
            <strong style={{ fontSize: "1.35rem", color: "#15803d" }}>{receipt.currency} {receipt.amount.toLocaleString("en-IN")}</strong>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-print btn-md" onClick={() => window.print()}>
              Print Receipt
            </button>
            <button type="button" className="btn btn-create btn-md" onClick={() => { setReceipt(null); setView("my-bookings"); }}>
              View My Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Sticky Header */}
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#top" className="brand-mark" onClick={() => setView("landing")}>
            <strong>ReFoss Resort</strong>
            <span>Coastal Retreat &amp; Water Park</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#experiences" onClick={() => setView("landing")}>Packages</a>
            <a href="#amenities" onClick={() => setView("landing")}>Amenities</a>
            <a href="#reviews" onClick={() => setView("landing")}>Guest Reviews</a>
            <button type="button" onClick={() => setView("my-bookings")}>My Bookings</button>
            <a href="#contact" onClick={() => setView("landing")}>Contact</a>
          </nav>

          <button type="button" className="btn btn-create btn-md" onClick={() => openBooking()}>
            Book Now
          </button>
        </div>
      </header>

      {view === "landing" && (
        <>
          {/* Hero */}
          <section id="top" className="hero">
            <div className="container hero-content">
              <span className="hero-eyebrow">Serenity Meets Thrill</span>
              <h1>Your Perfect Coastal Getaway &amp; Water Resort Escape</h1>
              <p>
                Book online in minutes, receive one instant digital QR ticket for your group, and enjoy
                seamless check-in with cashless RFID wristbands, included dining, and lush stays.
              </p>
              <div className="hero-actions">
                <a href="#experiences" className="btn btn-save btn-lg" style={{ textDecoration: "none" }}>
                  Explore Packages
                </a>
                <button type="button" className="btn btn-cancel btn-lg" onClick={() => openBooking()}>
                  Check Availability
                </button>
              </div>
            </div>
          </section>

          {/* Floating Quick Booking Bar */}
          <div id="book" className="container booking-bar-wrap">
            <form
              className="booking-bar"
              onSubmit={(e) => {
                e.preventDefault();
                openBooking();
              }}
            >
              <div className="field">
                <label htmlFor="bk-branch">Resort / Branch</label>
                <select id="bk-branch" value={resortName} onChange={(e) => setResortName(e.target.value)}>
                  <option value="ReFoss Coastal Resort">ReFoss Coastal Resort</option>
                  <option value="Lagoon Water Park">Lagoon Water Park</option>
                  <option value="Palm Garden Retreat">Palm Garden Retreat</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="bk-checkin">Check-In</label>
                <input id="bk-checkin" type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bk-checkout">Check-Out</label>
                <input id="bk-checkout" type="date" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bk-guests">Guests</label>
                <input id="bk-guests" type="number" min={1} max={20} value={adults} onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))} />
              </div>
              <button type="submit" className="btn btn-create btn-md" style={{ height: "40px" }}>
                Check Availability
              </button>
            </form>
          </div>

          {/* Packages */}
          <section id="experiences" className="section">
            <div className="container">
              <div className="section-head">
                <span className="section-eyebrow">Curated Experiences</span>
                <h2>Popular Resort &amp; Day-Out Packages</h2>
                <p>Transparent per-stay pricing with flexible packages and instant Razorpay confirmation.</p>
              </div>

              <div className="grid-3">
                {PACKAGES.map((pkg) => (
                  <article key={pkg.id} className="card">
                    <div className="card-banner" style={{ background: pkg.gradient }}>
                      <span>{pkg.tag}</span>
                    </div>
                    <div className="card-body">
                      <h3>{pkg.name}</h3>
                      <p>{pkg.description}</p>
                      <div className="price-row">
                        <div>
                          <strong>{pkg.price}</strong>{" "}
                          <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{pkg.unit}</span>
                        </div>
                        <button type="button" className="btn btn-create btn-sm" onClick={() => openBooking(pkg.id)}>
                          Select
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section id="amenities" className="section section-alt">
            <div className="container">
              <div className="section-head">
                <span className="section-eyebrow">Why Guests Love Us</span>
                <h2>Resort Highlights &amp; Amenities</h2>
                <p>Everything you need for a comfortable, cashless, and unforgettable getaway.</p>
              </div>

              <div className="grid-4">
                {AMENITIES.map((item) => (
                  <div key={item.title} className="amenity-card">
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Reviews */}
          <section id="reviews" className="section">
            <div className="container">
              <div className="section-head">
                <span className="section-eyebrow">Testimonials</span>
                <h2>What Our Guests Say</h2>
              </div>

              <div className="grid-3">
                {REVIEWS.map((rev) => (
                  <blockquote key={rev.author} className="quote-card" style={{ margin: 0 }}>
                    <p>“{rev.quote}”</p>
                    <strong>{rev.author}</strong>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {view === "book-now" && (
        <section className="booking-page">
          <div className="booking-banner">
            <div className="container booking-banner__content">
              <h1>Reservation &amp; Online Booking</h1>
              <div className="booking-breadcrumb">
                <button type="button" onClick={() => setView("landing")}>⌂ <span>Home</span></button>
                <span className="booking-breadcrumb__divider">/</span>
                <span>Reservation &amp; Booking</span>
              </div>
            </div>
          </div>

          <div className="container booking-content">
            <div className="booking-layout">
              <form className="booking-panel booking-form" onSubmit={handleBookingSubmit}>
                {confirmedRef && (
                  <div className="booking-alert booking-alert--success">
                    {bookingComplete
                      ? `Booking paid and confirmed! Reference: ${confirmedRef}`
                      : `Booking saved with payment pending. Reference: ${confirmedRef}.`}
                  </div>
                )}
                {bookingError && (
                  <p role="alert" className="booking-alert booking-alert--error">
                    {bookingError}
                  </p>
                )}

                <div className="booking-form__heading">
                  <span className="booking-step-label">Step 01</span>
                  <h2>Reservation Details</h2>
                </div>

                <section className="booking-form-section">
                  <h3>Check-In &amp; Check-Out</h3>
                  <div className="booking-fields-grid">
                    <div className="field">
                      <label htmlFor="bn-in">Check-In Date *</label>
                      <input id="bn-in" type="date" required value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bn-intime">Check-In Time</label>
                      <select id="bn-intime" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)}>
                        <option value="12:00 PM">12:00 PM</option>
                        <option value="01:00 PM">01:00 PM</option>
                        <option value="02:00 PM">02:00 PM</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="bn-out">Check-Out Date *</label>
                      <input id="bn-out" type="date" required value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bn-outtime">Check-Out Time</label>
                      <select id="bn-outtime" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)}>
                        <option value="10:00 AM">10:00 AM</option>
                        <option value="11:00 AM">11:00 AM</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section className="booking-form-section">
                  <h3>Number of Guests</h3>
                  <div className="booking-fields-grid booking-fields-grid--guests">
                    <div className="field">
                      <label htmlFor="bn-adults">Adults</label>
                      <input id="bn-adults" type="number" min={1} max={6} value={adults} onChange={(e) => setAdults(Number(e.target.value))} />
                    </div>
                    <div className="field">
                      <label htmlFor="bn-u5">Children &lt; 5 yrs</label>
                      <input id="bn-u5" type="number" min={0} max={6} value={childrenUnder5} onChange={(e) => setChildrenUnder5(Number(e.target.value))} />
                    </div>
                    <div className="field">
                      <label htmlFor="bn-512">Children 5–12 yrs</label>
                      <input id="bn-512" type="number" min={0} max={6} value={children5To12} onChange={(e) => setChildren5To12(Number(e.target.value))} />
                    </div>
                    <div className="field">
                      <label htmlFor="bn-13">Extra Guests 13+</label>
                      <input id="bn-13" type="number" min={0} max={6} value={extraGuests13Plus} onChange={(e) => setExtraGuests13Plus(Number(e.target.value))} />
                    </div>
                  </div>
                </section>

                <section className="booking-form-section">
                  <h3>Guest Details</h3>
                  <div className="booking-fields-grid">
                    <div className="field">
                      <label htmlFor="bn-name">Full Name *</label>
                      <input id="bn-name" type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bn-phone">Phone Number *</label>
                      <input id="bn-phone" type="tel" required value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
                    </div>
                    <div className="field booking-field--wide">
                      <label htmlFor="bn-email">Email Address *</label>
                      <input id="bn-email" type="email" required value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
                    </div>
                    <div className="field booking-field--wide">
                      <label htmlFor="bn-request">Special Requests</label>
                      <textarea id="bn-request" rows={3} value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Anniversary setup, dietary preferences, etc." />
                    </div>
                  </div>
                </section>

                <div className="booking-form__actions">
                  <button type="button" className="booking-back-button" onClick={() => setView("landing")}>
                    Back to Home
                  </button>
                  <button type="submit" className="booking-submit-button" disabled={savingBooking || (!!confirmedRef && !bookingComplete)}>
                    {savingBooking ? "Saving booking..." : confirmedRef && !bookingComplete ? "Booking saved" : "Confirm Booking & Pay"}
                  </button>
                  {confirmedRef && !bookingComplete && (
                    <button type="button" className="btn btn-view btn-lg" onClick={() => setView("my-bookings")}>
                      View / Pay from My Bookings
                    </button>
                  )}
                </div>
              </form>

              <aside className="booking-panel booking-summary">
                <div className="booking-summary__heading">
                  <span className="booking-step-label">Your Selection</span>
                  <h2>Booking Summary</h2>
                </div>
                <div className="booking-summary__details">
                  <BookingSummaryRow icon="▦" label="Check-in" value={`${formatSummaryDate(checkInDate)}, ${checkInTime}`} />
                  <BookingSummaryRow icon="▦" label="Check-out" value={`${formatSummaryDate(checkOutDate)}, ${checkOutTime}`} />
                  <BookingSummaryRow icon="◷" label="Stay duration" value={`${summary.nights} night(s)`} />
                  <BookingSummaryRow icon="♙" label="Adults" value={`${adults} × ₹${guestPricing.adultPrice.toLocaleString("en-IN")} / night`} />
                  <BookingSummaryRow icon="♧" label="Children under 5" value={`${childrenUnder5} × ₹${guestPricing.childUnder5Price.toLocaleString("en-IN")} / night`} />
                  <BookingSummaryRow icon="♧" label="Children 5–12" value={`${children5To12} × ₹${guestPricing.child5To12Price.toLocaleString("en-IN")} / night`} />
                  <BookingSummaryRow icon="♙" label="Extra guests 13+" value={`${extraGuests13Plus} × ₹${guestPricing.extraGuest13PlusPrice.toLocaleString("en-IN")} / night`} />
                  <BookingSummaryRow icon="♙" label="Guest name" value={guestName.trim() || "Not entered"} />
                  <BookingSummaryRow icon="☎" label="Phone" value={guestPhone.trim() || "Not entered"} />
                  <BookingSummaryRow icon="✉" label="Email" value={guestEmail.trim() || "Not entered"} />
                  <BookingSummaryRow icon="≡" label="Special requests" value={specialRequests.trim() || "None"} />
                </div>
                <div className="booking-summary__charges">
                  <hr />
                  <div><span>Adults ({adults} × {summary.nights}n)</span><span>₹{summary.adultCost.toLocaleString("en-IN")}</span></div>
                  {childrenUnder5 > 0 && (
                    <div><span>Children &lt; 5 ({childrenUnder5} × {summary.nights}n)</span><span>₹{summary.childUnder5Cost.toLocaleString("en-IN")}</span></div>
                  )}
                  {children5To12 > 0 && (
                    <div><span>Children 5–12 ({children5To12} × {summary.nights}n)</span><span>₹{summary.extraChildCost.toLocaleString("en-IN")}</span></div>
                  )}
                  {extraGuests13Plus > 0 && (
                    <div><span>Extra Guests 13+ ({extraGuests13Plus} × {summary.nights}n)</span><span>₹{summary.extraAdultCost.toLocaleString("en-IN")}</span></div>
                  )}
                  <div><span>Subtotal</span><span>₹{summary.subtotal.toLocaleString("en-IN")}</span></div>
                  <div><span>CGST (6%)</span><span>₹{summary.cgst.toLocaleString("en-IN")}</span></div>
                  <div><span>SGST (6%)</span><span>₹{summary.sgst.toLocaleString("en-IN")}</span></div>
                  <hr />
                </div>
                <div className="booking-summary__total">
                  <strong>Total Payable</strong>
                  <strong>₹{summary.total.toLocaleString("en-IN")}</strong>
                </div>
                <div className="booking-summary__note">Secure online payment powered by Razorpay</div>
              </aside>
            </div>
          </div>
        </section>
      )}

      {view === "my-bookings" && (
        <section className="section">
          <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "22px" }}>
              <div>
                <span className="section-eyebrow">Guest Portal</span>
                <h1 style={{ margin: "4px 0 0", color: "var(--brand)", fontSize: "1.9rem" }}>My Bookings &amp; Receipts</h1>
              </div>
              <button type="button" className="btn btn-cancel btn-md" onClick={() => setView("landing")}>
                ← Back to Home
              </button>
            </div>

            <form className="booking-bar" style={{ marginBottom: "20px" }} onSubmit={handleBookingLookup}>
              <div className="field">
                <label htmlFor="lk-email">Email</label>
                <input id="lk-email" type="email" required value={lookupEmail} onChange={(e) => setLookupEmail(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="lk-phone">Phone</label>
                <input id="lk-phone" type="tel" required value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-search btn-md" disabled={loadingBookings}>
                {loadingBookings ? "Loading..." : "Find My Bookings"}
              </button>
            </form>

            {lookupError && <p role="alert" style={{ color: "#b91c1c" }}>{lookupError}</p>}

            <div style={{ display: "grid", gap: "12px" }}>
              {myBookings.length === 0 && (
                <div className="card" style={{ padding: "24px", color: "var(--muted)" }}>
                  No bookings found for this email and phone number.
                </div>
              )}

              {myBookings.filter((booking) => booking.paymentStatus === "Pending").length > 0 && (
                <div style={{ marginBottom: "16px" }}>
                  <h3 style={{ color: "#b45309", marginBottom: "10px" }}>Pending Payments</h3>
                  <div style={{ display: "grid", gap: "12px" }}>
                    {myBookings.filter((booking) => booking.paymentStatus === "Pending").map((booking) => (
                      <div key={booking.id} className="card" style={{ padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "6px 18px", flex: 1, fontSize: "0.86rem" }}>
                          <div><strong style={{ color: "var(--brand)" }}>{booking.bookingCode}</strong></div>
                          <div><strong>Stay:</strong> {booking.checkInDate}{booking.checkOutDate ? ` → ${booking.checkOutDate}` : ""}</div>
                          <div><strong>Time:</strong> {booking.checkInTime || "—"} / {booking.checkOutTime || "—"}</div>
                          <div><strong>Guests:</strong> {booking.adults} adults, {booking.childrenUnder5} under 5, {booking.children5To12} aged 5–12, {booking.extraGuests13Plus} extra</div>
                          <div><strong>Guest:</strong> {booking.guestName}</div>
                          <div><strong>Contact:</strong> {booking.email} · {booking.phone}</div>
                          <div><strong>Requests:</strong> {booking.specialRequests || "None"}</div>
                          <div><strong>Amount:</strong> ₹{booking.amount.toLocaleString("en-IN")}</div>
                        </div>
                        <button type="button" className="btn btn-create btn-sm" disabled={payingBookingId === booking.id} onClick={() => handlePayBooking(booking)}>
                          {payingBookingId === booking.id ? "Opening..." : "Pay Now"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {myBookings.filter((booking) => booking.paymentStatus === "Paid").length > 0 && (
                <div>
                  <h3 style={{ color: "#15803d", marginBottom: "10px" }}>Paid / Confirmed Bookings</h3>
                  <div style={{ display: "grid", gap: "12px" }}>
                    {myBookings.filter((booking) => booking.paymentStatus === "Paid").map((booking) => (
                      <div key={booking.id} className="card" style={{ padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "6px 18px", flex: 1, fontSize: "0.86rem" }}>
                          <div><strong style={{ color: "var(--brand)" }}>{booking.bookingCode}</strong></div>
                          <div><strong>Stay:</strong> {booking.checkInDate}{booking.checkOutDate ? ` → ${booking.checkOutDate}` : ""}</div>
                          <div><strong>Time:</strong> {booking.checkInTime || "—"} / {booking.checkOutTime || "—"}</div>
                          <div><strong>Guests:</strong> {booking.adults} adults, {booking.childrenUnder5} under 5, {booking.children5To12} aged 5–12, {booking.extraGuests13Plus} extra</div>
                          <div><strong>Guest:</strong> {booking.guestName}</div>
                          <div><strong>Contact:</strong> {booking.email} · {booking.phone}</div>
                          <div><strong>Requests:</strong> {booking.specialRequests || "None"}</div>
                          <div><strong>Amount:</strong> ₹{booking.amount.toLocaleString("en-IN")}</div>
                        </div>
                        <button type="button" className="btn btn-view btn-sm" onClick={() => handleViewReceipt(booking.id)}>View Receipt</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer id="contact" className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <h4>ReFoss Resort</h4>
              <p>A serene coastal getaway and water park powered by ReFoss Resort Management SaaS.</p>
            </div>
            <div>
              <h4>Quick Links</h4>
              <a href="#experiences" onClick={() => setView("landing")}>Packages</a>
              <a href="#amenities" onClick={() => setView("landing")}>Amenities</a>
              <a href="#reviews" onClick={() => setView("landing")}>Guest Reviews</a>
              <a href="#book" onClick={() => openBooking()}>Online Booking</a>
            </div>
            <div>
              <h4>Contact Us</h4>
              <p>Coastal Highway, Alibaug / Mumbai</p>
              <p>+91 98765 43210</p>
              <p>reservations@refossresort.in</p>
            </div>
          </div>
          <div className="footer-bottom">
            © 2026 ReFoss Resort. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
