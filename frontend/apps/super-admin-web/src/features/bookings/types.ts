export type BookingStatus = "Pending" | "Confirmed" | "Decline";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  resortName: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  guestName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  status: BookingStatus;
}
