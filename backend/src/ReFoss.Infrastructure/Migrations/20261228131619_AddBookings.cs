using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ReFoss.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddBookings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF OBJECT_ID(N'[dbo].[Bookings]', N'U') IS NULL
                BEGIN
                    CREATE TABLE [dbo].[Bookings] (
                        [Id] uniqueidentifier NOT NULL,
                        [BookingCode] nvarchar(40) NOT NULL,
                        [SourceDashboard] nvarchar(50) NOT NULL,
                        [SubmittedByName] nvarchar(200) NOT NULL,
                        [SubmittedByEmail] nvarchar(256) NOT NULL,
                        [ResortName] nvarchar(200) NOT NULL,
                        [RoomId] nvarchar(100) NULL,
                        [RoomName] nvarchar(200) NULL,
                        [PackageId] nvarchar(100) NULL,
                        [PackageName] nvarchar(200) NULL,
                        [CheckInDate] date NOT NULL,
                        [CheckInTime] nvarchar(max) NULL,
                        [CheckOutDate] date NULL,
                        [CheckOutTime] nvarchar(max) NULL,
                        [Adults] int NOT NULL,
                        [Children] int NOT NULL,
                        [ChildrenUnder5] int NOT NULL,
                        [Children5To12] int NOT NULL,
                        [ExtraGuests13Plus] int NOT NULL,
                        [GuestName] nvarchar(200) NOT NULL,
                        [Email] nvarchar(256) NOT NULL,
                        [Phone] nvarchar(50) NOT NULL,
                        [WhatsAppNumber] nvarchar(50) NULL,
                        [Pincode] nvarchar(20) NULL,
                        [City] nvarchar(100) NULL,
                        [State] nvarchar(100) NULL,
                        [Country] nvarchar(100) NULL,
                        [Address] nvarchar(1000) NULL,
                        [SpecialRequests] nvarchar(2000) NULL,
                        [PaymentMode] nvarchar(30) NOT NULL,
                        [PaymentMethod] nvarchar(100) NOT NULL,
                        [Status] nvarchar(30) NOT NULL,
                        [PaymentStatus] nvarchar(30) NOT NULL,
                        [Amount] decimal(18,2) NOT NULL,
                        [Currency] nvarchar(3) NOT NULL,
                        [RazorpayOrderId] nvarchar(100) NULL,
                        [RazorpayPaymentId] nvarchar(100) NULL,
                        [CreatedAtUtc] datetime2 NOT NULL,
                        [CreatedBy] uniqueidentifier NULL,
                        [UpdatedAtUtc] datetime2 NULL,
                        [UpdatedBy] uniqueidentifier NULL,
                        [IsDeleted] bit NOT NULL,
                        CONSTRAINT [PK_Bookings] PRIMARY KEY ([Id])
                    );
                END
                ELSE
                BEGIN
                    IF COL_LENGTH(N'dbo.Bookings', N'SourceDashboard') IS NULL
                        ALTER TABLE [dbo].[Bookings] ADD [SourceDashboard] nvarchar(50) NOT NULL
                            CONSTRAINT [DF_Bookings_SourceDashboard] DEFAULT N'legacy';
                    IF COL_LENGTH(N'dbo.Bookings', N'SubmittedByName') IS NULL
                        ALTER TABLE [dbo].[Bookings] ADD [SubmittedByName] nvarchar(200) NOT NULL
                            CONSTRAINT [DF_Bookings_SubmittedByName] DEFAULT N'';
                    IF COL_LENGTH(N'dbo.Bookings', N'SubmittedByEmail') IS NULL
                        ALTER TABLE [dbo].[Bookings] ADD [SubmittedByEmail] nvarchar(256) NOT NULL
                            CONSTRAINT [DF_Bookings_SubmittedByEmail] DEFAULT N'';
                    IF COL_LENGTH(N'dbo.Bookings', N'Currency') IS NULL
                        ALTER TABLE [dbo].[Bookings] ADD [Currency] nvarchar(3) NOT NULL
                            CONSTRAINT [DF_Bookings_Currency] DEFAULT N'INR';
                    IF COL_LENGTH(N'dbo.Bookings', N'RazorpayOrderId') IS NULL
                        ALTER TABLE [dbo].[Bookings] ADD [RazorpayOrderId] nvarchar(100) NULL;
                    IF COL_LENGTH(N'dbo.Bookings', N'RazorpayPaymentId') IS NULL
                        ALTER TABLE [dbo].[Bookings] ADD [RazorpayPaymentId] nvarchar(100) NULL;

                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [RoomId] nvarchar(100) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [RoomName] nvarchar(200) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [PackageId] nvarchar(100) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [PackageName] nvarchar(200) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [CheckInTime] nvarchar(max) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [CheckOutTime] nvarchar(max) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [WhatsAppNumber] nvarchar(50) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [Pincode] nvarchar(20) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [City] nvarchar(100) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [State] nvarchar(100) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [Country] nvarchar(100) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [Address] nvarchar(1000) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [SpecialRequests] nvarchar(2000) NULL;
                    ALTER TABLE [dbo].[Bookings] ALTER COLUMN [Amount] decimal(18,2) NOT NULL;
                END;
                """);

            migrationBuilder.Sql(
                """
                UPDATE [dbo].[Bookings]
                SET [SubmittedByName] = [GuestName], [SubmittedByEmail] = [Email]
                WHERE [SourceDashboard] = N'legacy';
                """);

            migrationBuilder.Sql(
                """
                IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE [name] = N'IX_Bookings_BookingCode' AND [object_id] = OBJECT_ID(N'dbo.Bookings'))
                    CREATE UNIQUE INDEX [IX_Bookings_BookingCode] ON [dbo].[Bookings] ([BookingCode]);
                IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE [name] = N'IX_Bookings_Email_Phone' AND [object_id] = OBJECT_ID(N'dbo.Bookings'))
                    CREATE INDEX [IX_Bookings_Email_Phone] ON [dbo].[Bookings] ([Email], [Phone]);
                IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE [name] = N'IX_Bookings_SourceDashboard' AND [object_id] = OBJECT_ID(N'dbo.Bookings'))
                    CREATE INDEX [IX_Bookings_SourceDashboard] ON [dbo].[Bookings] ([SourceDashboard]);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // The table may predate this migration; retaining it avoids deleting existing bookings.
        }
    }
}
