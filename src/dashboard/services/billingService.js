import { supabase } from './supabaseClient';
import { cashRegisterService } from './cashRegisterService';
import { recipeService } from './recipeService';

/**
 * BILLING & POS INVOICE CRUD & BUSINESS API
 * Real live database operations on public.invoices & public.invoice_items
 * Integrates cash register updates, chemical auto-consumption & loyalty points.
 */
export const billingService = {
  // 1. Fetch all invoices with line items
  async getAll({ limit = 50 } = {}) {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        items:invoice_items(*)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    return { data, error };
  },

  // 2. Create Tax Invoice with Line Items, Register Updating & Inventory Deduction
  async createInvoice(invoiceData) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const invoicePayload = {
      invoice_number: invoiceNumber,
      appointment_id: invoiceData.appointmentId || null,
      client_id: invoiceData.clientId || null,
      client_name: invoiceData.clientName,
      client_phone: invoiceData.clientPhone,
      staff_id: invoiceData.staffId || null,
      subtotal: Number(invoiceData.subtotal || 0),
      discount_amount: Number(invoiceData.discountAmount || 0),
      discount_code: invoiceData.discountCode || null,
      tax_amount: Number(invoiceData.taxAmount || 0),
      total_amount: Number(invoiceData.totalAmount || 0),
      payment_method: invoiceData.paymentMethod || 'upi',
      split_details: invoiceData.splitDetails || null,
      status: 'paid',
      whatsapp_receipt_sent: false
    };

    // Insert Invoice Header
    const { data: invoice, error: invError } = await supabase
      .from('invoices')
      .insert([invoicePayload])
      .select()
      .single();

    if (invError) return { data: null, error: invError };

    // Insert Line Items
    if (invoiceData.items && invoiceData.items.length > 0) {
      const itemsPayload = invoiceData.items.map(item => ({
        invoice_id: invoice.id,
        type: item.type || 'service',
        item_id: item.itemId || null,
        item_name: item.name,
        quantity: item.quantity || 1,
        unit_price: Number(item.unitPrice || 0),
        total_price: Number(item.totalPrice || 0),
        staff_id: invoiceData.staffId || null
      }));

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(itemsPayload);

      if (itemsError) console.error("Error inserting invoice items:", itemsError);

      // A. Trigger Auto-Consumption for Services (BOM)
      try {
        await recipeService.triggerAutoConsumption({
          items: invoiceData.items,
          invoiceId: invoice.id,
          loggedBy: invoiceData.staffName || 'POS Checkout'
        });
      } catch (err) {
        console.warn("Auto-consumption warning:", err);
      }

      // B. Deduct Retail products from Inventory
      try {
        const retailItems = invoiceData.items.filter(i => i.type === 'product' && i.itemId);
        for (const rit of retailItems) {
          const { data: invItem } = await supabase
            .from('inventory_items')
            .select('current_stock')
            .eq('id', rit.itemId)
            .single();

          if (invItem) {
            const newStock = Math.max(0, Number(invItem.current_stock) - Number(rit.quantity || 1));
            await supabase
              .from('inventory_items')
              .update({ current_stock: newStock, updated_at: new Date().toISOString() })
              .eq('id', rit.itemId);

            await supabase
              .from('inventory_logs')
              .insert([{
                item_id: rit.itemId,
                change_quantity: -Number(rit.quantity || 1),
                type: 'retail_sale',
                reference_invoice_id: invoice.id,
                notes: `Sold via Invoice ${invoiceNumber}`,
                logged_by: invoiceData.staffName || 'POS Staff'
              }]);
          }
        }
      } catch (err) {
        console.warn("Retail inventory deduction warning:", err);
      }
    }

    // C. Record to Today's Cash Register
    try {
      const { data: todayRegData } = await cashRegisterService.getTodayRegister();
      if (todayRegData?.register?.id) {
        await cashRegisterService.recordPOSSale({
          registerId: todayRegData.register.id,
          paymentMethod: invoiceData.paymentMethod || 'upi',
          amount: Number(invoiceData.totalAmount || 0)
        });
      }
    } catch (err) {
      console.warn("Register update warning:", err);
    }

    // D. Update Client loyalty points & totals
    if (invoiceData.clientId) {
      try {
        const pointsEarned = Math.floor(Number(invoiceData.totalAmount || 0) / 100);
        const { data: client } = await supabase
          .from('clients')
          .select('total_visits, total_spend, loyalty_points')
          .eq('id', invoiceData.clientId)
          .single();

        if (client) {
          await supabase
            .from('clients')
            .update({
              total_visits: (client.total_visits || 0) + 1,
              total_spend: Number(client.total_spend || 0) + Number(invoiceData.totalAmount || 0),
              loyalty_points: (client.loyalty_points || 0) + pointsEarned,
              last_visit_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .eq('id', invoiceData.clientId);
        }
      } catch (err) {
        console.warn("Client stats update warning:", err);
      }
    }

    // Mark appointment completed if linked
    if (invoiceData.appointmentId) {
      await supabase
        .from('appointments')
        .update({ status: 'completed', updated_at: new Date().toISOString() })
        .eq('id', invoiceData.appointmentId);
    }

    return { data: invoice, error: null };
  },

  // 3. Mark WhatsApp Receipt Sent
  async markWhatsAppSent(invoiceId) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };
    const { error } = await supabase
      .from('invoices')
      .update({ whatsapp_receipt_sent: true })
      .eq('id', invoiceId);
    return { error };
  }
};
