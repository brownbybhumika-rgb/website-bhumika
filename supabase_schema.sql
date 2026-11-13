-- =====================================================================
-- BROWN BY BHUMIKA - SUPABASE ENTERPRISE DATABASE SCHEMA & RLS POLICIES
-- =====================================================================
-- Project: Bhūmika Salon Management System (BMS)
-- Location: Goodluck Chowk, FC Road, Pune
-- Target: Supabase PostgreSQL (Auth, Tables, RLS, Triggers, Realtime)
-- =====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Staff & Admin Profiles (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('admin', 'staff')) DEFAULT 'staff',
    role_title TEXT NOT NULL DEFAULT 'Stylist',
    avatar_url TEXT,
    commission_rate NUMERIC(5,2) DEFAULT 10.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Clients Directory (CRM & Phonebook)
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
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON public.clients(phone);

-- 4. Rate Card & Services Catalog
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

-- 5. Appointments & Bookings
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

-- 6. POS Invoices & Billing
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

-- 7. Invoice Line Items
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

-- 8. Inventory (Backbar Salon Use vs Retail Shelf)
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

-- 9. Inventory Stock Movement & Consumption Logs
CREATE TABLE IF NOT EXISTS public.inventory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
    change_quantity NUMERIC(10,2) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('consumption_service', 'retail_sale', 'purchase_restock', 'damage_waste', 'audit_adjustment')),
    reference_appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
    reference_invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
    notes TEXT,
    logged_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Marketing Campaigns & WhatsApp Logs
CREATE TABLE IF NOT EXISTS public.marketing_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_name TEXT NOT NULL,
    target_segment TEXT NOT NULL,
    message_template TEXT NOT NULL,
    total_audience INT DEFAULT 0,
    status TEXT NOT NULL CHECK (status IN ('draft', 'ready', 'broadcasted')) DEFAULT 'draft',
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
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

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Authenticated staff can read, only admin can update roles
CREATE POLICY "Staff can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify profiles" ON public.profiles FOR ALL TO authenticated USING (public.is_admin());

-- General tables: Authenticated staff/admin have full access for salon operations
CREATE POLICY "Authenticated staff can view clients" ON public.clients FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated staff can insert clients" ON public.clients FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated staff can update clients" ON public.clients FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated staff can view services" ON public.services FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can modify services" ON public.services FOR ALL TO authenticated USING (public.is_admin());

CREATE POLICY "Staff can manage appointments" ON public.appointments FOR ALL TO authenticated USING (true);
CREATE POLICY "Staff can manage invoices" ON public.invoices FOR ALL TO authenticated USING (true);
CREATE POLICY "Staff can manage invoice_items" ON public.invoice_items FOR ALL TO authenticated USING (true);

CREATE POLICY "Staff can view inventory" ON public.inventory_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can log inventory" ON public.inventory_logs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can manage inventory items" ON public.inventory_items FOR ALL TO authenticated USING (public.is_admin());

CREATE POLICY "Admin can manage marketing" ON public.marketing_campaigns FOR ALL TO authenticated USING (public.is_admin());
CREATE POLICY "Staff can log whatsapp messages" ON public.whatsapp_logs FOR ALL TO authenticated USING (true);

-- Enable Supabase Realtime for live scheduler updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.invoices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.inventory_items;
