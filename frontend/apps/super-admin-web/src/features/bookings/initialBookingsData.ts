import type { BookingStatus, PaymentMode } from "./types";

interface InitialBookingRecord {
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

export const INITIAL_BOOKINGS: InitialBookingRecord[] = [
  {
    id: "bk-1",
    bookingCode: "BK-2026-1001",
    resortName: "AquaSplash Water Park",
    checkInDate: "2026-12-26",
    adults: 4,
    children: 1,
    guestName: "Rohan Deshmukh",
    email: "rohan.deshmukh@example.com",
    phone: "+91 98204 55112",
    whatsappNumber: "+91 98204 55112",
    pincode: "400001",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    address: "14 Marine Drive, Fort, Mumbai",
    paymentMode: "Online",
    paymentMethod: "UPI",
    status: "Confirmed",
  },
  {
    id: "bk-2",
    bookingCode: "BK-2026-1002",
    resortName: "BlueWave Lagoon",
    checkInDate: "2026-12-24",
    adults: 2,
    children: 0,
    guestName: "Ananya Verma",
    email: "ananya.v@example.com",
    phone: "+91 98112 77890",
    whatsappNumber: "+91 98112 77890",
    pincode: "411001",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    address: "22 MG Road, Camp, Pune",
    paymentMode: "Online",
    paymentMethod: "Card",
    status: "Pending",
  },
  {
    id: "bk-3",
    bookingCode: "BK-2026-1003",
    resortName: "SunCrest Fun World",
    checkInDate: "2026-12-30",
    adults: 2,
    children: 2,
    guestName: "Siddharth Nair",
    email: "siddharth.nair@example.com",
    phone: "+91 99001 33445",
    whatsappNumber: "+91 99001 33445",
    pincode: "380001",
    city: "Ahmedabad",
    state: "Gujarat",
    country: "India",
    address: "8 Relief Road, Lal Darwaja, Ahmedabad",
    paymentMode: "Offline",
    paymentMethod: "Cash",
    status: "Decline",
  },
];
