import { supabase } from './supabaseClient';

/**
 * INVENTORY & STOCK LOGS CRUD & BUSINESS API
 * Real live database operations on public.inventory_items & public.inventory_logs
 */
export const inventoryService = {
  // 1. Get all inventory items
  async getAll() {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .order('name', { ascending: true });
    return { data, error };
  },

  // 2. Add new inventory item
  async create(itemData) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };
    const payload = {
      name: itemData.name,
      sku: itemData.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      category: itemData.category || 'Retail Products',
      type: itemData.type || 'retail_shelf',
      unit_of_measure: itemData.unitOfMeasure || 'bottles',
      current_stock: Number(itemData.currentStock || 0),
      min_threshold_warning: Number(itemData.minThreshold || 5),
      cost_per_unit: Number(itemData.costPerUnit || 0),
      retail_price: Number(itemData.retailPrice || 0),
      supplier_name: itemData.supplierName || 'Esskay Beauty Hub',
      supplier_phone: itemData.supplierPhone || '+91 98220 99881',
      last_restocked_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('inventory_items')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 3. Record stock movement (consumption, sale, restock, damage)
  async recordMovement({ itemId, changeQty, type, notes = '', referenceAptId = null, referenceInvId = null, loggedBy = null }) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    // Fetch current item stock
    const { data: currentItem, error: fetchErr } = await supabase
      .from('inventory_items')
      .select('current_stock')
      .eq('id', itemId)
      .single();

    if (fetchErr || !currentItem) return { error: fetchErr || new Error('Item not found') };

    const newStock = Math.max(0, Number(currentItem.current_stock) + Number(changeQty));

    // Update item stock
    const { error: updateErr } = await supabase
      .from('inventory_items')
      .update({ current_stock: newStock, updated_at: new Date().toISOString() })
      .eq('id', itemId);

    if (updateErr) return { error: updateErr };

    // Insert log
    const logPayload = {
      item_id: itemId,
      change_quantity: Number(changeQty),
      type,
      reference_appointment_id: referenceAptId,
      reference_invoice_id: referenceInvId,
      notes,
      logged_by: loggedBy
    };

    const { data: log, error: logErr } = await supabase
      .from('inventory_logs')
      .insert([logPayload])
      .select()
      .single();

    return { data: { newStock, log }, error: logErr };
  },

  // 4. Fetch all movement logs
  async getLogs({ limit = 100 } = {}) {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase
      .from('inventory_logs')
      .select(`
        *,
        item:inventory_items(name, sku)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);
    return { data, error };
  }
};
