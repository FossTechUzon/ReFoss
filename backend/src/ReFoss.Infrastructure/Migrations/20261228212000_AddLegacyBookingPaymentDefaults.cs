using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using ReFoss.Infrastructure.Persistence;

#nullable disable

namespace ReFoss.Infrastructure.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261228212000_AddLegacyBookingPaymentDefaults")]
public partial class AddLegacyBookingPaymentDefaults : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(
            """
            IF OBJECT_ID(N'dbo.Bookings', N'U') IS NOT NULL
               AND COL_LENGTH(N'dbo.Bookings', N'PaymentLinkId') IS NOT NULL
               AND NOT EXISTS (
                   SELECT 1
                   FROM sys.default_constraints dc
                   JOIN sys.columns c
                     ON c.object_id = dc.parent_object_id
                    AND c.column_id = dc.parent_column_id
                   WHERE dc.parent_object_id = OBJECT_ID(N'dbo.Bookings')
                     AND c.name = N'PaymentLinkId'
               )
            BEGIN
                ALTER TABLE dbo.Bookings
                    ADD CONSTRAINT DF_Bookings_PaymentLinkId DEFAULT N'' FOR PaymentLinkId;
            END;

            IF OBJECT_ID(N'dbo.Bookings', N'U') IS NOT NULL
               AND COL_LENGTH(N'dbo.Bookings', N'PaymentUrl') IS NOT NULL
               AND NOT EXISTS (
                   SELECT 1
                   FROM sys.default_constraints dc
                   JOIN sys.columns c
                     ON c.object_id = dc.parent_object_id
                    AND c.column_id = dc.parent_column_id
                   WHERE dc.parent_object_id = OBJECT_ID(N'dbo.Bookings')
                     AND c.name = N'PaymentUrl'
               )
            BEGIN
                ALTER TABLE dbo.Bookings
                    ADD CONSTRAINT DF_Bookings_PaymentUrl DEFAULT N'' FOR PaymentUrl;
            END;
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(
            """
            IF OBJECT_ID(N'dbo.Bookings', N'U') IS NOT NULL
               AND EXISTS (
                   SELECT 1
                   FROM sys.default_constraints
                   WHERE parent_object_id = OBJECT_ID(N'dbo.Bookings')
                     AND name = N'DF_Bookings_PaymentLinkId'
               )
                ALTER TABLE dbo.Bookings DROP CONSTRAINT DF_Bookings_PaymentLinkId;

            IF OBJECT_ID(N'dbo.Bookings', N'U') IS NOT NULL
               AND EXISTS (
                   SELECT 1
                   FROM sys.default_constraints
                   WHERE parent_object_id = OBJECT_ID(N'dbo.Bookings')
                     AND name = N'DF_Bookings_PaymentUrl'
               )
                ALTER TABLE dbo.Bookings DROP CONSTRAINT DF_Bookings_PaymentUrl;
            """);
    }
}
