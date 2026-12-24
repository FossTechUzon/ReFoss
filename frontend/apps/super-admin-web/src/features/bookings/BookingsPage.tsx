import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { StatusBadge } from "../../components/StatusBadge";
import { INITIAL_BRANCHES } from "../branches/initialBranchesData";
import {
  ANCHAVIYO_RATE_PLANS,
  ANCHAVIYO_ROOM_CATEGORIES,
  INITIAL_BOOKINGS,
} from "./initialBookingsData";
import type {
  AnchaviyoRatePlan,
  AnchaviyoRoomCategory,
  BookingRecord,
  BookingStatus,
} from "./types";

function calcNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

function estimateTotal(
  roomCategory: AnchaviyoRoomCategory,
  ratePlan: AnchaviyoRatePlan,
  checkIn: string,
  checkOut: string,
  rooms: number
): number {
  const roomRate = ANCHAVIYO_ROOM_CATEGORIES.find((r) => r.name === roomCategory)?.baseRate ?? 8000;
  const planAddon = ANCHAVIYO_RATE_PLANS.find((p) => p.name === ratePlan)?.mealAddonPerNight ?? 0;
  const nights = calcNights(checkIn, checkOut);
  return (roomRate + planAddon) * nights * Math.max(1, rooms);
}

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BookingRecord | null>(null);

  const resorts = Array.from(new Set(INITIAL_BRANCHES.map((b) => b.resortName)));
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const createEmptyDraft = (): Omit<BookingRecord, "id"> => {
    const roomCategory: AnchaviyoRoomCategory = ANCHAVIYO_ROOM_CATEGORIES[0].name;
    const ratePlan: AnchaviyoRatePlan = ANCHAVIYO_RATE_PLANS[1].name;
    return {
      bookingCode: `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      resortName: resorts[0] ?? "Anchaviyo Resort",
      checkInDate: today,
      checkOutDate: tomorrow,
      rooms: 1,
      adults: 2,
      children: 0,
      promoCode: "",
      roomCategory,
      ratePlan,
      guestName: "",
      email: "",
      phone: "",
      specialRequests: "",
      totalAmount: estimateTotal(roomCategory, ratePlan, today, tomorrow, 1),
      status: "Confirmed",
    };
  };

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
      b.roomCategory.toLowerCase().includes(q) ||
      b.ratePlan.toLowerCase().includes(q) ||
      b.promoCode.toLowerCase().includes(q);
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

  function updateStayPricing(patch: Partial<Omit<BookingRecord, "id">>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      return {
        ...next,
        totalAmount: estimateTotal(
          next.roomCategory,
          next.ratePlan,
          next.checkInDate,
          next.checkOutDate,
          next.rooms
        ),
      };
    });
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
      render: (r) => (
        <div>
          <strong>{r.bookingCode}</strong>
          <div className="form-hint">{r.resortName}</div>
        </div>
      ),
    },
    {
      key: "guestName",
      header: "Guest",
      render: (r) => (
        <div>
          <strong>{r.guestName}</strong>
          <div className="form-hint">{r.phone}</div>
        </div>
      ),
    },
    {
      key: "stayDates",
      header: "Check-in / Check-out",
      render: (r) => (
        <div>
          <div>{r.checkInDate} → {r.checkOutDate}</div>
          <div className="form-hint">{calcNights(r.checkInDate, r.checkOutDate)} Night(s)</div>
        </div>
      ),
    },
    {
      key: "roomCategory",
      header: "Room & Package",
      render: (r) => (
        <div>
          <strong>{r.roomCategory}</strong>
          <div className="form-hint">{r.ratePlan}</div>
        </div>
      ),
    },
    {
      key: "occupancy",
      header: "Guests / Rooms",
      render: (r) =>
        `${r.rooms} Room${r.rooms > 1 ? "s" : ""} · ${r.adults}A${
          r.children > 0 ? `, ${r.children}C` : ""
        }`,
    },
    {
      key: "totalAmount",
      header: "Amount",
      render: (r) => <strong>₹{r.totalAmount.toLocaleString("en-IN")}</strong>,
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          active={r.status === "Confirmed" || r.status === "Checked-In"}
          activeLabel={r.status}
          inactiveLabel={r.status}
        />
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
            placeholder="Search guest, booking ID, room, promo..."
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
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Checked-In">Checked-In</option>
            <option value="Cancelled">Cancelled</option>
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
        title={editing ? `Edit Booking (${editing.bookingCode})` : "Create Booking"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-section">
            <div className="form-section-title">Stay & Occupancy</div>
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
              <label htmlFor="bk-promo">Promo / Special Code</label>
              <input
                id="bk-promo"
                className="input"
                placeholder="Optional promo code"
                value={draft.promoCode}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, promoCode: e.target.value.toUpperCase() }))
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
                onChange={(e) => updateStayPricing({ checkInDate: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-checkout">Check-out Date</label>
              <input
                id="bk-checkout"
                type="date"
                className="input"
                required
                min={draft.checkInDate}
                value={draft.checkOutDate}
                onChange={(e) => updateStayPricing({ checkOutDate: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-rooms">Rooms</label>
              <input
                id="bk-rooms"
                type="number"
                className="input"
                min={1}
                required
                value={draft.rooms}
                onChange={(e) => updateStayPricing({ rooms: Number(e.target.value) || 1 })}
              />
            </div>
            <div className="form-row-2">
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
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Room Category & Package</div>
            <div className="form-field">
              <label htmlFor="bk-room-cat">Room Category</label>
              <select
                id="bk-room-cat"
                className="select"
                required
                value={draft.roomCategory}
                onChange={(e) =>
                  updateStayPricing({
                    roomCategory: e.target.value as AnchaviyoRoomCategory,
                  })
                }
              >
                {ANCHAVIYO_ROOM_CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name} (₹{cat.baseRate.toLocaleString("en-IN")}/night)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="bk-rate-plan">Package / Rate Plan</label>
              <select
                id="bk-rate-plan"
                className="select"
                required
                value={draft.ratePlan}
                onChange={(e) =>
                  updateStayPricing({
                    ratePlan: e.target.value as AnchaviyoRatePlan,
                  })
                }
              >
                {ANCHAVIYO_RATE_PLANS.map((plan) => (
                  <option key={plan.name} value={plan.name}>
                    {plan.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="bk-amount">Total Amount (₹)</label>
              <input
                id="bk-amount"
                type="number"
                className="input"
                min={0}
                required
                value={draft.totalAmount}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, totalAmount: Number(e.target.value) || 0 }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="bk-status">Booking Status</label>
              <select
                id="bk-status"
                className="select"
                value={draft.status}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, status: e.target.value as BookingStatus }))
                }
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Checked-In">Checked-In</option>
                <option value="Cancelled">Cancelled</option>
              </select>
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
              <label htmlFor="bk-phone">Phone Number</label>
              <input
                id="bk-phone"
                className="input"
                required
                placeholder="+91 ..."
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="bk-notes">Message / Special Requirements</label>
              <textarea
                id="bk-notes"
                className="textarea"
                rows={2}
                placeholder="Arrival time, meal preferences, or special requests..."
                value={draft.specialRequests}
                onChange={(e) => setDraft((p) => ({ ...p, specialRequests: e.target.value }))}
              />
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
              💾 Save
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
