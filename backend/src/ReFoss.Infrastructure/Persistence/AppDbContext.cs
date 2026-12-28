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
    }
}
