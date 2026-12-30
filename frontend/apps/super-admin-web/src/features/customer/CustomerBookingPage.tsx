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

function CustomerBookingSummaryRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="customer-booking-summary__row">
      <div className="customer-booking-summary__label">
        <span className="customer-booking-summary__icon" aria-hidden="true">{icon}</span>
        <span>{label}</span>
      </div>
      <span className="customer-booking-summary__value">{value}</span>
    </div>
  );
}

export function CustomerBookingPage({ initialRoomId, currentUser }: CustomerBookingPageProps) {
  const roomId = initialRoomId || "poolside-deluxe";
  const packageId = "weekday";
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
    <div className="admin-customer-booking">
      <div className="admin-customer-booking__layout">
      <form className="admin-customer-booking__form" onSubmit={handleSubmit}>
        {confirmedRef && (
          <div className="admin-customer-booking__alert admin-customer-booking__alert--success">
            {paymentComplete
              ? `Booking paid and confirmed. Reference: ${confirmedRef}`
              : `Booking saved. Reference: ${confirmedRef}. Complete payment in the Razorpay checkout.`}
          </div>
        )}
        {bookingError && (
          <p role="alert" className="admin-customer-booking__alert admin-customer-booking__alert--error">
            {bookingError}
          </p>
        )}
        {savedBooking && !paymentComplete && (
          <div className="admin-customer-booking__retry">
            <button type="button" className="btn btn-create" onClick={() => void handleRetryPayment()} disabled={saving}>
              {saving ? "Opening checkout..." : "Retry Payment"}
            </button>
          </div>
        )}

        <div className="admin-customer-booking__heading">
          <span className="admin-customer-booking__step">Step 01</span>
          <h2>Reservation Details</h2>
        </div>

        <section className="admin-customer-booking__section">
          <h3>Check-In &amp; Check-Out</h3>
          <div className="admin-customer-booking__fields">
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-checkin">Check-In Date *</label>
              <input id="bk-checkin" type="date" required value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-checkin-time">Check-In Time</label>
              <select id="bk-checkin-time" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)}>
                <option value="12:00 PM">12:00 PM</option>
                <option value="01:00 PM">01:00 PM</option>
                <option value="02:00 PM">02:00 PM</option>
              </select>
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-checkout">Check-Out Date *</label>
              <input id="bk-checkout" type="date" required value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-checkout-time">Check-Out Time</label>
              <select id="bk-checkout-time" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)}>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
              </select>
            </div>
          </div>
        </section>

        <section className="admin-customer-booking__section">
          <h3>Number of Guests</h3>
          <div className="admin-customer-booking__fields admin-customer-booking__fields--guests">
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-adults">Adults</label>
              <input id="bk-adults" type="number" min={1} max={6} value={adults} onChange={(e) => setAdults(Number(e.target.value))} />
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-c5">Children &lt; 5 yrs</label>
              <input id="bk-c5" type="number" min={0} max={6} value={childrenUnder5} onChange={(e) => setChildrenUnder5(Number(e.target.value))} />
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-c12">Children 5–12 yrs</label>
              <input id="bk-c12" type="number" min={0} max={6} value={children5To12} onChange={(e) => setChildren5To12(Number(e.target.value))} />
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-e13">Extra Guests 13+</label>
              <input id="bk-e13" type="number" min={0} max={6} value={extraGuests13Plus} onChange={(e) => setExtraGuests13Plus(Number(e.target.value))} />
            </div>
          </div>
        </section>

        <section className="admin-customer-booking__section">
          <h3>Guest Details</h3>
          <div className="admin-customer-booking__fields">
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-name">Full Name *</label>
              <input id="bk-name" type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} />
            </div>
            <div className="admin-customer-booking__field">
              <label htmlFor="bk-phone">Phone Number *</label>
              <input id="bk-phone" type="tel" required value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
            </div>
            <div className="admin-customer-booking__field admin-customer-booking__field--wide">
              <label htmlFor="bk-email">Email Address *</label>
              <input id="bk-email" type="email" required value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
            </div>
            <div className="admin-customer-booking__field admin-customer-booking__field--wide">
              <label htmlFor="bk-req">Special Requests</label>
              <textarea id="bk-req" rows={3} placeholder="Anniversary setup, dietary preferences, etc." value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} />
            </div>
          </div>
        </section>

        <div className="admin-customer-booking__actions">
          <button type="submit" className="admin-customer-booking__submit" disabled={saving || (!!savedBooking && !paymentComplete)}>
            {saving ? "Saving booking..." : "Confirm Booking & Pay"}
          </button>
        </div>
      </form>

      {/* Payment Summary */}
      <aside className="admin-customer-booking__summary">
        <div className="admin-customer-booking__summary-heading">
          <span className="admin-customer-booking__step">Your Selection</span>
          <h2>Booking Summary</h2>
        </div>
        <div className="admin-customer-booking__summary-details">
          <CustomerBookingSummaryRow icon="▦" label="Check-in" value={`${formatSummaryDate(checkInDate)}, ${checkInTime}`} />
          <CustomerBookingSummaryRow icon="▦" label="Check-out" value={`${formatSummaryDate(checkOutDate)}, ${checkOutTime}`} />
          <CustomerBookingSummaryRow icon="◷" label="Stay duration" value={`${summary.nights} night(s)`} />
          <CustomerBookingSummaryRow icon="♙" label="Adults" value={String(adults)} />
          <CustomerBookingSummaryRow icon="♧" label="Children under 5" value={String(childrenUnder5)} />
          <CustomerBookingSummaryRow icon="♧" label="Children 5–12" value={String(children5To12)} />
          <CustomerBookingSummaryRow icon="♙" label="Extra guests 13+" value={String(extraGuests13Plus)} />
          <CustomerBookingSummaryRow icon="♙" label="Guest name" value={guestName.trim() || "Not entered"} />
          <CustomerBookingSummaryRow icon="☎" label="Phone" value={guestPhone.trim() || "Not entered"} />
          <CustomerBookingSummaryRow icon="✉" label="Email" value={guestEmail.trim() || "Not entered"} />
          <CustomerBookingSummaryRow icon="≡" label="Special requests" value={specialRequests.trim() || "None"} />
        </div>
        <div className="admin-customer-booking__charges">
          <div><span>Room Charges</span><span>₹{summary.roomSubtotal.toLocaleString("en-IN")}</span></div>
          {summary.extraChildCost > 0 && (
            <div><span>Children (5–12 yrs)</span><span>₹{summary.extraChildCost.toLocaleString("en-IN")}</span></div>
          )}
          {summary.extraAdultCost > 0 && (
            <div><span>Extra Guests (13+)</span><span>₹{summary.extraAdultCost.toLocaleString("en-IN")}</span></div>
          )}
          <div><span>CGST (6%)</span><span>₹{summary.cgst.toLocaleString("en-IN")}</span></div>
          <div><span>SGST (6%)</span><span>₹{summary.sgst.toLocaleString("en-IN")}</span></div>
          <div className="admin-customer-booking__total">
            <span>Total Payable</span>
            <span>₹{summary.total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </aside>
      </div>
    </div>
  );
}
