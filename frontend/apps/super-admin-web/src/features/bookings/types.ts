export type BookingStatus = "Confirmed" | "Pending" | "Checked-In" | "Cancelled";

export type AnchaviyoRoomCategory =
  | "A-Shaped Room"
  | "Bee Hive Room"
  | "Barrel Room"
  | "Treehouse Room"
  | "Stone Edge Room"
  | "Astrophile Room"
  | "Timber Cabin (Bougainvillea)"
  | "Timber Cabin (Magnolia)"
  | "Riverfront Villa"
  | "Suite";

export type AnchaviyoRatePlan =
  | "EP (Room Only)"
  | "CP (Room with Breakfast)"
  | "MAP (Breakfast + Lunch/Dinner)"
  | "AP (All Meals Included)"
  | "Weekend Getaway Package";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  resortName: string;
  checkInDate: string;
  checkOutDate: string;
  rooms: number;
  adults: number;
  children: number;
  promoCode: string;
  roomCategory: AnchaviyoRoomCategory;
  ratePlan: AnchaviyoRatePlan;
  guestName: string;
  email: string;
  phone: string;
  specialRequests: string;
  totalAmount: number;
  status: BookingStatus;
}
