using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ReFoss.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingInvoices : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF OBJECT_ID(N'[BookingInvoices]', N'U') IS NULL
BEGIN
    CREATE TABLE [BookingInvoices] (
        [Id] uniqueidentifier NOT NULL,
        [InvoiceNumber] nvarchar(60) NOT NULL,
        [ReceiptNumber] nvarchar(60) NOT NULL,
        [BookingId] uniqueidentifier NOT NULL,
        [BookingCode] nvarchar(40) NOT NULL,
        [RazorpayOrderId] nvarchar(100) NOT NULL,
        [RazorpayPaymentId] nvarchar(100) NOT NULL,
        [PaymentMode] nvarchar(30) NOT NULL,
        [PaymentMethod] nvarchar(100) NOT NULL,
        [PaymentStatus] nvarchar(30) NOT NULL,
        [Amount] decimal(18,2) NOT NULL,
        [Currency] nvarchar(3) NOT NULL,
        [PaidAtUtc] datetime2 NOT NULL,
        [GuestName] nvarchar(200) NOT NULL,
        [Email] nvarchar(256) NOT NULL,
        [Phone] nvarchar(50) NOT NULL,
        [ResortName] nvarchar(200) NOT NULL,
        [RoomName] nvarchar(200) NULL,
        [PackageName] nvarchar(200) NULL,
        [CheckInDate] date NOT NULL,
        [CheckOutDate] date NULL,
        [Adults] int NOT NULL,
        [Children] int NOT NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [CreatedBy] uniqueidentifier NULL,
        [UpdatedAtUtc] datetime2 NULL,
        [UpdatedBy] uniqueidentifier NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_BookingInvoices] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BookingInvoices_Bookings_BookingId] FOREIGN KEY ([BookingId]) REFERENCES [Bookings] ([Id]) ON DELETE CASCADE
    );
END
ELSE
BEGIN
    IF COL_LENGTH(N'[BookingInvoices]', N'InvoiceNumber') IS NULL
        ALTER TABLE [BookingInvoices] ADD [InvoiceNumber] nvarchar(60) NOT NULL CONSTRAINT [DF_BookingInvoices_InvoiceNumber] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'ReceiptNumber') IS NULL
        ALTER TABLE [BookingInvoices] ADD [ReceiptNumber] nvarchar(60) NOT NULL CONSTRAINT [DF_BookingInvoices_ReceiptNumber] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'BookingId') IS NULL
        ALTER TABLE [BookingInvoices] ADD [BookingId] uniqueidentifier NOT NULL CONSTRAINT [DF_BookingInvoices_BookingId] DEFAULT '00000000-0000-0000-0000-000000000000';
    IF COL_LENGTH(N'[BookingInvoices]', N'BookingCode') IS NULL
        ALTER TABLE [BookingInvoices] ADD [BookingCode] nvarchar(40) NOT NULL CONSTRAINT [DF_BookingInvoices_BookingCode] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'RazorpayOrderId') IS NULL
        ALTER TABLE [BookingInvoices] ADD [RazorpayOrderId] nvarchar(100) NOT NULL CONSTRAINT [DF_BookingInvoices_RazorpayOrderId] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'RazorpayPaymentId') IS NULL
        ALTER TABLE [BookingInvoices] ADD [RazorpayPaymentId] nvarchar(100) NOT NULL CONSTRAINT [DF_BookingInvoices_RazorpayPaymentId] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'PaymentMode') IS NULL
        ALTER TABLE [BookingInvoices] ADD [PaymentMode] nvarchar(30) NOT NULL CONSTRAINT [DF_BookingInvoices_PaymentMode] DEFAULT N'Online';
    IF COL_LENGTH(N'[BookingInvoices]', N'PaymentMethod') IS NULL
        ALTER TABLE [BookingInvoices] ADD [PaymentMethod] nvarchar(100) NOT NULL CONSTRAINT [DF_BookingInvoices_PaymentMethod] DEFAULT N'Razorpay';
    IF COL_LENGTH(N'[BookingInvoices]', N'PaymentStatus') IS NULL
        ALTER TABLE [BookingInvoices] ADD [PaymentStatus] nvarchar(30) NOT NULL CONSTRAINT [DF_BookingInvoices_PaymentStatus] DEFAULT N'Paid';
    IF COL_LENGTH(N'[BookingInvoices]', N'Amount') IS NULL
        ALTER TABLE [BookingInvoices] ADD [Amount] decimal(18,2) NOT NULL CONSTRAINT [DF_BookingInvoices_Amount] DEFAULT 0;
    IF COL_LENGTH(N'[BookingInvoices]', N'Currency') IS NULL
        ALTER TABLE [BookingInvoices] ADD [Currency] nvarchar(3) NOT NULL CONSTRAINT [DF_BookingInvoices_Currency] DEFAULT N'INR';
    IF COL_LENGTH(N'[BookingInvoices]', N'PaidAtUtc') IS NULL
        ALTER TABLE [BookingInvoices] ADD [PaidAtUtc] datetime2 NOT NULL CONSTRAINT [DF_BookingInvoices_PaidAtUtc] DEFAULT SYSUTCDATETIME();
    IF COL_LENGTH(N'[BookingInvoices]', N'GuestName') IS NULL
        ALTER TABLE [BookingInvoices] ADD [GuestName] nvarchar(200) NOT NULL CONSTRAINT [DF_BookingInvoices_GuestName] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'Email') IS NULL
        ALTER TABLE [BookingInvoices] ADD [Email] nvarchar(256) NOT NULL CONSTRAINT [DF_BookingInvoices_Email] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'Phone') IS NULL
        ALTER TABLE [BookingInvoices] ADD [Phone] nvarchar(50) NOT NULL CONSTRAINT [DF_BookingInvoices_Phone] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'ResortName') IS NULL
        ALTER TABLE [BookingInvoices] ADD [ResortName] nvarchar(200) NOT NULL CONSTRAINT [DF_BookingInvoices_ResortName] DEFAULT N'';
    IF COL_LENGTH(N'[BookingInvoices]', N'RoomName') IS NULL
        ALTER TABLE [BookingInvoices] ADD [RoomName] nvarchar(200) NULL;
    IF COL_LENGTH(N'[BookingInvoices]', N'PackageName') IS NULL
        ALTER TABLE [BookingInvoices] ADD [PackageName] nvarchar(200) NULL;
    IF COL_LENGTH(N'[BookingInvoices]', N'CheckInDate') IS NULL
        ALTER TABLE [BookingInvoices] ADD [CheckInDate] date NOT NULL CONSTRAINT [DF_BookingInvoices_CheckInDate] DEFAULT CAST(SYSUTCDATETIME() AS date);
    IF COL_LENGTH(N'[BookingInvoices]', N'CheckOutDate') IS NULL
        ALTER TABLE [BookingInvoices] ADD [CheckOutDate] date NULL;
    IF COL_LENGTH(N'[BookingInvoices]', N'Adults') IS NULL
        ALTER TABLE [BookingInvoices] ADD [Adults] int NOT NULL CONSTRAINT [DF_BookingInvoices_Adults] DEFAULT 0;
    IF COL_LENGTH(N'[BookingInvoices]', N'Children') IS NULL
        ALTER TABLE [BookingInvoices] ADD [Children] int NOT NULL CONSTRAINT [DF_BookingInvoices_Children] DEFAULT 0;
    IF COL_LENGTH(N'[BookingInvoices]', N'CreatedAtUtc') IS NULL
        ALTER TABLE [BookingInvoices] ADD [CreatedAtUtc] datetime2 NOT NULL CONSTRAINT [DF_BookingInvoices_CreatedAtUtc] DEFAULT SYSUTCDATETIME();
    IF COL_LENGTH(N'[BookingInvoices]', N'CreatedBy') IS NULL
        ALTER TABLE [BookingInvoices] ADD [CreatedBy] uniqueidentifier NULL;
    IF COL_LENGTH(N'[BookingInvoices]', N'UpdatedAtUtc') IS NULL
        ALTER TABLE [BookingInvoices] ADD [UpdatedAtUtc] datetime2 NULL;
    IF COL_LENGTH(N'[BookingInvoices]', N'UpdatedBy') IS NULL
        ALTER TABLE [BookingInvoices] ADD [UpdatedBy] uniqueidentifier NULL;
    IF COL_LENGTH(N'[BookingInvoices]', N'IsDeleted') IS NULL
        ALTER TABLE [BookingInvoices] ADD [IsDeleted] bit NOT NULL CONSTRAINT [DF_BookingInvoices_IsDeleted] DEFAULT 0;
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_BookingInvoices_BookingId' AND object_id = OBJECT_ID(N'[BookingInvoices]'))
    CREATE UNIQUE INDEX [IX_BookingInvoices_BookingId] ON [BookingInvoices] ([BookingId]);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_BookingInvoices_InvoiceNumber' AND object_id = OBJECT_ID(N'[BookingInvoices]'))
    CREATE UNIQUE INDEX [IX_BookingInvoices_InvoiceNumber] ON [BookingInvoices] ([InvoiceNumber]);
");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BookingInvoices");
        }
    }
}
