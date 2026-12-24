import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { INITIAL_BRANCHES } from "../branches/initialBranchesData";
import { INITIAL_MASTERS_STATE } from "../masters/data/initialMastersData";
import { INITIAL_BOOKINGS } from "./initialBookingsData";
import type { BookingRecord, BookingStatus, PaymentMode } from "./types";

function formatDateDDMMYYYY(dateStr: string): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BookingRecord | null>(null);

  const resorts = Array.from(new Set(INITIAL_BRANCHES.map((b) => b.resortName)));
  const paymentMethods = INITIAL_MASTERS_STATE.paymentMethods.filter((pm) => pm.isActive);

  const createEmptyDraft = (): Omit<BookingRecord, "id"> => ({
    bookingCode: `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    resortName: resorts[0] ?? "Anchaviyo Resort",
    checkInDate: "",
    adults: 2,
    children: 0,
    guestName: "",
    email: "",
    phone: "",
    whatsappNumber: "",
    pincode: "",
    city: "",
    state: "",
    country: "",
    address: "",
    paymentMode: "Online",
    paymentMethod: paymentMethods[0]?.name ?? "Cash",
    status: "Pending",
  });

  const [draft, setDraft] = useState<Omit<BookingRecord, "id">>(createEmptyDraft);

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.bookingCode.toLowerCase().includes(q) ||
      b.guestName.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      b.whatsappNumber.toLowerCase().includes(q) ||
      b.resortName.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setDraft(createEmptyDraft());
    setModalOpen(true);
  }

  function openEdit(booking: BookingRecord) {
    setEditing(booking);
    const { id: _id, ...rest } = booking;
    setDraft(rest);
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (editing) {
      setBookings((prev) =>
        prev.map((b) => (b.id === editing.id ? { ...draft, id: editing.id } : b))
      );
    } else {
      setBookings((prev) => [{ ...draft, id: `bk-${Date.now()}` }, ...prev]);
    }
    setModalOpen(false);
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
            setBookings((prev) =>
              prev.map((b) => (b.id === r.id ? { ...b, status: nextStatus } : b))
            );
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
        emptyMessage="No bookings found."
        onEdit={openEdit}
        onDelete={(row) => setBookings((prev) => prev.filter((b) => b.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        size="xl"
        title={editing ? `Edit Booking (${editing.bookingCode})` : "Create Booking"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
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
                value={draft.whatsappNumber}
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
                required
                placeholder="e.g. 400001"
                value={draft.pincode}
                onChange={(e) => setDraft((p) => ({ ...p, pincode: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-city">City</label>
              <input
                id="bk-city"
                className="input"
                required
                value={draft.city}
                onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-state">State</label>
              <input
                id="bk-state"
                className="input"
                required
                value={draft.state}
                onChange={(e) => setDraft((p) => ({ ...p, state: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-country">Country</label>
              <input
                id="bk-country"
                className="input"
                required
                value={draft.country}
                onChange={(e) => setDraft((p) => ({ ...p, country: e.target.value }))}
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="bk-address">Address</label>
              <textarea
                id="bk-address"
                className="textarea"
                rows={2}
                required
                placeholder="Street, landmark, area..."
                value={draft.address}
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
            <button type="submit" className="btn btn-save btn-md">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> Save
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
