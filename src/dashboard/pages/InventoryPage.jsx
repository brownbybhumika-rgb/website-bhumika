import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { useAuth } from '../context/AuthContext';
import { 
  Package, 
  AlertTriangle, 
  Plus, 
  ArrowDownRight, 
  ArrowUpRight, 
  Search, 
  History, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  SlidersHorizontal,
  X,
  FlaskConical,
  Scissors,
  Trash2,
  Sparkles
} from 'lucide-react';

export default function InventoryPage() {
  const { 
    inventory, 
    inventoryLogs, 
    recipes,
    services,
    recordStockMovement, 
    addInventoryItem, 
    createRecipe,
    deleteRecipe,
    triggerWhatsAppMessage 
  } = useSalon();
  const { isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'backbar' | 'retail' | 'low_stock' | 'logs' | 'recipes'
  const [searchQuery, setSearchQuery] = useState('');

  // Stock Movement Modal State
  const [movementModalOpen, setMovementModalOpen] = useState(false);
  const [selectedProductForMovement, setSelectedProductForMovement] = useState(null);
  const [movementForm, setMovementForm] = useState({
    changeQty: 1,
    type: 'consumption_service',
    notes: '',
    refApt: ''
  });

  // Add New Product Modal State
  const [newItemModalOpen, setNewItemModalOpen] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    name: '',
    sku: '',
    category: 'Color & Bleach',
    type: 'backbar_salon_use',
    unitOfMeasure: 'tubes',
    currentStock: 10,
    minThreshold: 4,
    costPerUnit: 350,
    retailPrice: 0,
    supplierName: 'Esskay Beauty Hub',
    supplierPhone: '+91 98220 99881'
  });

  // Add Recipe Modal State
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [recipeForm, setRecipeForm] = useState({
    serviceId: '',
    inventoryItemId: '',
    quantityConsumed: 15,
    unitOfMeasure: 'ml',
    notes: 'Standard service dose'
  });

  // Filter Inventory
  const filteredItems = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'backbar') return matchesSearch && item.type === 'backbar_salon_use';
    if (activeTab === 'retail') return matchesSearch && item.type === 'retail_shelf';
    if (activeTab === 'low_stock') return matchesSearch && Number(item.currentStock) <= Number(item.minThreshold);
    return matchesSearch;
  });

  const lowStockItems = inventory.filter(i => Number(i.currentStock) <= Number(i.minThreshold));
  const totalValuation = inventory.reduce((sum, i) => sum + (Number(i.currentStock) * Number(i.costPerUnit || 0)), 0);

  const handleOpenMovementModal = (item) => {
    setSelectedProductForMovement(item);
    setMovementForm({
      changeQty: 1,
      type: 'consumption_service',
      notes: '',
      refApt: ''
    });
    setMovementModalOpen(true);
  };

  const handleSaveMovement = (e) => {
    e.preventDefault();
    if (!selectedProductForMovement) return;

    const isDeduction = ['consumption_service', 'damage_waste', 'retail_sale'].includes(movementForm.type);
    const finalChange = isDeduction ? -Math.abs(Number(movementForm.changeQty)) : Math.abs(Number(movementForm.changeQty));

    recordStockMovement(
      selectedProductForMovement.id,
      finalChange,
      movementForm.type,
      movementForm.notes,
      movementForm.refApt
    );

    setMovementModalOpen(false);
  };

  const handleSaveNewItem = (e) => {
    e.preventDefault();
    if (!newItemForm.name) return;
    addInventoryItem(newItemForm);
    setNewItemModalOpen(false);
    setNewItemForm({
      name: '',
      sku: '',
      category: 'Color & Bleach',
      type: 'backbar_salon_use',
      unitOfMeasure: 'tubes',
      currentStock: 10,
      minThreshold: 4,
      costPerUnit: 350,
      retailPrice: 0,
      supplierName: 'Esskay Beauty Hub',
      supplierPhone: '+91 98220 99881'
    });
  };

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    if (!recipeForm.serviceId || !recipeForm.inventoryItemId) return;
    const srv = services.find(s => s.id === recipeForm.serviceId);
    const inv = inventory.find(i => i.id === recipeForm.inventoryItemId);
    if (!srv || !inv) return;

    await createRecipe({
      serviceId: srv.id,
      serviceName: srv.name,
      inventoryItemId: inv.id,
      inventoryItemName: inv.name,
      quantityConsumed: Number(recipeForm.quantityConsumed),
      unitOfMeasure: recipeForm.unitOfMeasure || inv.unitOfMeasure,
      notes: recipeForm.notes
    });

    setRecipeModalOpen(false);
    setRecipeForm({
      serviceId: '',
      inventoryItemId: '',
      quantityConsumed: 15,
      unitOfMeasure: 'ml',
      notes: 'Standard service dose'
    });
  };

  const handleReorderViaWhatsApp = (item) => {
    const message = (
      `*Purchase Reorder Request - Brown by Bhumika Studio*\n\n` +
      `Hello ${item.supplierName},\n` +
      `We need to reorder the following inventory item for our Goodluck Chowk, FC Road Pune atelier:\n\n` +
      `📦 *Item:* ${item.name}\n` +
      `🏷️ *SKU:* ${item.sku}\n` +
      `⚠️ *Current Stock:* ${item.currentStock} ${item.unitOfMeasure} (Threshold Alert)\n` +
      `🚚 *Requested Order Qty:* 10 ${item.unitOfMeasure}\n\n` +
      `Please confirm availability, dispatch ETA, and proforma invoice. Thank you!\n` +
      `- Bhumika (Creative Director)`
    );

    triggerWhatsAppMessage({
      phone: item.supplierPhone,
      clientName: item.supplierName,
      type: 'custom_broadcast',
      details: { messageTemplate: message }
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. TOP OVERVIEW & VALUATION KPIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Inventory Valuation */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 block mb-1">
            Total Inventory Value
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            ₹{Math.round(totalValuation).toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            Across {inventory.length} active SKUs
          </p>
        </div>

        {/* KPI 2: Backbar Products */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 block mb-1">
            Backbar Consumables
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {inventory.filter(i => i.type === 'backbar_salon_use').length}
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            In-salon chemical & hair spa products
          </p>
        </div>

        {/* KPI 3: Chemical BOM Recipes */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300 block mb-1">
            Auto-Consumption Recipes
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {recipes.length} BOM Links
          </div>
          <p className="text-[11px] font-mono text-purple-300/70 mt-1">
            Services auto-deducting chemicals
          </p>
        </div>

        {/* KPI 4: Low Stock Alert */}
        <div className={`rounded-2xl p-5 border shadow-lg ${
          lowStockItems.length > 0 ? 'bg-rose-950/40 border-rose-500/30' : 'bg-espresso-900/80 border-champagne-500/20'
        }`}>
          <span className="text-[10px] font-mono uppercase tracking-wider text-rose-300 block mb-1">
            Low Stock Alerts
          </span>
          <div className="text-2xl font-serif text-warmIvory flex items-center space-x-2">
            <span>{lowStockItems.length}</span>
            {lowStockItems.length > 0 && <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />}
          </div>
          <p className="text-[11px] font-mono text-rose-300/80 mt-1">
            {lowStockItems.length > 0 ? 'Requires immediate reorder' : 'All stocks above threshold'}
          </p>
        </div>
      </div>

      {/* 2. CONTROLS, TABS & ACTIONS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-espresso-900/80 p-5 rounded-3xl border border-champagne-500/20 shadow-xl">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-espresso-950 p-1.5 rounded-2xl border border-champagne-500/20 text-xs font-mono">
          {[
            { id: 'all', label: 'All Catalog' },
            { id: 'backbar', label: '🧪 Backbar Salon Use' },
            { id: 'retail', label: '🛍️ Retail Shelf' },
            { id: 'recipes', label: `✨ Chemical Recipes (${recipes.length})` },
            { id: 'low_stock', label: `⚠️ Low Stock (${lowStockItems.length})` },
            { id: 'logs', label: '📜 Movement Logs' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-champagne-500/25 text-champagne-200 border border-champagne-500/40 font-semibold'
                  : 'text-champagne-400 hover:text-champagne-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Actions */}
        <div className="flex items-center space-x-3">
          {activeTab !== 'recipes' && (
            <div className="relative">
              <Search className="w-4 h-4 text-champagne-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SKU, formula..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-espresso-950 border border-champagne-500/30 rounded-2xl pl-9 pr-3 py-2 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none font-mono"
              />
            </div>
          )}

          {activeTab === 'recipes' ? (
            <button
              onClick={() => setRecipeModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Recipe BOM</span>
            </button>
          ) : isAdmin ? (
            <button
              onClick={() => setNewItemModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* 3. CONDITIONAL VIEWS */}
      {activeTab === 'recipes' ? (
        /* CHEMICAL AUTO-CONSUMPTION RECIPES (BOM) VIEW */
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-champagne-500/10">
            <div>
              <h3 className="font-serif text-xl text-warmIvory">Service Chemical Recipes & Auto-Consumption (BOM)</h3>
              <p className="text-xs text-champagne-300/70 mt-1">
                When an invoice is paid, these exact chemical formula dosages are automatically deducted from backbar stock.
              </p>
            </div>
            <button
              onClick={() => setRecipeModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-champagne-500/20 border border-champagne-500/30 text-champagne-200 text-xs font-mono flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Recipe Link</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-espresso-950 text-champagne-400 uppercase text-[10px] tracking-wider border-b border-champagne-500/20">
                <tr>
                  <th className="p-3.5">Salon Service</th>
                  <th className="p-3.5">Backbar Chemical Ingredient</th>
                  <th className="p-3.5 text-center">Auto-Deducted Dose</th>
                  <th className="p-3.5">Formula Notes</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10">
                {recipes.map(recipe => (
                  <tr key={recipe.id} className="hover:bg-espresso-850/60 transition-colors">
                    <td className="p-3.5">
                      <span className="font-sans font-bold text-warmIvory text-sm block">{recipe.service_name}</span>
                    </td>
                    <td className="p-3.5 text-champagne-300 font-sans font-medium">
                      {recipe.inventory_item_name}
                    </td>
                    <td className="p-3.5 text-center font-bold text-amber-300 text-sm">
                      {recipe.quantity_consumed} {recipe.unit_of_measure}
                    </td>
                    <td className="p-3.5 text-champagne-400/80">
                      {recipe.notes || 'Standard protocol'}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => deleteRecipe(recipe.id)}
                        className="p-1.5 text-champagne-500/50 hover:text-rose-400 transition-colors"
                        title="Delete Recipe"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'logs' ? (
        /* AUDIT MOVEMENT LOGS VIEW */
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl text-warmIvory">Inventory Consumption & Restock Audit Trail</h3>
            <span className="text-xs font-mono text-champagne-400">{inventoryLogs.length} Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-espresso-950 text-champagne-400 uppercase text-[10px] tracking-wider border-b border-champagne-500/20">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Product Name</th>
                  <th className="p-3.5">Movement Type</th>
                  <th className="p-3.5 text-center">Quantity</th>
                  <th className="p-3.5">Reference & Notes</th>
                  <th className="p-3.5">Logged By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10">
                {inventoryLogs.map(log => (
                  <tr key={log.id} className="hover:bg-espresso-850/60 transition-colors">
                    <td className="p-3.5 text-champagne-400">
                      {new Date(log.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3.5 text-warmIvory font-medium">{log.itemName}</td>
                    <td className="p-3.5">
                      <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-espresso-950 border border-champagne-500/20 text-champagne-300">
                        {log.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className={`p-3.5 text-center font-bold font-serif ${
                      log.changeQuantity < 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {log.changeQuantity > 0 ? `+${log.changeQuantity}` : log.changeQuantity}
                    </td>
                    <td className="p-3.5 text-champagne-300">
                      {log.notes || log.referenceAppointmentNumber || log.referenceInvoiceNumber || '—'}
                    </td>
                    <td className="p-3.5 text-champagne-400/80">{log.loggedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* INVENTORY ITEMS TABLE */
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-espresso-950 text-champagne-400 uppercase text-[10px] tracking-wider border-b border-champagne-500/20">
                <tr>
                  <th className="p-3.5">Product & SKU</th>
                  <th className="p-3.5">Category & Type</th>
                  <th className="p-3.5 text-center">Current Stock</th>
                  <th className="p-3.5 text-right">Cost Price</th>
                  <th className="p-3.5 text-right">Retail Price</th>
                  <th className="p-3.5">Supplier</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10">
                {filteredItems.map(item => {
                  const isLow = Number(item.currentStock) <= Number(item.minThreshold);
                  return (
                    <tr key={item.id} className="hover:bg-espresso-850/60 transition-colors">
                      <td className="p-3.5">
                        <span className="text-warmIvory font-medium block">{item.name}</span>
                        <span className="text-champagne-500 text-[10px]">{item.sku}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-champagne-300 block">{item.category}</span>
                        <span className="text-[10px] text-champagne-500">
                          {item.type === 'backbar_salon_use' ? '🧪 Backbar' : '🛍️ Retail'}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center space-x-1 ${
                          isLow ? 'bg-rose-950 text-rose-300 border border-rose-500/40' : 'bg-espresso-950 text-champagne-200'
                        }`}>
                          <span>{item.currentStock} {item.unitOfMeasure}</span>
                          {isLow && <AlertTriangle className="w-3 h-3 text-rose-400" />}
                        </span>
                      </td>
                      <td className="p-3.5 text-right text-champagne-300">
                        ₹{Number(item.costPerUnit || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 text-right text-champagne-300">
                        {item.retailPrice > 0 ? `₹${Number(item.retailPrice).toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="p-3.5">
                        <span className="text-champagne-300 block">{item.supplierName}</span>
                        <span className="text-champagne-500 text-[10px]">{item.supplierPhone}</span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenMovementModal(item)}
                          className="px-2.5 py-1.5 rounded-xl bg-espresso-950 hover:bg-espresso-800 text-champagne-300 border border-champagne-500/20 text-[10px] font-mono transition-colors"
                        >
                          ± Stock Log
                        </button>
                        {isLow && (
                          <button
                            onClick={() => handleReorderViaWhatsApp(item)}
                            title="Reorder via WhatsApp to Supplier"
                            className="p-1.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900 text-emerald-400 border border-emerald-500/30 transition-colors inline-flex items-center"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. STOCK MOVEMENT LOG MODAL */}
      {movementModalOpen && selectedProductForMovement && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-md w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-serif text-xl text-warmIvory mb-2">Record Stock Movement</h3>
            <p className="text-xs text-champagne-400 font-mono mb-4">
              {selectedProductForMovement.name} (Current: {selectedProductForMovement.currentStock} {selectedProductForMovement.unitOfMeasure})
            </p>

            <form onSubmit={handleSaveMovement} className="space-y-3">
              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Movement Type</label>
                <select
                  value={movementForm.type}
                  onChange={(e) => setMovementForm(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                >
                  <option value="consumption_service">✂️ Service Consumption (Deduct)</option>
                  <option value="retail_sale">🛍️ Retail Sale (Deduct)</option>
                  <option value="damage_waste">🗑️ Damage / Spillage (Deduct)</option>
                  <option value="purchase_restock">📦 Restock / New Delivery (Add)</option>
                  <option value="audit_adjustment">⚖️ Audit Correction (Add/Deduct)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">
                  Quantity ({selectedProductForMovement.unitOfMeasure}) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={movementForm.changeQty}
                  onChange={(e) => setMovementForm(prev => ({ ...prev, changeQty: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Notes / Reason</label>
                <input
                  type="text"
                  placeholder="e.g. Balayage toning formula, 1 tube used"
                  value={movementForm.notes}
                  onChange={(e) => setMovementForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setMovementModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase"
                >
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. ADD INVENTORY ITEM MODAL */}
      {newItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-serif text-xl text-warmIvory mb-4">Add Inventory Item</h3>
            <form onSubmit={handleSaveNewItem} className="space-y-3">
              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kérastase Genesis Bain Hydra-Fortifiant (250ml)"
                  value={newItemForm.name}
                  onChange={(e) => setNewItemForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">SKU / Barcode</label>
                  <input
                    type="text"
                    placeholder="e.g. KER-GEN-250"
                    value={newItemForm.sku}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, sku: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Type</label>
                  <select
                    value={newItemForm.type}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                  >
                    <option value="backbar_salon_use">🧪 Backbar Salon Use</option>
                    <option value="retail_shelf">🛍️ Retail Shelf Take-Home</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={newItemForm.currentStock}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, currentStock: Number(e.target.value) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Min Threshold</label>
                  <input
                    type="number"
                    value={newItemForm.minThreshold}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, minThreshold: Number(e.target.value) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Unit</label>
                  <select
                    value={newItemForm.unitOfMeasure}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, unitOfMeasure: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                  >
                    <option value="bottles">bottles</option>
                    <option value="tubes">tubes</option>
                    <option value="ml">ml</option>
                    <option value="grams">grams</option>
                    <option value="kits">kits</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Cost Price (₹)</label>
                  <input
                    type="number"
                    value={newItemForm.costPerUnit}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, costPerUnit: Number(e.target.value) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Retail Price (₹)</label>
                  <input
                    type="number"
                    value={newItemForm.retailPrice}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, retailPrice: Number(e.target.value) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setNewItemModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. ADD SERVICE RECIPE (BOM) MODAL */}
      {recipeModalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-md w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2">
                <FlaskConical className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Link Chemical BOM Recipe</h3>
              </div>
              <button onClick={() => setRecipeModalOpen(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleSaveRecipe} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Salon Service *</label>
                <select
                  required
                  value={recipeForm.serviceId}
                  onChange={(e) => setRecipeForm(prev => ({ ...prev, serviceId: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                >
                  <option value="">-- Choose Salon Service --</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Backbar Chemical Product *</label>
                <select
                  required
                  value={recipeForm.inventoryItemId}
                  onChange={(e) => {
                    const itm = inventory.find(i => i.id === e.target.value);
                    setRecipeForm(prev => ({ 
                      ...prev, 
                      inventoryItemId: e.target.value,
                      unitOfMeasure: itm?.unitOfMeasure || 'ml'
                    }));
                  }}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                >
                  <option value="">-- Choose Backbar Consumable --</option>
                  {inventory.filter(i => i.type === 'backbar_salon_use').map(i => (
                    <option key={i.id} value={i.id}>{i.name} ({i.unitOfMeasure})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Dose Quantity *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={recipeForm.quantityConsumed}
                    onChange={(e) => setRecipeForm(prev => ({ ...prev, quantityConsumed: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Unit</label>
                  <input
                    type="text"
                    value={recipeForm.unitOfMeasure}
                    onChange={(e) => setRecipeForm(prev => ({ ...prev, unitOfMeasure: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Protocol / Formulation Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Standard balayage lightener dose"
                  value={recipeForm.notes}
                  onChange={(e) => setRecipeForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setRecipeModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase"
                >
                  Link Recipe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
