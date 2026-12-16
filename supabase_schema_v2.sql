-- =====================================================================
-- BROWN BY BHUMIKA - SUPABASE SCHEMA & RLS (v2 - for new client-owned project)
-- =====================================================================
-- Full schema for a FRESH Supabase project. Paste this whole file into
-- Project > SQL Editor > New query, and run it once.
--
-- What changed vs the original supabase_schema.sql:
--   - profiles.id now correctly references auth.users(id) (was missing
--     live, which is how a stray profile row could outlive its auth user)
--   - Adds the 6 tables that were added after the original file was
--     written (cash_registers, cash_register_transactions, packages,
--     client_packages, leads_enquiries, service_recipes) with the same
--     admin-gated RLS pattern as the rest, instead of the "allow public"
--     policies they'd drifted to on the live project
--   - No seed/dummy data - this is a clean slate
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================================
-- TABLES
-- =====================================================================

-- Staff & Admin Profiles (linked 1:1 to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('admin', 'staff')) DEFAULT 'staff',
    role_title TEXT NOT NULL DEFAULT 'Stylist',
    avatar_url TEXT,
    commission_rate NUMERIC(5,2) DEFAULT 10.00,
    specialties TEXT[] DEFAULT ARRAY['Hair Architecture']::TEXT[],
    shift_start TIME DEFAULT '10:00:00',
    shift_end TIME DEFAULT '20:00:00',
    working_days TEXT[] DEFAULT ARRAY['Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']::TEXT[],
    bio TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients Directory (CRM & Phonebook)
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    gender TEXT CHECK (gender IN ('female', 'male', 'unisex')) DEFAULT 'female',
    notes TEXT,
    allergies TEXT,
    total_visits INT DEFAULT 0,
    total_spend NUMERIC(10,2) DEFAULT 0.00,
    last_visit_at TIMESTAMPTZ,
    tags TEXT[] DEFAULT ARRAY['General']::TEXT[],
    loyalty_points INT DEFAULT 0,
    wallet_balance NUMERIC(10,2) DEFAULT 0.00,
    membership_tier TEXT DEFAULT 'Classic Club',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON public.clients(phone);

-- Rate Card & Services Catalog
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT,
    duration_mins INT NOT NULL DEFAULT 45,
    price NUMERIC(10,2) NOT NULL,
    gst_rate NUMERIC(5,2) DEFAULT 18.00,
    description TEXT,
    is_popular BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category);

-- Appointments & Bookings
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_number TEXT UNIQUE NOT NULL,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    staff_name TEXT,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_mins INT DEFAULT 60,
    service_ids UUID[] DEFAULT ARRAY[]::UUID[],
    service_names TEXT[] DEFAULT ARRAY[]::TEXT[],
    total_estimated_amount NUMERIC(10,2) DEFAULT 0.00,
    status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'in_chair', 'completed', 'cancelled', 'no_show')) DEFAULT 'confirmed',
    source TEXT DEFAULT 'walk_in',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_client ON public.appointments(client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_staff ON public.appointments(staff_id);

-- POS Invoices & Billing
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number TEXT UNIQUE NOT NULL,
    appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(10,2) DEFAULT 0.00,
    discount_code TEXT,
    tax_amount NUMERIC(10,2) DEFAULT 0.00,
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'cash', 'card', 'split')) DEFAULT 'upi',
    split_details JSONB,
    status TEXT NOT NULL CHECK (status IN ('draft', 'paid', 'refunded')) DEFAULT 'paid',
    whatsapp_receipt_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON public.invoices(created_at);

-- Invoice Line Items
CREATE TABLE IF NOT EXISTS public.invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    type TEXT CHECK (type IN ('service', 'retail_product')) DEFAULT 'service',
    item_id UUID,
    item_name TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price NUMERIC(10,2) NOT NULL,
    total_price NUMERIC(10,2) NOT NULL,
    staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory (Backbar Salon Use vs Retail Shelf)
CREATE TABLE IF NOT EXISTS public.inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('backbar_salon_use', 'retail_shelf', 'dual_use')) DEFAULT 'backbar_salon_use',
    unit_of_measure TEXT NOT NULL DEFAULT 'bottles',
    current_stock NUMERIC(10,2) NOT NULL DEFAULT 0,
    min_threshold_warning NUMERIC(10,2) NOT NULL DEFAULT 5,
    cost_per_unit NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    retail_price NUMERIC(10,2) DEFAULT 0.00,
    supplier_name TEXT,
    supplier_phone TEXT,
    last_restocked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Stock Movement & Consumption Logs
CREATE TABLE IF NOT EXISTS public.inventory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
    change_quantity NUMERIC(10,2) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('consumption_service', 'retail_sale', 'purchase_restock', 'damage_waste', 'audit_adjustment')),
    reference_appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
    reference_invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
    notes TEXT,
    logged_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Recipes: how much of each inventory item a service consumes
CREATE TABLE IF NOT EXISTS public.service_recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    inventory_item_id UUID REFERENCES public.inventory_items(id) ON DELETE CASCADE,
    inventory_item_name TEXT NOT NULL,
    quantity_consumed NUMERIC(10,2) NOT NULL,
    unit_of_measure TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Marketing Campaigns & WhatsApp Logs
CREATE TABLE IF NOT EXISTS public.marketing_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_name TEXT NOT NULL,
    target_segment TEXT NOT NULL,
    message_template TEXT NOT NULL,
    total_audience INT DEFAULT 0,
    status TEXT NOT NULL CHECK (status IN ('draft', 'ready', 'broadcasted')) DEFAULT 'draft',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    client_phone TEXT NOT NULL,
    client_name TEXT NOT NULL,
    type TEXT NOT NULL,
    message_body TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('sent', 'queued', 'clicked', 'failed')) DEFAULT 'sent',
    campaign_id UUID REFERENCES public.marketing_campaigns(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily Cash Register & Petty Cash
CREATE TABLE IF NOT EXISTS public.cash_registers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    register_date DATE NOT NULL DEFAULT CURRENT_DATE,
    opening_cash NUMERIC(10,2) NOT NULL DEFAULT 2000.00,
    cash_sales NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    upi_sales NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    card_sales NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    wallet_sales NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    total_expenses NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    expected_cash NUMERIC(10,2) NOT NULL DEFAULT 2000.00,
    actual_cash NUMERIC(10,2),
    difference NUMERIC(10,2),
    status TEXT NOT NULL DEFAULT 'open',
    opened_by TEXT NOT NULL DEFAULT 'Admin',
    closed_by TEXT,
    closed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.cash_register_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    register_id UUID REFERENCES public.cash_registers(id) ON DELETE CASCADE,
    type TEXT NOT NULL DEFAULT 'expense',
    category TEXT NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    recipient_or_vendor TEXT NOT NULL,
    voucher_no TEXT,
    recorded_by TEXT NOT NULL DEFAULT 'Staff',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Packages / Memberships Catalog + Client Holdings
CREATE TABLE IF NOT EXISTS public.packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    package_type TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    worth_value NUMERIC(10,2) NOT NULL,
    validity_days INT NOT NULL DEFAULT 180,
    service_names TEXT[] DEFAULT '{}'::TEXT[],
    total_credits INT DEFAULT 1,
    discount_pct NUMERIC(5,2) DEFAULT 0,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.client_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    package_id UUID REFERENCES public.packages(id) ON DELETE SET NULL,
    package_name TEXT NOT NULL,
    package_type TEXT NOT NULL,
    purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date DATE NOT NULL,
    total_credits INT DEFAULT 0,
    remaining_credits INT DEFAULT 0,
    total_value NUMERIC(10,2) DEFAULT 0,
    remaining_value NUMERIC(10,2) DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active',
    invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Leads & Enquiries (Instagram DM / website / walk-in funnel)
CREATE TABLE IF NOT EXISTS public.leads_enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_number TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    client_email TEXT,
    service_interest TEXT NOT NULL,
    event_date DATE,
    estimated_budget NUMERIC(10,2) DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'Instagram DM',
    stage TEXT NOT NULL DEFAULT 'new',
    assigned_staff_name TEXT,
    next_followup_date DATE,
    notes TEXT,
    last_contacted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_registers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_register_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads_enquiries ENABLE ROW LEVEL SECURITY;

-- Helper: is the current authenticated user an admin?
-- SECURITY DEFINER so it can read profiles without recursing into RLS.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (select auth.uid()) AND role = 'admin'
  );
END;
$$;

-- Profiles: every signed-in staff member can read the roster; only an
-- admin can create/edit/delete a profile (including their own role).
CREATE POLICY "Staff can view all profiles" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify profiles" ON public.profiles
  FOR ALL TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));

-- Catalog / config tables: staff read, admin writes
CREATE POLICY "Authenticated staff can view services" ON public.services
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify services" ON public.services
  FOR ALL TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));

CREATE POLICY "Authenticated staff can view inventory" ON public.inventory_items
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify inventory items" ON public.inventory_items
  FOR ALL TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));

CREATE POLICY "Authenticated staff can view recipes" ON public.service_recipes
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify recipes" ON public.service_recipes
  FOR ALL TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));

CREATE POLICY "Authenticated staff can view packages" ON public.packages
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify packages" ON public.packages
  FOR ALL TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));

CREATE POLICY "Admin can manage marketing campaigns" ON public.marketing_campaigns
  FOR ALL TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));

-- Day-to-day operational tables: any signed-in staff member can read/write
-- (matches how the front-desk/POS app is actually used today)
CREATE POLICY "Staff can manage clients" ON public.clients
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage appointments" ON public.appointments
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage invoices" ON public.invoices
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage invoice items" ON public.invoice_items
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can log inventory movements" ON public.inventory_logs
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can log whatsapp messages" ON public.whatsapp_logs
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage cash registers" ON public.cash_registers
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage cash register transactions" ON public.cash_register_transactions
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage client packages" ON public.client_packages
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can manage leads" ON public.leads_enquiries
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =====================================================================
-- REALTIME (live scheduler / POS updates)
-- =====================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.invoices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.inventory_items;

-- =====================================================================
-- ENABLE LEAKED PASSWORD PROTECTION
-- =====================================================================
-- This can't be set via SQL - after creating the project, go to:
-- Authentication > Policies > Password Security, and enable
-- "Leaked password protection" (checks new passwords against HaveIBeenPwned).

-- =====================================================================
-- BOOTSTRAPPING THE FIRST ADMIN
-- =====================================================================
-- 1. In the new Supabase project: Authentication > Users > Add User,
--    create bhumika@brownbybhumika.com with a real password.
-- 2. Then run (replace the UUID with that user's id from the Users table):
--
-- INSERT INTO public.profiles (id, email, full_name, role, role_title, is_active)
-- VALUES ('<paste-user-id-here>', 'bhumika@brownbybhumika.com', 'Bhumika', 'admin', 'Creative Director & Founder', true);
--
-- After that, use the app's own "Register Staff" screen (while signed in
-- as this admin) to add every other staff member - it creates both the
-- auth user and the profile row correctly in one step.
