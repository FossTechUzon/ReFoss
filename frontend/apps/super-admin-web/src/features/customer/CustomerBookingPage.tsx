import { useMemo, useState, type FormEvent } from "react";
import type { AuthenticatedUser } from "../auth/LoginPage";
import {
  createBooking,
  openBookingCheckout,
  type BookingRecord,
} from "../../../../../packages/booking-api/src/index";

interface CustomerBookingPageProps {
  initialRoomId?: string;
  currentUser: AuthenticatedUser | null;
}

const ROOM_OPTIONS = [
  { id: "poolside-deluxe", name: "Poolside Deluxe Room (Pool & Garden View)", basePrice: 5500 },
  { id: "lagoon-suite", name: "Lagoon Family Suite (Wave Pool View)", basePrice: 8500 },
];

const PACKAGES = [
  { id: "weekday", label: "Weekday All-Inclusive Package", multiplier: 1 },
  { id: "weekend", label: "Weekend Getaway Package", multiplier: 1.15 },
  { id: "summer", label: "Seasonal Advance Offer (10% Off)", multiplier: 0.9 },
];

function formatSummaryDate(date: string) {
  if (!date) return "Not selected";
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function CustomerBookingPage({ initialRoomId, currentUser }: CustomerBookingPageProps) {
  const [roomId, setRoomId] = useState(initialRoomId || "poolside-deluxe");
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
  const [specialRequests, setSpecialRequests] = useState("");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<BookingRecord | null>(null);
  const [bookingError, setBookingError] = useState("");
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [saving, setSaving] = useState(false);

  const summary = useMemo(() => {
    const room = ROOM_OPTIONS.find((r) => r.id === roomId) ?? ROOM_OPTIONS[0];
    const pkg = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];

    let nights = 1;
    if (checkInDate && checkOutDate) {
      const diff = (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24);
      if (diff >= 1) nights = Math.round(diff);
    }

    const roomSubtotal = Math.round(room.basePrice * pkg.multiplier) * nights;
    const extraChildCost = children5To12 * 1000 * nights;
    const extraAdultCost = extraGuests13Plus * 1500 * nights;
    const subtotal = roomSubtotal + extraChildCost + extraAdultCost;
    const cgst = Math.round(subtotal * 0.06);
    const sgst = Math.round(subtotal * 0.06);
    const total = subtotal + cgst + sgst;

    return { room, pkg, nights, roomSubtotal, extraChildCost, extraAdultCost, subtotal, cgst, sgst, total };
  }, [roomId, packageId, checkInDate, checkOutDate, children5To12, extraGuests13Plus]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setBookingError("");
    setConfirmedRef(null);
    setPaymentComplete(false);
    setSavedBooking(null);
    try {
      const savedBooking = await createBooking({
        sourceDashboard: "super-admin-customer",
        createdByUserId: currentUser?.id,
        submittedByName: currentUser?.name ?? guestName,
        submittedByEmail: currentUser?.email ?? guestEmail,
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
        specialRequests,
        paymentMode: "Online",
        paymentMethod: "Razorpay",
        status: "Pending",
      });
      setSavedBooking(savedBooking);
      setConfirmedRef(savedBooking.bookingCode);
      await openBookingCheckout(savedBooking, {
        name: savedBooking.guestName,
        email: savedBooking.email,
        phone: savedBooking.phone,
      });
      setPaymentComplete(true);
    } catch (submitError) {
      setBookingError(submitError instanceof Error ? submitError.message : "Could not save the booking.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRetryPayment() {
    if (!savedBooking) return;
    setSaving(true);
    setBookingError("");
    try {
      await openBookingCheckout(savedBooking, {
        name: savedBooking.guestName,
        email: savedBooking.email,
        phone: savedBooking.phone,
      });
      setPaymentComplete(true);
    } catch (paymentError) {
      setBookingError(paymentError instanceof Error ? paymentError.message : "Could not start payment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)", gap: "20px", alignItems: "start" }}>
      <form className="card form-grid" onSubmit={handleSubmit}>
        <h3 style={{ gridColumn: "1 / -1", margin: "0 0 4px" }}>Book Your Stay at Reoss</h3>

        {confirmedRef && (
          <div
            style={{
              gridColumn: "1 / -1",
              padding: "12px 14px",
              borderRadius: "8px",
              background: "#dcfce7",
              color: "#166534",
              border: "1px solid #86efac",
              fontWeight: 600,
            }}
          >
            {paymentComplete
              ? `Booking paid and confirmed. Reference: ${confirmedRef}`
              : `Booking saved. Reference: ${confirmedRef}. Complete payment in the Razorpay checkout.`}
          </div>
        )}
        {bookingError && (
          <p role="alert" style={{ gridColumn: "1 / -1", margin: 0, color: "#b91c1c" }}>
            {bookingError}
          </p>
        )}
        {savedBooking && !paymentComplete && (
          <button type="button" className="btn btn-create" onClick={() => void handleRetryPayment()} disabled={saving}>
            {saving ? "Opening checkout..." : "Retry Payment"}
          </button>
        )}

        <div className="form-field">
          <label htmlFor="bk-room">Accommodation Category</label>
          <select id="bk-room" className="select" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            {ROOM_OPTIONS.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="bk-pkg">Resort Package</label>
          <select id="bk-pkg" className="select" value={packageId} onChange={(e) => setPackageId(e.target.value)}>
            {PACKAGES.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="bk-checkin">Check-In Date</label>
          <input id="bk-checkin" type="date" className="input" required value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-checkin-time">Check-In Slot</label>
          <select id="bk-checkin-time" className="select" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)}>
            <option value="12:00 PM">12:00 PM</option>
            <option value="01:00 PM">01:00 PM</option>
            <option value="02:00 PM">02:00 PM</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="bk-checkout">Check-Out Date</label>
          <input id="bk-checkout" type="date" className="input" required value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-checkout-time">Check-Out Slot</label>
          <select id="bk-checkout-time" className="select" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)}>
            <option value="10:00 AM">10:00 AM</option>
            <option value="11:00 AM">11:00 AM</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="bk-adults">Adults (Base 2 Included)</label>
          <input id="bk-adults" type="number" min={1} max={6} className="input" value={adults} onChange={(e) => setAdults(Number(e.target.value))} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-c5">Children &lt; 5 yrs (Free)</label>
          <input id="bk-c5" type="number" min={0} max={6} className="input" value={childrenUnder5} onChange={(e) => setChildrenUnder5(Number(e.target.value))} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-c12">Children 5–12 yrs (₹1,000/night)</label>
          <input id="bk-c12" type="number" min={0} max={6} className="input" value={children5To12} onChange={(e) => setChildren5To12(Number(e.target.value))} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-e13">Extra Guests 13+ (₹1,500/night)</label>
          <input id="bk-e13" type="number" min={0} max={6} className="input" value={extraGuests13Plus} onChange={(e) => setExtraGuests13Plus(Number(e.target.value))} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-name">Full Name</label>
          <input id="bk-name" type="text" className="input" required placeholder="Guest full name" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="bk-phone">Phone Number</label>
          <input id="bk-phone" type="tel" className="input" required placeholder="+91 98XXXXXXXX" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="bk-email">Email Address</label>
          <input id="bk-email" type="email" className="input" required placeholder="guest@example.com" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="bk-req">Special Requests</label>
          <textarea id="bk-req" className="textarea" rows={3} placeholder="Anniversary setup, dietary preferences, etc." value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} />
        </div>

        <div className="modal-footer">
          <button type="submit" className="btn btn-save btn-md" disabled={saving || (!!savedBooking && !paymentComplete)}>
            {saving ? "Saving booking..." : "Confirm Booking & Pay"}
          </button>
        </div>
      </form>

      {/* Payment Summary */}
      <aside className="card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <h3 style={{ margin: 0 }}>Payment Summary</h3>
        <div style={{ fontSize: "0.9rem", color: "#475569", display: "flex", flexDirection: "column", gap: "5px" }}>
          <div><strong>Room:</strong> {summary.room.name}</div>
          <div><strong>Package:</strong> {summary.pkg.label}</div>
          <div><strong>Check-In:</strong> {formatSummaryDate(checkInDate)} at {checkInTime}</div>
          <div><strong>Check-Out:</strong> {formatSummaryDate(checkOutDate)} at {checkOutTime}</div>
          <div><strong>Stay:</strong> {summary.nights} night(s)</div>
          <div><strong>Adults:</strong> {adults}</div>
          <div><strong>Children under 5:</strong> {childrenUnder5}</div>
          <div><strong>Children 5–12:</strong> {children5To12}</div>
          <div><strong>Extra guests 13+:</strong> {extraGuests13Plus}</div>
          <div><strong>Guest Name:</strong> {guestName.trim() || "Not entered"}</div>
          <div><strong>Phone:</strong> {guestPhone.trim() || "Not entered"}</div>
          <div><strong>Email:</strong> {guestEmail.trim() || "Not entered"}</div>
          <div>
            <strong>Special Requests:</strong>{" "}
            {specialRequests.trim() || "None"}
          </div>
        </div>
        <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", width: "100%" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.92rem" }}>
          <span>Room Charges</span>
          <span>₹{summary.roomSubtotal.toLocaleString("en-IN")}</span>
        </div>
        {summary.extraChildCost > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.92rem" }}>
            <span>Children (5–12 yrs)</span>
            <span>₹{summary.extraChildCost.toLocaleString("en-IN")}</span>
          </div>
        )}
        {summary.extraAdultCost > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.92rem" }}>
            <span>Extra Guests (13+)</span>
            <span>₹{summary.extraAdultCost.toLocaleString("en-IN")}</span>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.92rem" }}>
          <span>CGST (6%)</span>
          <span>₹{summary.cgst.toLocaleString("en-IN")}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.92rem" }}>
          <span>SGST (6%)</span>
          <span>₹{summary.sgst.toLocaleString("en-IN")}</span>
        </div>
        <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", width: "100%" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.08rem", fontWeight: 700, color: "#0f172a" }}>
          <span>Total Payable</span>
          <span>₹{summary.total.toLocaleString("en-IN")}</span>
        </div>
      </aside>
    </div>
  );
}
