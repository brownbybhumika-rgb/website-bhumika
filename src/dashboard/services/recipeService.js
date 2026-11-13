import { supabase } from './supabaseClient';

/**
 * SERVICE RECIPES & CHEMICAL AUTO-CONSUMPTION SERVICE
 * Manages Backbar Bill of Materials (BOM) linking salon services 
 * to inventory items (e.g. Balayage consumes 60g Blondor + 15ml Olaplex #1).
 */
export const recipeService = {
  // 1. Get all service recipes
  async getAll() {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('service_recipes')
      .select('*, service:services(name, category, price), inventory_item:inventory_items(name, sku, current_stock, unit_of_measure)')
      .order('service_name', { ascending: true });

    return { data: data || [], error };
  },

  // 2. Add or update a recipe link
  async createRecipe({ serviceId, serviceName, inventoryItemId, inventoryItemName, quantityConsumed, unitOfMeasure, notes = '' }) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const payload = {
      service_id: serviceId,
      service_name: serviceName,
      inventory_item_id: inventoryItemId,
      inventory_item_name: inventoryItemName,
      quantity_consumed: Number(quantityConsumed),
      unit_of_measure: unitOfMeasure,
      notes
    };

    const { data, error } = await supabase
      .from('service_recipes')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 3. Delete a recipe
  async deleteRecipe(recipeId) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const { error } = await supabase
      .from('service_recipes')
      .delete()
      .eq('id', recipeId);

    return { error };
  },

  // 4. Trigger Auto-Consumption when an Invoice is Paid
  // Checks all services on the invoice, finds recipes, and reduces inventory stock
  async triggerAutoConsumption({ items = [], invoiceId = null, loggedBy = 'POS System' }) {
    if (!supabase || !items || items.length === 0) return { consumed: [] };

    // Get all service IDs from items
    const serviceItems = items.filter(i => (i.type === 'service' || !i.type) && i.itemId);
    if (serviceItems.length === 0) return { consumed: [] };

    const serviceIds = serviceItems.map(i => i.itemId);

    // Fetch recipes for these services
    const { data: recipes, error } = await supabase
      .from('service_recipes')
      .select('*')
      .in('service_id', serviceIds);

    if (error || !recipes || recipes.length === 0) {
      return { consumed: [] };
    }

    const consumptionResults = [];

    // Process each recipe deduction
    for (const recipe of recipes) {
      const quantityToDeduct = Number(recipe.quantity_consumed);

      // Fetch current stock
      const { data: invItem } = await supabase
        .from('inventory_items')
        .select('current_stock')
        .eq('id', recipe.inventory_item_id)
        .single();

      if (invItem) {
        const newStock = Math.max(0, Number(invItem.current_stock) - quantityToDeduct);

        // Update item stock
        await supabase
          .from('inventory_items')
          .update({
            current_stock: newStock,
            updated_at: new Date().toISOString()
          })
          .eq('id', recipe.inventory_item_id);

        // Record inventory log
        await supabase
          .from('inventory_logs')
          .insert([{
            item_id: recipe.inventory_item_id,
            change_quantity: -quantityToDeduct,
            type: 'auto_service_consumption',
            reference_invoice_id: invoiceId,
            notes: `Auto-consumed for service: ${recipe.service_name} (${quantityToDeduct} ${recipe.unit_of_measure})`,
            logged_by: loggedBy
          }]);

        consumptionResults.push({
          recipeId: recipe.id,
          itemName: recipe.inventory_item_name,
          quantityDeducted: quantityToDeduct,
          unit: recipe.unit_of_measure,
          newStock
        });
      }
    }

    return { consumed: consumptionResults };
  }
};
