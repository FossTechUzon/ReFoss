using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/bookings")]
public class BookingsController : ControllerBase
{
    private static readonly HashSet<string> DashboardSources =
        ["super-admin-bookings", "super-admin-customer", "customer-web"];

    private readonly AppDbContext _db;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;

    public BookingsController(
        AppDbContext db,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration)
    {
        _db = db;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Booking>>> GetAll(CancellationToken ct)
    {
        var bookings = await _db.Bookings
            .Where(b => !b.IsDeleted)
            .OrderByDescending(b => b.CreatedAtUtc)
            .ToListAsync(ct);
        return Ok(bookings);
    }

    [HttpGet("mine")]
    public async Task<ActionResult<IEnumerable<Booking>>> GetMine(
        [FromQuery] string email,
        [FromQuery] string phone,
        CancellationToken ct)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var normalizedPhone = phone.Trim();
        var bookings = await _db.Bookings
            .Where(b => !b.IsDeleted &&
                        b.Email.ToLower() == normalizedEmail &&
                        b.Phone == normalizedPhone)
            .OrderByDescending(b => b.CreatedAtUtc)
            .ToListAsync(ct);
        return Ok(bookings);
    }

    [HttpPost]
    public async Task<ActionResult<Booking>> Create(
        [FromBody] BookingRequest request,
        CancellationToken ct)
    {
        var validationError = ValidateRequest(request);
        if (validationError is not null) return BadRequest(new { message = validationError });

        var isCustomerBooking = request.SourceDashboard != "super-admin-bookings";
        var booking = new Booking
        {
            BookingCode = GenerateBookingCode(request.SourceDashboard),
            SourceDashboard = request.SourceDashboard,
            SubmittedByName = isCustomerBooking ? request.GuestName.Trim() : request.SubmittedByName.Trim(),
            SubmittedByEmail = isCustomerBooking ? request.Email.Trim() : request.SubmittedByEmail.Trim(),
            CreatedBy = isCustomerBooking ? null : request.CreatedByUserId,
            ResortName = request.ResortName.Trim(),
            RoomId = request.RoomId?.Trim(),
            RoomName = request.RoomName?.Trim(),
            PackageId = request.PackageId?.Trim(),
            PackageName = request.PackageName?.Trim(),
            CheckInDate = request.CheckInDate!.Value,
            CheckInTime = request.CheckInTime?.Trim(),
            CheckOutDate = request.CheckOutDate,
            CheckOutTime = request.CheckOutTime?.Trim(),
            Adults = request.Adults,
            Children = request.Children,
            ChildrenUnder5 = request.ChildrenUnder5,
            Children5To12 = request.Children5To12,
            ExtraGuests13Plus = request.ExtraGuests13Plus,
            GuestName = request.GuestName.Trim(),
            Email = request.Email.Trim(),
            Phone = request.Phone.Trim(),
            WhatsAppNumber = request.WhatsAppNumber?.Trim(),
            Pincode = request.Pincode?.Trim(),
            City = request.City?.Trim(),
            State = request.State?.Trim(),
            Country = request.Country?.Trim(),
            Address = request.Address?.Trim(),
            SpecialRequests = request.SpecialRequests?.Trim(),
            PaymentMode = isCustomerBooking ? "Online" : request.PaymentMode.Trim(),
            PaymentMethod = isCustomerBooking ? "Razorpay" : request.PaymentMethod.Trim(),
            Status = "Pending",
            PaymentStatus = isCustomerBooking ? "Pending" : "NotRequired",
            Amount = isCustomerBooking ? CalculateAmount(request) : 0m,
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync(ct);
        await SendBookingReceiptEmailAsync(booking, ct);
        return CreatedAtAction(nameof(GetAll), new { id = booking.Id }, booking);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<Booking>> Update(
        Guid id,
        [FromBody] BookingRequest request,
        CancellationToken ct)
    {
        var booking = await _db.Bookings
            .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted, ct);
        if (booking is null) return NotFound();

        var validationError = ValidateRequest(request);
        if (validationError is not null) return BadRequest(new { message = validationError });

        booking.ResortName = request.ResortName.Trim();
        booking.CheckInDate = request.CheckInDate!.Value;
        booking.Adults = request.Adults;
        booking.Children = request.Children;
        booking.GuestName = request.GuestName.Trim();
        booking.Email = request.Email.Trim();
        booking.Phone = request.Phone.Trim();
        booking.WhatsAppNumber = request.WhatsAppNumber?.Trim();
        booking.Pincode = request.Pincode?.Trim();
        booking.City = request.City?.Trim();
        booking.State = request.State?.Trim();
        booking.Country = request.Country?.Trim();
        booking.Address = request.Address?.Trim();
        booking.PaymentMode = request.PaymentMode.Trim();
        booking.PaymentMethod = request.PaymentMethod.Trim();
        booking.Status = request.Status.Trim();
        booking.UpdatedAtUtc = DateTime.UtcNow;
        booking.UpdatedBy = request.CreatedByUserId;

        await _db.SaveChangesAsync(ct);
        await SendBookingReceiptEmailAsync(booking, ct);
        return Ok(booking);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var booking = await _db.Bookings
            .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted, ct);
        if (booking is null) return NotFound();

        booking.IsDeleted = true;
        booking.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/payment/order")]
    public async Task<IActionResult> CreatePaymentOrder(Guid id, CancellationToken ct)
    {
        var booking = await _db.Bookings
            .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted, ct);
        if (booking is null) return NotFound();
        if (booking.SourceDashboard == "super-admin-bookings" || booking.Amount <= 0m)
            return BadRequest(new { message = "This booking does not have an online payment to collect." });
        if (booking.PaymentStatus == "Paid") return Conflict(new { message = "This booking has already been paid." });

        var keyId = _configuration["Razorpay:KeyId"];
        var keySecret = _configuration["Razorpay:KeySecret"];
        if (string.IsNullOrWhiteSpace(keyId) || string.IsNullOrWhiteSpace(keySecret))
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { message = "Razorpay is not configured. Set Razorpay:KeyId and Razorpay:KeySecret on the API." });
        }

        var client = _httpClientFactory.CreateClient();
        var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{keyId}:{keySecret}"));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", credentials);
        var amountPaise = decimal.ToInt64(decimal.Round(booking.Amount * 100m, 0, MidpointRounding.AwayFromZero));
        using var response = await client.PostAsJsonAsync(
            "https://api.razorpay.com/v1/orders",
            new { amount = amountPaise, currency = booking.Currency, receipt = booking.BookingCode },
            ct);
        if (!response.IsSuccessStatusCode)
        {
            return StatusCode(StatusCodes.Status502BadGateway,
                new { message = "Razorpay could not create the payment order." });
        }

        using var orderJson = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync(ct), cancellationToken: ct);
        var orderId = orderJson.RootElement.GetProperty("id").GetString();
        if (string.IsNullOrWhiteSpace(orderId))
        {
            return StatusCode(StatusCodes.Status502BadGateway,
                new { message = "Razorpay returned an invalid payment order." });
        }

        booking.RazorpayOrderId = orderId;
        booking.PaymentStatus = "Pending";
        booking.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Ok(new { keyId, orderId, amount = amountPaise, currency = booking.Currency, bookingCode = booking.BookingCode });
    }

    [HttpPost("{id:guid}/payment/verify")]
    public async Task<IActionResult> VerifyPayment(
        Guid id,
        [FromBody] RazorpayVerificationRequest request,
        CancellationToken ct)
    {
        var booking = await _db.Bookings
            .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted, ct);
        if (booking is null) return NotFound();

        var secret = _configuration["Razorpay:KeySecret"];
        if (string.IsNullOrWhiteSpace(secret))
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { message = "Razorpay is not configured on the API." });
        }
        if (booking.RazorpayOrderId is null ||
            !string.Equals(booking.RazorpayOrderId, request.RazorpayOrderId, StringComparison.Ordinal))
        {
            return BadRequest(new { message = "The payment order does not match this booking." });
        }

        var expectedSignature = Convert.ToHexStringLower(
            HMACSHA256.HashData(
                Encoding.UTF8.GetBytes(secret),
                Encoding.UTF8.GetBytes($"{request.RazorpayOrderId}|{request.RazorpayPaymentId}")));
        var expectedBytes = Encoding.ASCII.GetBytes(expectedSignature);
        var receivedBytes = Encoding.ASCII.GetBytes(request.RazorpaySignature);
        if (expectedBytes.Length != receivedBytes.Length ||
            !CryptographicOperations.FixedTimeEquals(expectedBytes, receivedBytes))
        {
            return BadRequest(new { message = "Razorpay payment verification failed." });
        }

        booking.RazorpayPaymentId = request.RazorpayPaymentId;
        booking.PaymentStatus = "Paid";
        booking.Status = "Confirmed";
        booking.UpdatedAtUtc = DateTime.UtcNow;

        var existingInvoice = await _db.BookingInvoices
            .FirstOrDefaultAsync(i => i.BookingId == booking.Id && !i.IsDeleted, ct);
        if (existingInvoice is null)
        {
            _db.BookingInvoices.Add(CreateInvoiceFromBooking(booking));
        }

        await _db.SaveChangesAsync(ct);
        await SendBookingReceiptEmailAsync(booking, ct);
        return Ok(booking);
    }

    private async Task SendBookingReceiptEmailAsync(Booking booking, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(booking.Email)) return;
        var host = _configuration["Smtp:Host"];
        if (string.IsNullOrWhiteSpace(host)) return;

        try
        {
            var port = int.TryParse(_configuration["Smtp:Port"], out var p) ? p : 587;
            var username = _configuration["Smtp:Username"];
            var password = _configuration["Smtp:Password"];
            var fromEmail = _configuration["Smtp:FromEmail"] ?? username ?? "noreply@refoss.app";
            var fromName = _configuration["Smtp:FromName"] ?? "ReFoss Resort";
            var enableSsl = !bool.TryParse(_configuration["Smtp:EnableSsl"], out var ssl) || ssl;

            decimal adultPrice = 2000m, u5Price = 0m, c512Price = 1000m, e13Price = 1500m;
            var pricingRow = await _db.ModuleRecords
                .Where(m => !m.IsDeleted && m.ModuleKey == "guest-pricing")
                .OrderByDescending(m => m.CreatedAtUtc)
                .FirstOrDefaultAsync(ct);
            if (pricingRow is not null)
            {
                using var doc = JsonDocument.Parse(pricingRow.DataJson);
                var root = doc.RootElement;
                if (root.TryGetProperty("adultPrice", out var ap) && ap.TryGetDecimal(out var av)) adultPrice = av;
                if (root.TryGetProperty("childUnder5Price", out var u5) && u5.TryGetDecimal(out var u5v)) u5Price = u5v;
                if (root.TryGetProperty("child5To12Price", out var c5) && c5.TryGetDecimal(out var c5v)) c512Price = c5v;
                if (root.TryGetProperty("extraGuest13PlusPrice", out var e13) && e13.TryGetDecimal(out var e13v)) e13Price = e13v;
            }

            var nights = 1;
            if (booking.CheckOutDate.HasValue)
            {
                var diff = booking.CheckOutDate.Value.DayNumber - booking.CheckInDate.DayNumber;
                if (diff >= 1) nights = diff;
            }

            var adultCost = booking.Adults * adultPrice * nights;
            var u5Cost = booking.ChildrenUnder5 * u5Price * nights;
            var c512Cost = booking.Children5To12 * c512Price * nights;
            var e13Cost = booking.ExtraGuests13Plus * e13Price * nights;
            var subtotal = adultCost + u5Cost + c512Cost + e13Cost;
            var cgst = Math.Round(subtotal * 0.06m);
            var sgst = Math.Round(subtotal * 0.06m);
            var total = booking.Amount > 0 ? booking.Amount : (subtotal + cgst + sgst);

            var html = $@"
                <div style='font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;padding:24px;'>
                  <h2 style='color:#0c4a6e;margin-top:0;'>Booking &amp; Payment Receipt — {booking.BookingCode}</h2>
                  <p>Hi {WebUtility.HtmlEncode(booking.GuestName)}, thank you for booking with {WebUtility.HtmlEncode(booking.ResortName)}.</p>
                  <table style='width:100%;border-collapse:collapse;font-size:14px;margin-top:12px;'>
                    <tr><td><strong>Booking ID:</strong> {booking.BookingCode}</td><td><strong>Status:</strong> {booking.Status}</td></tr>
                    <tr><td><strong>Check-In:</strong> {booking.CheckInDate} {booking.CheckInTime}</td><td><strong>Check-Out:</strong> {booking.CheckOutDate} {booking.CheckOutTime}</td></tr>
                    <tr><td><strong>Phone:</strong> {WebUtility.HtmlEncode(booking.Phone)}</td><td><strong>Payment Status:</strong> {booking.PaymentStatus}</td></tr>
                    <tr><td colspan='2'><strong>Special Requests:</strong> {WebUtility.HtmlEncode(booking.SpecialRequests ?? "None")}</td></tr>
                  </table>
                  <hr style='border:0;border-top:1px solid #e2e8f0;margin:16px 0;' />
                  <table style='width:100%;border-collapse:collapse;font-size:14px;'>
                    <tr><td>Adults ({booking.Adults} × ₹{adultPrice:N0} × {nights}n)</td><td style='text-align:right;'>₹{adultCost:N0}</td></tr>
                    <tr><td>Children &lt; 5 yrs ({booking.ChildrenUnder5} × ₹{u5Price:N0} × {nights}n)</td><td style='text-align:right;'>₹{u5Cost:N0}</td></tr>
                    <tr><td>Children 5–12 yrs ({booking.Children5To12} × ₹{c512Price:N0} × {nights}n)</td><td style='text-align:right;'>₹{c512Cost:N0}</td></tr>
                    <tr><td>Extra Guests 13+ ({booking.ExtraGuests13Plus} × ₹{e13Price:N0} × {nights}n)</td><td style='text-align:right;'>₹{e13Cost:N0}</td></tr>
                    <tr><td>Subtotal</td><td style='text-align:right;'>₹{subtotal:N0}</td></tr>
                    <tr><td>CGST (6%)</td><td style='text-align:right;'>₹{cgst:N0}</td></tr>
                    <tr><td>SGST (6%)</td><td style='text-align:right;'>₹{sgst:N0}</td></tr>
                    <tr style='font-weight:bold;font-size:16px;'><td>Total Amount</td><td style='text-align:right;'>{booking.Currency} {total:N0}</td></tr>
                  </table>
                </div>";

            using var message = new MailMessage
            {
                From = new MailAddress(fromEmail, fromName),
                Subject = $"ReFoss Booking & Payment Receipt — {booking.BookingCode}",
                Body = html,
                IsBodyHtml = true,
            };
            message.To.Add(booking.Email);

            using var smtp = new SmtpClient(host, port) { EnableSsl = enableSsl };
            if (!string.IsNullOrWhiteSpace(username) && !string.IsNullOrWhiteSpace(password))
            {
                smtp.Credentials = new NetworkCredential(username, password);
            }
            await smtp.SendMailAsync(message, ct);
        }
        catch
        {
            // Never fail booking creation/verification if SMTP is not configured or unreachable.
        }
    }

    [HttpGet("invoices")]
    public async Task<ActionResult<IEnumerable<BookingInvoice>>> GetAllInvoices(CancellationToken ct)
    {
        var invoices = await _db.BookingInvoices
            .AsNoTracking()
            .Where(i => !i.IsDeleted)
            .OrderByDescending(i => i.PaidAtUtc)
            .ToListAsync(ct);
        return Ok(invoices);
    }

    [HttpGet("{id:guid}/payment/receipt")]
    public async Task<IActionResult> GetPaymentReceipt(Guid id, CancellationToken ct)
    {
        var booking = await _db.Bookings
            .AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted, ct);
        if (booking is null) return NotFound();

        if (booking.PaymentStatus != "Paid" || string.IsNullOrWhiteSpace(booking.RazorpayPaymentId))
        {
            return Conflict(new { message = "Receipt is available only after payment is verified." });
        }

        var invoice = await _db.BookingInvoices
            .FirstOrDefaultAsync(i => i.BookingId == booking.Id && !i.IsDeleted, ct);
        if (invoice is null)
        {
            invoice = CreateInvoiceFromBooking(booking);
            _db.BookingInvoices.Add(invoice);
            await _db.SaveChangesAsync(ct);
        }

        return Ok(new RazorpayReceiptResponse(
            ReceiptNumber: invoice.ReceiptNumber,
            BookingId: invoice.BookingId,
            BookingCode: invoice.BookingCode,
            RazorpayOrderId: invoice.RazorpayOrderId,
            RazorpayPaymentId: invoice.RazorpayPaymentId,
            PaymentMode: invoice.PaymentMode,
            PaymentMethod: invoice.PaymentMethod,
            PaymentStatus: invoice.PaymentStatus,
            BookingStatus: booking.Status,
            Amount: invoice.Amount,
            Currency: invoice.Currency,
            PaidAtUtc: invoice.PaidAtUtc,
            GuestName: invoice.GuestName,
            Email: invoice.Email,
            Phone: invoice.Phone,
            ResortName: invoice.ResortName,
            RoomName: invoice.RoomName,
            PackageName: invoice.PackageName,
            CheckInDate: booking.CheckInDate,
            CheckInTime: booking.CheckInTime,
            CheckOutDate: booking.CheckOutDate,
            CheckOutTime: booking.CheckOutTime,
            Adults: booking.Adults,
            Children: booking.Children,
            ChildrenUnder5: booking.ChildrenUnder5,
            Children5To12: booking.Children5To12,
            ExtraGuests13Plus: booking.ExtraGuests13Plus,
            SpecialRequests: booking.SpecialRequests,
            GeneratedAtUtc: invoice.CreatedAtUtc));
    }

    private static BookingInvoice CreateInvoiceFromBooking(Booking booking) => new()
    {
        InvoiceNumber = $"INV-{booking.BookingCode}",
        ReceiptNumber = $"RCPT-{booking.BookingCode}",
        BookingId = booking.Id,
        BookingCode = booking.BookingCode,
        RazorpayOrderId = booking.RazorpayOrderId ?? string.Empty,
        RazorpayPaymentId = booking.RazorpayPaymentId ?? string.Empty,
        PaymentMode = booking.PaymentMode,
        PaymentMethod = booking.PaymentMethod,
        PaymentStatus = booking.PaymentStatus,
        Amount = booking.Amount,
        Currency = booking.Currency,
        PaidAtUtc = booking.UpdatedAtUtc ?? DateTime.UtcNow,
        IssuedAtUtc = booking.UpdatedAtUtc ?? DateTime.UtcNow,
        PaymentTransactionId = booking.RazorpayPaymentId ?? string.Empty,
        CustomerName = booking.GuestName,
        CustomerEmail = booking.Email,
        CustomerPhone = booking.Phone,
        GuestName = booking.GuestName,
        Email = booking.Email,
        Phone = booking.Phone,
        ResortName = booking.ResortName,
        RoomName = booking.RoomName,
        PackageName = booking.PackageName,
        CheckInDate = booking.CheckInDate,
        CheckOutDate = booking.CheckOutDate,
        Adults = booking.Adults,
        Children = booking.Children,
    };

    private static string? ValidateRequest(BookingRequest request)
    {
        if (!DashboardSources.Contains(request.SourceDashboard))
            return "Unknown booking dashboard.";
        if (string.IsNullOrWhiteSpace(request.GuestName) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Phone) ||
            string.IsNullOrWhiteSpace(request.ResortName))
            return "Guest name, email, phone, and resort are required.";
        if (request.CheckInDate is null)
            return "A check-in date is required.";
        if (request.Adults < 1 || request.Adults > 20 ||
            request.Children < 0 || request.Children > 20 ||
            request.ChildrenUnder5 < 0 || request.ChildrenUnder5 > 20 ||
            request.Children5To12 < 0 || request.Children5To12 > 20 ||
            request.ExtraGuests13Plus < 0 || request.ExtraGuests13Plus > 20)
            return "Guest counts are outside the allowed range.";
        if (request.SourceDashboard == "super-admin-bookings")
        {
            if (string.IsNullOrWhiteSpace(request.SubmittedByName) ||
                string.IsNullOrWhiteSpace(request.SubmittedByEmail))
                return "The admin user who created this booking is required.";
            if (request.PaymentMode is not ("Online" or "Offline"))
                return "Invalid payment mode.";
            if (request.Status is not ("Pending" or "Confirmed" or "Decline"))
                return "Invalid booking status.";
            return null;
        }

        if (request.CheckOutDate is null || request.CheckOutDate <= request.CheckInDate)
            return "Check-out date must be after check-in date.";
        if (request.CheckOutDate.Value.DayNumber - request.CheckInDate.Value.DayNumber > 30)
            return "A booking cannot be longer than 30 nights.";
        if (request.RoomId is not ("poolside-deluxe" or "lagoon-suite"))
            return "Select a valid room.";
        if (request.PackageId is not ("weekday" or "weekend" or "summer" or "offer"))
            return "Select a valid package.";
        return null;
    }

    private static decimal CalculateAmount(BookingRequest request)
    {
        var roomRate = request.RoomId == "lagoon-suite" ? 8500m : 5500m;
        var multiplier = request.PackageId switch
        {
            "weekend" => 1.15m,
            "summer" or "offer" => 0.9m,
            _ => 1m,
        };
        var nights = request.CheckOutDate!.Value.DayNumber - request.CheckInDate!.Value.DayNumber;
        var roomCharges = decimal.Round(roomRate * multiplier, 0, MidpointRounding.AwayFromZero) * nights;
        var extras = (request.Children5To12 * 1000m + request.ExtraGuests13Plus * 1500m) * nights;
        var subtotal = roomCharges + extras;
        var taxes = decimal.Round(subtotal * 0.06m, 0, MidpointRounding.AwayFromZero) * 2;
        return subtotal + taxes;
    }

    private static string GenerateBookingCode(string sourceDashboard)
    {
        var prefix = sourceDashboard == "super-admin-bookings" ? "BK" : "REOSS";
        return $"{prefix}-{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid():N}"[..34];
    }
}

public sealed class BookingRequest
{
    public string BookingCode { get; set; } = string.Empty;
    public string SourceDashboard { get; set; } = string.Empty;
    public Guid? CreatedByUserId { get; set; }
    public string SubmittedByName { get; set; } = string.Empty;
    public string SubmittedByEmail { get; set; } = string.Empty;
    public string ResortName { get; set; } = string.Empty;
    public string? RoomId { get; set; }
    public string? RoomName { get; set; }
    public string? PackageId { get; set; }
    public string? PackageName { get; set; }
    public DateOnly? CheckInDate { get; set; }
    public string? CheckInTime { get; set; }
    public DateOnly? CheckOutDate { get; set; }
    public string? CheckOutTime { get; set; }
    public int Adults { get; set; } = 2;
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
}

public sealed record RazorpayVerificationRequest(
    string RazorpayPaymentId,
    string RazorpayOrderId,
    string RazorpaySignature);

public sealed record RazorpayReceiptResponse(
    string ReceiptNumber,
    Guid BookingId,
    string BookingCode,
    string RazorpayOrderId,
    string RazorpayPaymentId,
    string PaymentMode,
    string PaymentMethod,
    string PaymentStatus,
    string BookingStatus,
    decimal Amount,
    string Currency,
    DateTime PaidAtUtc,
    string GuestName,
    string Email,
    string Phone,
    string ResortName,
    string? RoomName,
    string? PackageName,
    DateOnly CheckInDate,
    string? CheckInTime,
    DateOnly? CheckOutDate,
    string? CheckOutTime,
    int Adults,
    int Children,
    int ChildrenUnder5,
    int Children5To12,
    int ExtraGuests13Plus,
    string? SpecialRequests,
    DateTime GeneratedAtUtc);
