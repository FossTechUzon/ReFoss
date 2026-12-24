export type BookingStatus = "Pending" | "Confirmed" | "Decline";
export type PaymentMode = "Online" | "Offline";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  resortName: string;
  checkInDate: string;
  adults: number;
  children: number;
  guestName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  pincode: string;
  city: string;
  state: string;
  country: string;
  address: string;
  paymentMode: PaymentMode;
  paymentMethod: string;
  status: BookingStatus;
}
