export type BookingStatus = "Pending" | "Confirmed" | "Decline";
export type PaymentMode = "Online" | "Offline";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  sourceDashboard: string;
  submittedByName: string;
  submittedByEmail: string;
  resortName: string;
  roomId: string | null;
  roomName: string | null;
  packageId: string | null;
  packageName: string | null;
  checkInDate: string;
  checkInTime: string | null;
  checkOutDate: string | null;
  checkOutTime: string | null;
  adults: number;
  children: number;
  childrenUnder5: number;
  children5To12: number;
  extraGuests13Plus: number;
  guestName: string;
  email: string;
  phone: string;
  whatsappNumber: string | null;
  pincode: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  address: string | null;
  specialRequests: string | null;
  paymentMode: PaymentMode;
  paymentMethod: string;
  status: BookingStatus;
  paymentStatus: string;
  amount: number;
  currency: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAtUtc: string;
  createdBy: string | null;
}

export type BookingInput = Omit<
  BookingRecord,
  | "id"
  | "bookingCode"
  | "paymentStatus"
  | "amount"
  | "currency"
  | "razorpayOrderId"
  | "razorpayPaymentId"
  | "createdAtUtc"
  | "createdBy"
> & {
  bookingCode?: string;
  createdByUserId?: string | null;
};

interface RazorpayOrder {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  bookingCode: string;
}

interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckout {
  open(): void;
  on(event: "payment.failed", handler: (response: { error?: { description?: string } }) => void): void;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  handler(response: RazorpayPaymentResponse): void;
  modal: { ondismiss(): void };
  theme: { color: string };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckout;
  }
}

let checkoutScript: Promise<void> | undefined;

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    const responseText = await response.text();
    if (responseText) {
      try {
        const body = JSON.parse(responseText) as { message?: string; title?: string };
        message = body.message || body.title || message;
      } catch {
        message = responseText;
      }
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function getBookings(): Promise<BookingRecord[]> {
  return request<BookingRecord[]>("/api/v1/bookings");
}

export function getCustomerBookings(email: string, phone: string): Promise<BookingRecord[]> {
  const query = new URLSearchParams({ email, phone });
  return request<BookingRecord[]>(`/api/v1/bookings/mine?${query}`);
}

export function createBooking(input: BookingInput): Promise<BookingRecord> {
  return request<BookingRecord>("/api/v1/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export function updateBooking(id: string, input: BookingInput): Promise<BookingRecord> {
  return request<BookingRecord>(`/api/v1/bookings/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export function deleteBooking(id: string): Promise<void> {
  return request<void>(`/api/v1/bookings/${id}`, { method: "DELETE" });
}

async function loadRazorpayCheckout(): Promise<void> {
  if (window.Razorpay) return;
  checkoutScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
    document.body.appendChild(script);
  });
  await checkoutScript;
}

export async function openBookingCheckout(
  booking: BookingRecord,
  guest: { name: string; email: string; phone: string },
): Promise<BookingRecord> {
  const order = await request<RazorpayOrder>(`/api/v1/bookings/${booking.id}/payment/order`, {
    method: "POST",
  });
  await loadRazorpayCheckout();
  if (!window.Razorpay) throw new Error("Razorpay Checkout did not initialize.");

  return new Promise<BookingRecord>((resolve, reject) => {
    const checkout = new window.Razorpay!({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Reoss Water Resort",
      description: `Booking ${order.bookingCode}`,
      order_id: order.orderId,
      prefill: { name: guest.name, email: guest.email, contact: guest.phone },
      theme: { color: "#0369a1" },
      modal: {
        ondismiss: () => reject(new Error("Checkout was closed. Your booking is saved and payment is still pending.")),
      },
      handler: async (payment) => {
        try {
          const verifiedBooking = await request<BookingRecord>(
            `/api/v1/bookings/${booking.id}/payment/verify`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayPaymentId: payment.razorpay_payment_id,
                razorpayOrderId: payment.razorpay_order_id,
                razorpaySignature: payment.razorpay_signature,
              }),
            },
          );
          resolve(verifiedBooking);
        } catch (error) {
          reject(error);
        }
      },
    });
    checkout.on("payment.failed", (response) => {
      reject(new Error(response.error?.description || "Razorpay payment failed. Your booking is saved and payment is still pending."));
    });
    checkout.open();
  });
}

export interface PaymentReceipt {
  receiptNumber: string;
  bookingId: string;
  bookingCode: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paymentMode: string;
  paymentMethod: string;
  paymentStatus: string;
  bookingStatus: string;
  amount: number;
  currency: string;
  paidAtUtc: string;
  guestName: string;
  email: string;
  phone: string;
  resortName: string;
  roomName: string | null;
  packageName: string | null;
  checkInDate: string;
  checkInTime: string | null;
  checkOutDate: string | null;
  checkOutTime: string | null;
  adults: number;
  children: number;
  childrenUnder5: number;
  children5To12: number;
  extraGuests13Plus: number;
  specialRequests: string | null;
  generatedAtUtc: string;
}

export async function getBookingReceipt(bookingId: string): Promise<PaymentReceipt> {
  return request<PaymentReceipt>(`/api/v1/bookings/${bookingId}/payment/receipt`);
}
