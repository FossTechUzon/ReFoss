using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;

namespace ReFoss.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<PlatformUser> PlatformUsers => Set<PlatformUser>();
    public DbSet<ResortType> ResortTypes => Set<ResortType>();
    public DbSet<PaymentMethod> PaymentMethods => Set<PaymentMethod>();
    public DbSet<Tenure> Tenures => Set<Tenure>();
    public DbSet<FoodType> FoodTypes => Set<FoodType>();
    public DbSet<ServiceCategory> ServiceCategories => Set<ServiceCategory>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<ModuleRecord> ModuleRecords => Set<ModuleRecord>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingInvoice> BookingInvoices => Set<BookingInvoice>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<PlatformUser>(entity =>
        {
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Name).HasMaxLength(200).IsRequired();
            entity.Property(u => u.Email).HasMaxLength(256).IsRequired();
            entity.Property(u => u.Password).HasMaxLength(500).IsRequired();
            entity.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<ResortType>(entity =>
        {
            entity.HasKey(r => r.Id);
            entity.Property(r => r.Name).HasMaxLength(200).IsRequired();
            entity.Property(r => r.Code).HasMaxLength(50);
            entity.Property(r => r.Description).HasMaxLength(1000);
        });

        modelBuilder.Entity<PaymentMethod>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Name).HasMaxLength(200).IsRequired();
            entity.Property(p => p.Code).HasMaxLength(50);
        });

        modelBuilder.Entity<Tenure>(entity =>
        {
            entity.HasKey(t => t.Id);
            entity.Property(t => t.Name).HasMaxLength(200).IsRequired();
        });

        modelBuilder.Entity<FoodType>(entity =>
        {
            entity.HasKey(f => f.Id);
            entity.Property(f => f.Name).HasMaxLength(200).IsRequired();
            entity.Property(f => f.Code).HasMaxLength(50);
        });

        modelBuilder.Entity<ServiceCategory>(entity =>
        {
            entity.HasKey(s => s.Id);
            entity.Property(s => s.Name).HasMaxLength(200).IsRequired();
            entity.Property(s => s.Slug).HasMaxLength(200);
            entity.Property(s => s.Description).HasMaxLength(1000);
        });

        modelBuilder.Entity<Department>(entity =>
        {
            entity.HasKey(d => d.Id);
            entity.Property(d => d.Name).HasMaxLength(200).IsRequired();
            entity.Property(d => d.Code).HasMaxLength(50);
        });

        modelBuilder.Entity<ModuleRecord>(entity =>
        {
            entity.HasKey(m => m.Id);
            entity.Property(m => m.ModuleKey).HasMaxLength(100).IsRequired();
            entity.HasIndex(m => m.ModuleKey);
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasKey(b => b.Id);
            entity.Property(b => b.BookingCode).HasMaxLength(40).IsRequired();
            entity.HasIndex(b => b.BookingCode).IsUnique();
            entity.Property(b => b.SourceDashboard).HasMaxLength(50).IsRequired();
            entity.Property(b => b.SubmittedByName).HasMaxLength(200).IsRequired();
            entity.Property(b => b.SubmittedByEmail).HasMaxLength(256).IsRequired();
            entity.Property(b => b.ResortName).HasMaxLength(200).IsRequired();
            entity.Property(b => b.RoomId).HasMaxLength(100);
            entity.Property(b => b.RoomName).HasMaxLength(200);
            entity.Property(b => b.PackageId).HasMaxLength(100);
            entity.Property(b => b.PackageName).HasMaxLength(200);
            entity.Property(b => b.GuestName).HasMaxLength(200).IsRequired();
            entity.Property(b => b.Email).HasMaxLength(256).IsRequired();
            entity.Property(b => b.Phone).HasMaxLength(50).IsRequired();
            entity.Property(b => b.WhatsAppNumber).HasMaxLength(50);
            entity.Property(b => b.Pincode).HasMaxLength(20);
            entity.Property(b => b.City).HasMaxLength(100);
            entity.Property(b => b.State).HasMaxLength(100);
            entity.Property(b => b.Country).HasMaxLength(100);
            entity.Property(b => b.Address).HasMaxLength(1000);
            entity.Property(b => b.SpecialRequests).HasMaxLength(2000);
            entity.Property(b => b.PaymentMode).HasMaxLength(30).IsRequired();
            entity.Property(b => b.PaymentMethod).HasMaxLength(100).IsRequired();
            entity.Property(b => b.Status).HasMaxLength(30).IsRequired();
            entity.Property(b => b.PaymentStatus).HasMaxLength(30).IsRequired();
            entity.Property(b => b.Amount).HasColumnType("decimal(18,2)");
            entity.Property(b => b.Currency).HasMaxLength(3).IsRequired();
            entity.Property(b => b.RazorpayOrderId).HasMaxLength(100);
            entity.Property(b => b.RazorpayPaymentId).HasMaxLength(100);
            entity.HasIndex(b => new { b.Email, b.Phone });
            entity.HasIndex(b => b.SourceDashboard);
        });

        modelBuilder.Entity<BookingInvoice>(entity =>
        {
            entity.HasKey(i => i.Id);
            entity.Property(i => i.InvoiceNumber).HasMaxLength(60).IsRequired();
            entity.Property(i => i.ReceiptNumber).HasMaxLength(60).IsRequired();
            entity.HasIndex(i => i.InvoiceNumber).IsUnique();
            entity.HasIndex(i => i.BookingId).IsUnique();
            entity.Property(i => i.BookingCode).HasMaxLength(40).IsRequired();
            entity.Property(i => i.RazorpayOrderId).HasMaxLength(100).IsRequired();
            entity.Property(i => i.RazorpayPaymentId).HasMaxLength(100).IsRequired();
            entity.Property(i => i.PaymentMode).HasMaxLength(30).IsRequired();
            entity.Property(i => i.PaymentMethod).HasMaxLength(100).IsRequired();
            entity.Property(i => i.PaymentStatus).HasMaxLength(30).IsRequired();
            entity.Property(i => i.Amount).HasColumnType("decimal(18,2)");
            entity.Property(i => i.Currency).HasMaxLength(3).IsRequired();
            entity.Property(i => i.PaymentTransactionId).HasMaxLength(100).IsRequired();
            entity.Property(i => i.CustomerName).HasMaxLength(200).IsRequired();
            entity.Property(i => i.CustomerEmail).HasMaxLength(256).IsRequired();
            entity.Property(i => i.CustomerPhone).HasMaxLength(50).IsRequired();
            entity.Property(i => i.GuestName).HasMaxLength(200).IsRequired();
            entity.Property(i => i.Email).HasMaxLength(256).IsRequired();
            entity.Property(i => i.Phone).HasMaxLength(50).IsRequired();
            entity.Property(i => i.ResortName).HasMaxLength(200).IsRequired();
            entity.Property(i => i.RoomName).HasMaxLength(200);
            entity.Property(i => i.PackageName).HasMaxLength(200);
            entity.HasOne(i => i.Booking)
                .WithMany()
                .HasForeignKey(i => i.BookingId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
