import { useEffect, useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { INITIAL_BRANCHES } from "../branches/initialBranchesData";
import { INITIAL_MASTERS_STATE } from "../masters/data/initialMastersData";
import type { AuthenticatedUser } from "../auth/LoginPage";
import {
  createBooking,
  deleteBooking,
  getBookings,
  updateBooking,
  type BookingInput,
  type BookingRecord,
  type BookingStatus,
  type PaymentMode,
} from "../../../../../packages/booking-api/src/index";

type BookingDraft = Omit<
  BookingRecord,
  | "id"
  | "createdAtUtc"
  | "createdBy"
  | "paymentStatus"
  | "amount"
  | "currency"
  | "razorpayOrderId"
  | "razorpayPaymentId"
>;

interface BookingsPageProps {
  currentUser: AuthenticatedUser;
}

function formatDateDDMMYYYY(dateStr: string): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function BookingsPage({ currentUser }: BookingsPageProps) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BookingRecord | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<BookingRecord | null>(null);
  const [guestPricing, setGuestPricing] = useState({
    adultPrice: 2000,
    childUnder5Price: 0,
    child5To12Price: 1000,
    extraGuest13PlusPrice: 1500,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const resorts = Array.from(new Set(INITIAL_BRANCHES.map((b) => b.resortName)));
  const paymentMethods = INITIAL_MASTERS_STATE.paymentMethods.filter((pm) => pm.isActive);

  const createEmptyDraft = (): BookingDraft => ({
    bookingCode: "",
    sourceDashboard: "super-admin-bookings",
    submittedByName: currentUser.name,
    submittedByEmail: currentUser.email,
    resortName: resorts[0] ?? "Anchaviyo Resort",
    roomId: null,
    roomName: null,
    packageId: null,
    packageName: null,
    checkInDate: "",
    checkInTime: null,
    checkOutDate: null,
    checkOutTime: null,
    adults: 2,
    children: 0,
    childrenUnder5: 0,
    children5To12: 0,
    extraGuests13Plus: 0,
    guestName: "",
    email: "",
    phone: "",
    whatsappNumber: null,
    pincode: null,
    city: null,
    state: null,
    country: null,
    address: null,
    specialRequests: null,
    paymentMode: "Online",
    paymentMethod: paymentMethods[0]?.name ?? "Cash",
    status: "Pending",
  });

  const [draft, setDraft] = useState<BookingDraft>(createEmptyDraft);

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

  useEffect(() => {
    let cancelled = false;
    getBookings()
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Could not load bookings.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.bookingCode.toLowerCase().includes(q) ||
      b.guestName.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      (b.whatsappNumber ?? "").toLowerCase().includes(q) ||
      b.resortName.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  function openCreate() {
    setError("");
    setEditing(null);
    setDraft(createEmptyDraft());
    setModalOpen(true);
  }

  function openEdit(booking: BookingRecord) {
    setError("");
    setEditing(booking);
    const {
      id: _id,
      createdAtUtc: _createdAtUtc,
      createdBy: _createdBy,
      paymentStatus: _paymentStatus,
      amount: _amount,
      currency: _currency,
      razorpayOrderId: _razorpayOrderId,
      razorpayPaymentId: _razorpayPaymentId,
      ...rest
    } = booking;
    setDraft(rest);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const input: BookingInput = { ...draft, createdByUserId: currentUser.id };
    try {
      const saved = editing
        ? await updateBooking(editing.id, input)
        : await createBooking(input);
      setBookings((previous) =>
        editing
          ? previous.map((booking) => (booking.id === saved.id ? saved : booking))
          : [saved, ...previous],
      );
      setModalOpen(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the booking.");
    } finally {
      setSaving(false);
    }
  }

  const columns: Column<BookingRecord>[] = [
    {
      key: "bookingCode",
      header: "Booking ID",
      render: (r) => <strong>{r.bookingCode}</strong>,
    },
    {
      key: "resortName",
      header: "Resort Name",
      render: (r) => r.resortName,
    },
    {
      key: "guestName",
      header: "Guest",
      render: (r) => <strong>{r.guestName}</strong>,
    },
    {
      key: "sourceDashboard",
      header: "Dashboard",
      render: (r) => r.sourceDashboard,
    },
    {
      key: "submittedByName",
      header: "Entered By",
      render: (r) => <span title={r.submittedByEmail}>{r.submittedByName}</span>,
    },
    {
      key: "whatsappNumber",
      header: "WhatsApp Number",
      render: (r) => (
        <span style={{ whiteSpace: "nowrap" }}>{r.whatsappNumber || "—"}</span>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (r) => (
        <span style={{ wordBreak: "break-word" }}>{r.email || "—"}</span>
      ),
    },
    {
      key: "stayDates",
      header: "Check-in",
      render: (r) => (
        <span style={{ whiteSpace: "nowrap" }}>{formatDateDDMMYYYY(r.checkInDate)}</span>
      ),
    },
    {
      key: "occupancy",
      header: "Guests",
      render: (r) => (
        <span style={{ whiteSpace: "nowrap" }}>
          {`${r.adults}A${r.children > 0 ? `, ${r.children}C` : ""}`}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <select
          className="select"
          aria-label={`Status for ${r.bookingCode}`}
          value={r.status}
          onChange={(e) => {
            const nextStatus = e.target.value as BookingStatus;
            const { id: _id, ...rest } = r;
            const {
              createdAtUtc: _createdAtUtc,
              createdBy: _createdBy,
              paymentStatus: _paymentStatus,
              amount: _amount,
              currency: _currency,
              razorpayOrderId: _razorpayOrderId,
              razorpayPaymentId: _razorpayPaymentId,
              ...input
            } = rest;
            setError("");
            updateBooking(r.id, { ...input, status: nextStatus, createdByUserId: currentUser.id })
              .then((saved) =>
                setBookings((previous) =>
                  previous.map((booking) => (booking.id === saved.id ? saved : booking)),
                ),
              )
              .catch((updateError: unknown) => {
                setError(updateError instanceof Error ? updateError.message : "Could not update booking status.");
              });
          }}
        >
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Decline">Decline</option>
        </select>
      ),
    },
  ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search guest, booking ID, resort..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            aria-label="Filter by booking status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | BookingStatus)}
          >
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Decline">Decline</option>
          </select>
        </div>
        <button type="button" className="btn btn-create" onClick={openCreate}>
          + Create
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        emptyMessage={loading ? "Loading bookings..." : "No bookings found."}
        onViewReceipt={(row) => setReceiptBooking(row)}
        canViewReceipt={(row) => row.status === "Confirmed"}
        onEdit={openEdit}
        onDelete={(row) => {
          setError("");
          deleteBooking(row.id)
            .then(() => setBookings((previous) => previous.filter((booking) => booking.id !== row.id)))
            .catch((deleteError: unknown) => {
              setError(deleteError instanceof Error ? deleteError.message : "Could not delete the booking.");
            });
        }}
      />
      {error && <p role="alert" style={{ color: "#b91c1c", margin: "12px 0 0" }}>{error}</p>}

      <Modal
        open={modalOpen}
        size="xl"
        title={editing ? `Edit Booking (${editing.bookingCode})` : "Create Booking"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          {error && <p role="alert" style={{ color: "#b91c1c", gridColumn: "1 / -1", margin: 0 }}>{error}</p>}
          <div className="form-section">
            <div className="form-section-title">Visit Information</div>
            <div className="form-field">
              <label htmlFor="bk-resort">Resort</label>
              <select
                id="bk-resort"
                className="select"
                value={draft.resortName}
                onChange={(e) => setDraft((p) => ({ ...p, resortName: e.target.value }))}
              >
                {resorts.map((res) => (
                  <option key={res} value={res}>
                    {res}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="bk-adults">Adults</label>
              <input
                id="bk-adults"
                type="number"
                className="input"
                min={1}
                required
                value={draft.adults}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, adults: Number(e.target.value) || 1 }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-children">Children</label>
              <input
                id="bk-children"
                type="number"
                className="input"
                min={0}
                value={draft.children}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, children: Math.max(0, Number(e.target.value)) }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-checkin">Check-in Date</label>
              <input
                id="bk-checkin"
                type="date"
                className="input"
                required
                value={draft.checkInDate}
                onChange={(e) => setDraft((p) => ({ ...p, checkInDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Guest & Contact Details</div>
            <div className="form-field">
              <label htmlFor="bk-guest">Full Name</label>
              <input
                id="bk-guest"
                className="input"
                required
                placeholder="Guest full name"
                value={draft.guestName}
                onChange={(e) => setDraft((p) => ({ ...p, guestName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-email">Email Address</label>
              <input
                id="bk-email"
                type="email"
                className="input"
                required
                placeholder="guest@example.com"
                value={draft.email}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-phone">Emergency Number</label>
              <input
                id="bk-phone"
                className="input"
                required
                placeholder="+91 ..."
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-whatsapp">WhatsApp Number</label>
              <input
                id="bk-whatsapp"
                className="input"
                placeholder="+91 ..."
                value={draft.whatsappNumber ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, whatsappNumber: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Address</div>
            <div className="form-field">
              <label htmlFor="bk-pincode">Pincode</label>
              <input
                id="bk-pincode"
                className="input"
                required={!editing}
                placeholder="e.g. 400001"
                value={draft.pincode ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, pincode: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-city">City</label>
              <input
                id="bk-city"
                className="input"
                required={!editing}
                value={draft.city ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-state">State</label>
              <input
                id="bk-state"
                className="input"
                required={!editing}
                value={draft.state ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, state: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-country">Country</label>
              <input
                id="bk-country"
                className="input"
                required={!editing}
                value={draft.country ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, country: e.target.value }))}
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="bk-address">Address</label>
              <textarea
                id="bk-address"
                className="textarea"
                rows={2}
                required={!editing}
                placeholder="Street, landmark, area..."
                value={draft.address ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Payment</div>
            <div className="form-field">
              <label htmlFor="bk-pay-mode">Payment Mode</label>
              <select
                id="bk-pay-mode"
                className="select"
                value={draft.paymentMode}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, paymentMode: e.target.value as PaymentMode }))
                }
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="bk-pay-method">Payment Method</label>
              <select
                id="bk-pay-method"
                className="select"
                value={draft.paymentMethod}
                onChange={(e) => setDraft((p) => ({ ...p, paymentMethod: e.target.value }))}
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.id} value={pm.name}>
                    {pm.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-cancel btn-md"
              onClick={() => setModalOpen(false)}
            >
              ✕ Cancel
            </button>
            <button type="submit" className="btn btn-save btn-md" disabled={saving}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(receiptBooking)}
        title={`Payment Receipt — ${receiptBooking?.bookingCode ?? ""}`}
        onClose={() => setReceiptBooking(null)}
      >
        {receiptBooking && (() => {
          let nights = 1;
          if (receiptBooking.checkInDate && receiptBooking.checkOutDate) {
            const diff =
              (new Date(receiptBooking.checkOutDate).getTime() -
                new Date(receiptBooking.checkInDate).getTime()) /
              (1000 * 60 * 60 * 24);
            if (diff >= 1) nights = Math.round(diff);
          }
          const adultCost = receiptBooking.adults * guestPricing.adultPrice * nights;
          const u5Cost = receiptBooking.childrenUnder5 * guestPricing.childUnder5Price * nights;
          const c512Cost = receiptBooking.children5To12 * guestPricing.child5To12Price * nights;
          const e13Cost = receiptBooking.extraGuests13Plus * guestPricing.extraGuest13PlusPrice * nights;
          const subtotal = adultCost + u5Cost + c512Cost + e13Cost;
          const cgst = Math.round(subtotal * 0.06);
          const sgst = Math.round(subtotal * 0.06);
          const computedTotal = subtotal + cgst + sgst;
          const displayTotal = receiptBooking.amount != null ? Number(receiptBooking.amount) : computedTotal;

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.94rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px" }}>
                <div><strong>Booking ID:</strong> {receiptBooking.bookingCode}</div>
                <div><strong>Status:</strong> {receiptBooking.status}</div>
                <div><strong>Guest Name:</strong> {receiptBooking.guestName}</div>
                <div><strong>Phone:</strong> {receiptBooking.phone || "—"}</div>
                <div><strong>Email:</strong> {receiptBooking.email || "—"}</div>
                <div><strong>WhatsApp:</strong> {receiptBooking.whatsappNumber || "—"}</div>
                <div><strong>Resort:</strong> {receiptBooking.resortName}</div>
                <div><strong>Stay Duration:</strong> {nights} night(s)</div>
                <div>
                  <strong>Check-In:</strong> {formatDateDDMMYYYY(receiptBooking.checkInDate)}
                  {receiptBooking.checkInTime ? ` at ${receiptBooking.checkInTime}` : ""}
                </div>
                <div>
                  <strong>Check-Out:</strong> {formatDateDDMMYYYY(receiptBooking.checkOutDate ?? "")}
                  {receiptBooking.checkOutTime ? ` at ${receiptBooking.checkOutTime}` : ""}
                </div>
                <div><strong>Payment Mode:</strong> {receiptBooking.paymentMode}</div>
                <div><strong>Payment Method:</strong> {receiptBooking.paymentMethod}</div>
                <div><strong>Payment Status:</strong> {receiptBooking.paymentStatus}</div>
                <div><strong>Source:</strong> {receiptBooking.sourceDashboard || "—"}</div>
                {receiptBooking.razorpayPaymentId && (
                  <div><strong>Payment ID:</strong> {receiptBooking.razorpayPaymentId}</div>
                )}
                {receiptBooking.razorpayOrderId && (
                  <div><strong>Order ID:</strong> {receiptBooking.razorpayOrderId}</div>
                )}
                {(receiptBooking.address || receiptBooking.city || receiptBooking.state) && (
                  <div style={{ gridColumn: "1 / -1" }}>
                    <strong>Address:</strong>{" "}
                    {[receiptBooking.address, receiptBooking.city, receiptBooking.state, receiptBooking.country, receiptBooking.pincode]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                )}
                <div style={{ gridColumn: "1 / -1" }}>
                  <strong>Special Requests:</strong> {receiptBooking.specialRequests || "None"}
                </div>
              </div>

              <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", margin: "4px 0" }} />

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Adults ({receiptBooking.adults} × ₹{guestPricing.adultPrice.toLocaleString("en-IN")} × {nights}n)</span>
                  <span>₹{adultCost.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Children &lt; 5 yrs ({receiptBooking.childrenUnder5} × ₹{guestPricing.childUnder5Price.toLocaleString("en-IN")} × {nights}n)</span>
                  <span>₹{u5Cost.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Children 5–12 yrs ({receiptBooking.children5To12} × ₹{guestPricing.child5To12Price.toLocaleString("en-IN")} × {nights}n)</span>
                  <span>₹{c512Cost.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Extra Guests 13+ ({receiptBooking.extraGuests13Plus} × ₹{guestPricing.extraGuest13PlusPrice.toLocaleString("en-IN")} × {nights}n)</span>
                  <span>₹{e13Cost.toLocaleString("en-IN")}</span>
                </div>
                <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", margin: "2px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>CGST (6%)</span>
                  <span>₹{cgst.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>SGST (6%)</span>
                  <span>₹{sgst.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.05rem", marginTop: "4px" }}>
                  <span>Total Amount Paid</span>
                  <span>{receiptBooking.currency ?? "INR"} {displayTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-cancel btn-md"
                  onClick={() => setReceiptBooking(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-save btn-md"
                  onClick={() => window.print()}
                >
                  Print Receipt
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </section>
  );
}
