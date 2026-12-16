-- =====================================================================
-- BROWN BY BHUMIKA - PRODUCTION DATABASE CLEANUP SCRIPT
-- =====================================================================
-- Removes all dummy/seed data while preserving the Admin account
-- (bhumika@brownbybhumika.com).
-- Run this in Supabase Dashboard -> SQL Editor.
-- =====================================================================

BEGIN;

-- 1. Operational & CRM dummy records
TRUNCATE TABLE
  public.whatsapp_logs,
  public.marketing_campaigns,
  public.cash_register_transactions,
  public.cash_registers,
  public.invoice_items,
  public.invoices,
  public.appointments,
  public.client_packages,
  public.leads_enquiries,
  public.inventory_logs,
  public.service_recipes,
  public.clients
RESTART IDENTITY CASCADE;

-- 2. Sample catalog/inventory dummy records (comment out if you want to keep any)
TRUNCATE TABLE
  public.packages,
  public.inventory_items,
  public.services
RESTART IDENTITY CASCADE;

-- 3. Remove dummy seed staff profiles & auth users (keeps Admin bhumika@brownbybhumika.com)
DELETE FROM public.profiles
WHERE email IN (
  'marco@brownbybhumika.com',
  'priya@brownbybhumika.com',
  'ananya@brownbybhumika.com'
);

DELETE FROM auth.users
WHERE email IN (
  'marco@brownbybhumika.com',
  'priya@brownbybhumika.com',
  'ananya@brownbybhumika.com'
);

COMMIT;
