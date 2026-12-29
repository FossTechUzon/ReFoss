using ReFoss.Domain.Common;

namespace ReFoss.Domain.Entities;

public class Booking : BaseEntity
{
    public string BookingCode { get; set; } = string.Empty;
    public string SourceDashboard { get; set; } = string.Empty;
    public string SubmittedByName { get; set; } = string.Empty;
    public string SubmittedByEmail { get; set; } = string.Empty;
    public string ResortName { get; set; } = string.Empty;
    public string? RoomId { get; set; }
    public string? RoomName { get; set; }
    public string? PackageId { get; set; }
    public string? PackageName { get; set; }
    public DateOnly CheckInDate { get; set; }
    public string? CheckInTime { get; set; }
    public DateOnly? CheckOutDate { get; set; }
    public string? CheckOutTime { get; set; }
    public int Adults { get; set; }
    public int Children { get; set; }
    public int ChildrenUnder5 { get; set; }
    public int Children5To12 { get; set; }
    public int ExtraGuests13Plus { get; set; }
    public string GuestName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? WhatsAppNumber { get; set; }
    public string? Pincode { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? Country { get; set; }
    public string? Address { get; set; }
    public string? SpecialRequests { get; set; }
    public string PaymentMode { get; set; } = "Online";
    public string PaymentMethod { get; set; } = "Razorpay";
    public string Status { get; set; } = "Pending";
    public string PaymentStatus { get; set; } = "Pending";
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public string? RazorpayOrderId { get; set; }
    public string? RazorpayPaymentId { get; set; }
}
