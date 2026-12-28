-- ReFoss Initial Seed Data Script (Idempotent)
-- Inserts initial lookup data and role-based users into SQL Server.

-- 1. ResortTypes
IF NOT EXISTS (SELECT 1 FROM [ResortTypes] WHERE [Name] = 'Beach Resort' AND [IsDeleted] = 0)
    INSERT INTO [ResortTypes] ([Id], [Name], [Code], [Description], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Beach Resort', 'BEACH', 'Coastal and beachfront luxury resorts', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [ResortTypes] WHERE [Name] = 'Hill Station' AND [IsDeleted] = 0)
    INSERT INTO [ResortTypes] ([Id], [Name], [Code], [Description], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Hill Station', 'HILL', 'Mountain and scenic valley retreats', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [ResortTypes] WHERE [Name] = 'Eco Glamping' AND [IsDeleted] = 0)
    INSERT INTO [ResortTypes] ([Id], [Name], [Code], [Description], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Eco Glamping', 'GLAMP', 'Luxury tented nature and jungle stays', 1, GETUTCDATE(), 0);

-- 2. PaymentMethods
IF NOT EXISTS (SELECT 1 FROM [PaymentMethods] WHERE [Name] = 'UPI' AND [IsDeleted] = 0)
    INSERT INTO [PaymentMethods] ([Id], [Name], [Code], [IsOnline], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'UPI', 'UPI', 1, 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [PaymentMethods] WHERE [Name] = 'Credit / Debit Card' AND [IsDeleted] = 0)
    INSERT INTO [PaymentMethods] ([Id], [Name], [Code], [IsOnline], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Credit / Debit Card', 'CARD', 1, 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [PaymentMethods] WHERE [Name] = 'Cash' AND [IsDeleted] = 0)
    INSERT INTO [PaymentMethods] ([Id], [Name], [Code], [IsOnline], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Cash', 'CASH', 0, 1, GETUTCDATE(), 0);

-- 3. Tenures (Billing Cycles)
IF NOT EXISTS (SELECT 1 FROM [Tenures] WHERE [Name] = 'Monthly' AND [IsDeleted] = 0)
    INSERT INTO [Tenures] ([Id], [Name], [Months], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Monthly', 1, 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [Tenures] WHERE [Name] = 'Quarterly' AND [IsDeleted] = 0)
    INSERT INTO [Tenures] ([Id], [Name], [Months], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Quarterly', 3, 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [Tenures] WHERE [Name] = 'Yearly' AND [IsDeleted] = 0)
    INSERT INTO [Tenures] ([Id], [Name], [Months], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Yearly', 12, 1, GETUTCDATE(), 0);

-- 4. FoodTypes
IF NOT EXISTS (SELECT 1 FROM [FoodTypes] WHERE [Name] = 'Veg' AND [IsDeleted] = 0)
    INSERT INTO [FoodTypes] ([Id], [Name], [Code], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Veg', 'VEG', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [FoodTypes] WHERE [Name] = 'Non-Veg' AND [IsDeleted] = 0)
    INSERT INTO [FoodTypes] ([Id], [Name], [Code], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Non-Veg', 'NONVEG', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [FoodTypes] WHERE [Name] = 'Jain' AND [IsDeleted] = 0)
    INSERT INTO [FoodTypes] ([Id], [Name], [Code], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Jain', 'JAIN', 1, GETUTCDATE(), 0);

-- 5. ServiceCategories
IF NOT EXISTS (SELECT 1 FROM [ServiceCategories] WHERE [Name] = 'Spa & Wellness' AND [IsDeleted] = 0)
    INSERT INTO [ServiceCategories] ([Id], [Name], [Slug], [Description], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Spa & Wellness', 'spa-wellness', 'Massages, sauna, and wellness therapies', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [ServiceCategories] WHERE [Name] = 'Adventure Sports' AND [IsDeleted] = 0)
    INSERT INTO [ServiceCategories] ([Id], [Name], [Slug], [Description], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Adventure Sports', 'adventure-sports', 'Zip-lining, wall climbing, archery, and treks', 1, GETUTCDATE(), 0);

-- 6. Departments
IF NOT EXISTS (SELECT 1 FROM [Departments] WHERE [Name] = 'Front Office' AND [IsDeleted] = 0)
    INSERT INTO [Departments] ([Id], [Name], [Code], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Front Office', 'FO', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [Departments] WHERE [Name] = 'Housekeeping' AND [IsDeleted] = 0)
    INSERT INTO [Departments] ([Id], [Name], [Code], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Housekeeping', 'HK', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [Departments] WHERE [Name] = 'Food & Beverage' AND [IsDeleted] = 0)
    INSERT INTO [Departments] ([Id], [Name], [Code], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'Food & Beverage', 'FB', 1, GETUTCDATE(), 0);

-- 7. PlatformUsers (Role-Based Accounts)
IF NOT EXISTS (SELECT 1 FROM [PlatformUsers] WHERE [Email] = 'superadmindashboard@refoss.app' AND [IsDeleted] = 0)
    INSERT INTO [PlatformUsers] ([Id], [Name], [Email], [Password], [Role], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'SuperAdminDashboard', 'superadmindashboard@refoss.app', 'superadmindashboard@12345', 'SuperAdmin', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [PlatformUsers] WHERE [Email] = 'admindashboard@refoss.app' AND [IsDeleted] = 0)
    INSERT INTO [PlatformUsers] ([Id], [Name], [Email], [Password], [Role], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'AdminDashboard', 'admindashboard@refoss.app', 'admindashboard@12345', 'ResortAdmin', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [PlatformUsers] WHERE [Email] = 'employeedashboard@refoss.app' AND [IsDeleted] = 0)
    INSERT INTO [PlatformUsers] ([Id], [Name], [Email], [Password], [Role], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'EmployeeDashboard', 'employeedashboard@refoss.app', 'employeedashboard@12345', 'BranchManager', 1, GETUTCDATE(), 0);

IF NOT EXISTS (SELECT 1 FROM [PlatformUsers] WHERE [Email] = 'customerdashboard@refoss.app' AND [IsDeleted] = 0)
    INSERT INTO [PlatformUsers] ([Id], [Name], [Email], [Password], [Role], [IsActive], [CreatedAtUtc], [IsDeleted])
    VALUES (NEWID(), 'CustomerDashboard', 'customerdashboard@refoss.app', 'customerdashboard@12345', 'Customer', 1, GETUTCDATE(), 0);
