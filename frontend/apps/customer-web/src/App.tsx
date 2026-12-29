import { useState, type FormEvent } from "react";
import { BookingPage } from "./BookingPage";

const PACKAGES = [
  {
    name: "Day Out Escape",
    tag: "Lunch Included",
    price: "₹1,499",
    unit: "/ guest",
    description: "Full-day access to the wave pool, water slides, rain dance, lawn games, and buffet lunch.",
    gradient: "linear-gradient(135deg, #0f4c5c, #2a8c98)",
  },
  {
    name: "Premium Family Package",
    tag: "Lunch + Paid Food Wallet",
    price: "₹2,499",
    unit: "/ guest",
    description: "Priority park entry, private cabana seating, unlimited slides, buffet lunch, and evening high-tea.",
    gradient: "linear-gradient(135deg, #1b4332, #40916c)",
  },
  {
    name: "Weekend Resort Stay",
    tag: "All Meals Included",
    price: "₹6,999",
    unit: "/ night",
    description: "Serene garden cottage stay with breakfast, buffet lunch, sunset poolside dinner, and water park access.",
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

export function App() {
  const [branch, setBranch] = useState("Main Coastal Resort");
  const [visitDate, setVisitDate] = useState("");
  const [guests, setGuests] = useState("2");
  const [food, setFood] = useState("Lunch Included");
  const [selectedPkgId, setSelectedPkgId] = useState("day-out");
  const [showBooking, setShowBooking] = useState(window.location.pathname === "/booking");

  function openBooking(pkgId?: string) {
    if (pkgId) setSelectedPkgId(pkgId);
    setShowBooking(true);
    window.history.pushState({}, "", "/booking");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeBooking() {
    setShowBooking(false);
    window.history.pushState({}, "", "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCheckAvailability(e: FormEvent) {
    e.preventDefault();
    openBooking();
  }

  return (
    <div>
      {/* Header */}
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#top" className="brand-mark">
            <strong>ReFoss Resort</strong>
            <span>Coastal Retreat &amp; Water Park</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#experiences">Packages</a>
            <a href="#amenities">Amenities</a>
            <a href="#reviews">Guest Reviews</a>
            <a href="#contact">Contact</a>
          </nav>

          <button type="button" className="btn btn-create btn-md" onClick={() => openBooking()}>
            Book Now
          </button>
        </div>
      </header>

      {showBooking ? (
        <BookingPage
          onBack={closeBooking}
          initialBranch={branch}
          initialDate={visitDate}
          initialGuests={Number(guests) || 2}
          initialFood={food}
          initialPackageId={selectedPkgId}
        />
      ) : (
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
            <a href="#book" className="btn btn-cancel btn-lg" style={{ textDecoration: "none" }}>
              Check Availability
            </a>
          </div>
        </div>
      </section>

      {/* Quick Booking Bar */}
      <div id="book" className="container booking-bar-wrap">
        <form className="booking-bar" onSubmit={handleCheckAvailability}>
          <div className="field">
            <label htmlFor="bk-branch">Resort / Branch</label>
            <select id="bk-branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option value="Main Coastal Resort">Main Coastal Resort</option>
              <option value="Lagoon Water Park">Lagoon Water Park</option>
              <option value="Palm Garden Retreat">Palm Garden Retreat</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="bk-date">Visit Date</label>
            <input id="bk-date" type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="bk-guests">Guests</label>
            <select id="bk-guests" value={guests} onChange={(e) => setGuests(e.target.value)}>
              <option value="1">1 Guest</option>
              <option value="2">2 Guests</option>
              <option value="4">4 Guests</option>
              <option value="6">6 Guests</option>
              <option value="10">10+ Group</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="bk-food">Food Preference</label>
            <select id="bk-food" value={food} onChange={(e) => setFood(e.target.value)}>
              <option value="Lunch Included">Lunch Included</option>
              <option value="No Food Included">No Food Included</option>
              <option value="Additional Paid Food">Additional Paid Food</option>
              <option value="Lunch + Paid Food">Lunch + Paid Food</option>
            </select>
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
            <p>Transparent per-guest pricing with flexible food preferences and instant digital confirmation.</p>
          </div>

          <div className="grid-3">
            {PACKAGES.map((pkg) => (
              <article key={pkg.name} className="card">
                <div className="card-banner" style={{ background: pkg.gradient }}>
                  <span>{pkg.tag}</span>
                </div>
                <div className="card-body">
                  <h3>{pkg.name}</h3>
                  <p>{pkg.description}</p>
                  <div className="price-row">
                    <div>
                      <strong>{pkg.price}</strong> <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{pkg.unit}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-create btn-sm"
                      onClick={() => openBooking(pkg.name === "Day Out Escape" ? "day-out" : pkg.name === "Premium Family Package" ? "premium" : "stay")}
                    >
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
              <a href="#experiences">Packages</a>
              <a href="#amenities">Amenities</a>
              <a href="#reviews">Guest Reviews</a>
              <a href="#book">Online Booking</a>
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
