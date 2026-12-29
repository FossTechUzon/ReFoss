using ReFoss.Domain.Common;

namespace ReFoss.Domain.Entities;

public class BookingInvoice : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public string ReceiptNumber { get; set; } = string.Empty;
    public Guid BookingId { get; set; }
    public Booking? Booking { get; set; }
    public string BookingCode { get; set; } = string.Empty;
    public string RazorpayOrderId { get; set; } = string.Empty;
    public string RazorpayPaymentId { get; set; } = string.Empty;
    public string PaymentMode { get; set; } = "Online";
    public string PaymentMethod { get; set; } = "Razorpay";
    public string PaymentStatus { get; set; } = "Paid";
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public DateTime PaidAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime IssuedAtUtc { get; set; } = DateTime.UtcNow;
    public string PaymentTransactionId { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string GuestName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string ResortName { get; set; } = string.Empty;
    public string? RoomName { get; set; }
    public string? PackageName { get; set; }
    public DateOnly CheckInDate { get; set; }
    public DateOnly? CheckOutDate { get; set; }
    public int Adults { get; set; }
    public int Children { get; set; }
}
