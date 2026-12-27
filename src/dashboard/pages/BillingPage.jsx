import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { useAuth } from '../context/AuthContext';
import { 
  Receipt, 
  Plus, 
  Search, 
  Printer, 
  Share2, 
  MessageSquare, 
  Check, 
  Trash2, 
  Sparkles, 
  CreditCard, 
  QrCode, 
  Banknote, 
  Percent, 
  X,
  Tag,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function BillingPage() {
  const { 
    services, 
    inventory, 
    invoices, 
    appointments, 
    staff, 
    clients,
    clientPackages,
    redeemPackageCredit,
    debitPackageWallet,
    createInvoice, 
    triggerWhatsAppMessage, 
    addService 
  } = useSalon();
  const { isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Tab: 'ratecard' | 'invoices' | 'pos'
  const [activeTab, setActiveTab] = useState('pos');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // POS State
  const [posData, setPosData] = useState({
    appointmentId: null,
    clientName: '',
    clientPhone: '',
    staffId: staff[0]?.id || '',
    items: [],
    discountAmount: 0,
    discountCode: '',
    paymentMethod: 'upi',
    splitCash: 0,
    splitUpi: 0
  });
  const [clientLookupQuery, setClientLookupQuery] = useState('');

  // Match scheduled booking services (supports both serviceIds and website booking serviceNames)
  const loadAppointmentIntoPOS = (apt) => {
    if (!apt) return;

    const matchedById = services.filter(s => apt.serviceIds?.includes(s.id));
    const items = matchedById.map((s, idx) => ({
      id: `item-${Date.now()}-${idx}-${s.id}`,
      type: 'service',
      itemId: s.id,
      name: s.name,
      quantity: 1,
      unitPrice: Number(s.price || 0),
      totalPrice: Number(s.price || 0)
    }));

    if (items.length === 0 && apt.serviceNames?.length > 0) {
      apt.serviceNames.forEach((rawName, idx) => {
        const cleanName = String(rawName).replace(/\s*-\s*₹[\d,]+.*$/, '').trim().toLowerCase();
        const matchedByName = services.find(s =>
          s.name?.toLowerCase() === cleanName || cleanName.includes(s.name?.toLowerCase())
        );
        if (matchedByName) {
          items.push({
            id: `item-${Date.now()}-${idx}-${matchedByName.id}`,
            type: 'service',
            itemId: matchedByName.id,
            name: matchedByName.name,
            quantity: 1,
            unitPrice: Number(matchedByName.price || 0),
            totalPrice: Number(matchedByName.price || 0)
          });
        } else {
          const fallbackPrice = apt.serviceNames.length === 1 ? Number(apt.totalEstimatedAmount || 0) : 0;
          items.push({
            id: `item-${Date.now()}-${idx}-custom`,
            type: 'service',
            itemId: null,
            name: rawName,
            quantity: 1,
            unitPrice: fallbackPrice,
            totalPrice: fallbackPrice
          });
        }
      });
    }

    setPosData(prev => ({
      ...prev,
      appointmentId: apt.id,
      clientName: apt.clientName || '',
      clientPhone: apt.clientPhone || '',
      staffId: apt.staffId || prev.staffId || staff[0]?.id || '',
      items: items.length > 0 ? items : prev.items
    }));
    setClientLookupQuery('');
  };

  // Printable Receipt Modal
  const [viewInvoice, setViewInvoice] = useState(null);

  // Add Service Modal
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [newServiceForm, setNewServiceForm] = useState({
    name: '',
    category: 'Haircut & Styling',
    subcategory: 'Styling',
    durationMins: 45,
    price: 1500,
    description: '',
    isPopular: false
  });

  // Handle URL params e.g. `?action=pos&aptId=...`
  useEffect(() => {
    const action = searchParams.get('action');
    const aptId = searchParams.get('aptId');

    if (action === 'pos' || aptId) {
      setActiveTab('pos');
      if (aptId) {
        const apt = appointments.find(a => a.id === aptId);
        if (apt) {
          loadAppointmentIntoPOS(apt);
        }
      }
      setSearchParams({});
    }
  }, [searchParams, appointments, services, setSearchParams]);

  // POS Item Calculations
  const subtotal = posData.items.reduce((sum, item) => sum + Number(item.totalPrice), 0);
  const netSubtotal = Math.max(0, subtotal - Number(posData.discountAmount || 0));
  const taxAmount = Math.round(netSubtotal * 0.18); // 18% GST (9% CGST + 9% SGST)
  const totalAmount = netSubtotal + taxAmount;

  // Add Item to POS
  const addItemToPOS = (item, type = 'service') => {
    setPosData(prev => {
      const existingIdx = prev.items.findIndex(i => i.itemId === item.id && i.type === type);
      if (existingIdx > -1) {
        const updated = [...prev.items];
        const current = updated[existingIdx];
        const newQty = current.quantity + 1;
        updated[existingIdx] = {
          ...current,
          quantity: newQty,
          totalPrice: newQty * current.unitPrice
        };
        return { ...prev, items: updated };
      }

      const price = type === 'retail_product' ? (item.retailPrice || 0) : item.price;
      const newItem = {
        id: `pos-${Date.now()}-${item.id}`,
        type,
        itemId: item.id,
        name: item.name,
        quantity: 1,
        unitPrice: price,
        totalPrice: price
      };
      return { ...prev, items: [...prev.items, newItem] };
    });
  };

  const updateItemQty = (index, newQty) => {
    if (newQty <= 0) {
      setPosData(prev => ({
        ...prev,
        items: prev.items.filter((_, idx) => idx !== index)
      }));
      return;
    }
    setPosData(prev => {
      const updated = [...prev.items];
      updated[index] = {
        ...updated[index],
        quantity: newQty,
        totalPrice: newQty * updated[index].unitPrice
      };
      return { ...prev, items: updated };
    });
  };

  const removeItem = (index) => {
    setPosData(prev => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index)
    }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!posData.clientName || !posData.clientPhone) {
      alert('Please enter guest name and phone number');
      return;
    }
    if (posData.items.length === 0) {
      alert('Please add at least one service or retail item to the bill');
      return;
    }

    const newInv = await createInvoice({
      appointmentId: posData.appointmentId,
      clientName: posData.clientName,
      clientPhone: posData.clientPhone,
      staffId: posData.staffId,
      items: posData.items,
      subtotal,
      discountAmount: Number(posData.discountAmount || 0),
      discountCode: posData.discountCode,
      taxAmount,
      totalAmount,
      paymentMethod: posData.paymentMethod,
      splitDetails: posData.paymentMethod === 'split' ? {
        cash: posData.splitCash,
        upi: posData.splitUpi
      } : null
    });

    // Reset POS form
    setPosData({
      appointmentId: null,
      clientName: '',
      clientPhone: '',
      staffId: staff[0]?.id || '',
      items: [],
      discountAmount: 0,
      discountCode: '',
      paymentMethod: 'upi',
      splitCash: 0,
      splitUpi: 0
    });

    // Open Printable Receipt preview
    setViewInvoice(newInv);
    setActiveTab('invoices');
  };

  const handleCreateService = (e) => {
    e.preventDefault();
    if (!newServiceForm.name || !newServiceForm.price) return;
    addService(newServiceForm);
    setServiceModalOpen(false);
    setNewServiceForm({
      name: '',
      category: 'Hair Architecture',
      subcategory: 'Styling',
      durationMins: 45,
      price: 1500,
      description: '',
      isPopular: false
    });
  };

  const categories = ['All', ...new Set(services.map(s => s.category).filter(Boolean))];
  const billableAppointments = appointments.filter(
    a => a.status !== 'cancelled' && a.status !== 'completed'
  );
  const linkedAppointment = appointments.find(a => a.id === posData.appointmentId);

  const filteredServices = services.filter(srv => {
    const matchesCat = selectedCategory === 'All' || srv.category === selectedCategory;
    const matchesSearch = srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          srv.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. TOP TABS & CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-espresso-900/80 p-5 rounded-3xl border border-champagne-500/20 shadow-xl">
        <div className="flex items-center space-x-2 bg-espresso-950 p-1.5 rounded-2xl border border-champagne-500/20 text-xs font-mono">
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'pos'
                ? 'bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold shadow-md'
                : 'text-champagne-300 hover:text-champagne-100'
            }`}
          >
            ⚡ Express POS Checkout
          </button>
          <button
            onClick={() => setActiveTab('ratecard')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'ratecard'
                ? 'bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold shadow-md'
                : 'text-champagne-300 hover:text-champagne-100'
            }`}
          >
            📜 Rate Card Catalog
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'invoices'
                ? 'bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold shadow-md'
                : 'text-champagne-300 hover:text-champagne-100'
            }`}
          >
            🧾 Invoices History
          </button>
        </div>

        {activeTab === 'ratecard' && isAdmin && (
          <button
            onClick={() => setServiceModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-champagne-500/20 text-champagne-300 border border-champagne-500/30 hover:bg-champagne-500/30 text-xs font-mono"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service to Rate Card</span>
          </button>
        )}
      </div>

      {/* 2. TAB CONTENT */}
      {activeTab === 'pos' && (
        /* POS BILLING SUITE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Quick Item Catalog (Services + Retail Shelf) */}
          <div className="lg:col-span-7 bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-5 shadow-xl flex flex-col h-[750px]">
            {/* Search and Filters */}
            <div className="mb-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-champagne-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search service or retail product to add..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-2xl pl-10 pr-4 py-2 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-[11px] font-mono scrollbar-none">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xl whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-champagne-500/25 text-champagne-200 border border-champagne-500/40 font-semibold'
                        : 'bg-espresso-950 text-champagne-400 hover:text-champagne-200 border border-champagne-500/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Catalog Grid */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              <p className="text-[10px] font-mono uppercase tracking-wider text-champagne-400">
                Salon Rate Card Services
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredServices.map(srv => (
                  <div
                    key={srv.id}
                    onClick={() => addItemToPOS(srv, 'service')}
                    className="p-3 rounded-2xl bg-espresso-950/80 hover:bg-espresso-850 border border-champagne-500/20 hover:border-champagne-500/40 cursor-pointer transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <h4 className="text-xs font-medium text-warmIvory group-hover:text-champagne-300">
                          {srv.name}
                        </h4>
                      </div>
                      <p className="text-[10px] font-mono text-champagne-400/70 mt-1">
                        {srv.durationMins} mins • {srv.category}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between pt-2 border-t border-champagne-500/10">
                      <span className="font-mono text-xs font-semibold text-champagne-200">
                        ₹{srv.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-mono text-champagne-400 group-hover:text-amber-400 flex items-center space-x-1">
                        <span>+ Add</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Retail Products Add-on Section */}
              <div className="pt-4">
                <p className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 mb-2">
                  Take-Home Retail Shelf (Auto-Stock Deduction)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {inventory.filter(i => i.type === 'retail_shelf').map(item => (
                    <div
                      key={item.id}
                      onClick={() => addItemToPOS(item, 'retail_product')}
                      className="p-3 rounded-2xl bg-espresso-950/80 hover:bg-espresso-850 border border-purple-500/20 hover:border-purple-500/40 cursor-pointer transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          Retail Shelf
                        </span>
                        <h4 className="text-xs font-medium text-warmIvory mt-1">
                          {item.name}
                        </h4>
                        <p className="text-[10px] font-mono text-champagne-400/70">
                          Stock: {item.currentStock} {item.unitOfMeasure} left
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between pt-2 border-t border-champagne-500/10">
                        <span className="font-mono text-xs font-semibold text-champagne-200">
                          ₹{item.retailPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] font-mono text-purple-300 group-hover:text-purple-200">
                          + Add Product
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Active Bill & Checkout Station */}
          <div className="lg:col-span-5 bg-espresso-900/95 rounded-3xl border border-champagne-500/30 p-5 shadow-2xl flex flex-col justify-between min-h-[750px]">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-champagne-500/20">
                <div className="flex items-center space-x-2">
                  <Receipt className="w-5 h-5 text-champagne-400" />
                  <h3 className="font-serif text-lg text-warmIvory">Bill Checkout Station</h3>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Live POS
                </span>
              </div>

              {/* Load from Scheduled Booking / Client */}
              <div className="mt-3 space-y-2 bg-espresso-950/60 p-3 rounded-2xl border border-champagne-500/15">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-champagne-400">
                    Load Scheduled Booking
                  </label>
                  {linkedAppointment && (
                    <button
                      type="button"
                      onClick={() => setPosData(prev => ({ ...prev, appointmentId: null }))}
                      className="text-[10px] font-mono text-emerald-300 hover:text-champagne-200 underline"
                    >
                      Linked: {linkedAppointment.appointmentNumber} (Unlink)
                    </button>
                  )}
                </div>

                <select
                  value={posData.appointmentId || ''}
                  onChange={(e) => {
                    const selected = billableAppointments.find(a => a.id === e.target.value);
                    if (selected) loadAppointmentIntoPOS(selected);
                  }}
                  className="w-full bg-espresso-900 border border-champagne-500/25 rounded-xl px-3 py-2 text-xs font-mono text-champagne-100 focus:outline-none focus:border-champagne-400"
                >
                  <option value="">
                    {billableAppointments.length > 0
                      ? `Select booking to invoice (${billableAppointments.length} open)...`
                      : 'No open bookings in scheduler'}
                  </option>
                  {billableAppointments.map(apt => (
                    <option key={apt.id} value={apt.id}>
                      {apt.date} {apt.startTime} • {apt.clientName} ({(apt.serviceNames || [])[0] || 'Session'}) [{apt.status}]
                    </option>
                  ))}
                </select>

                {/* Registered Client Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-champagne-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Or search registered client by name / phone..."
                    value={clientLookupQuery}
                    onChange={(e) => setClientLookupQuery(e.target.value)}
                    className="w-full bg-espresso-900/70 border border-champagne-500/20 rounded-xl pl-8 pr-3 py-1.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none"
                  />
                </div>

                {clientLookupQuery.trim() && (
                  <div className="max-h-28 overflow-y-auto rounded-xl bg-espresso-900 border border-champagne-500/20 p-1 divide-y divide-champagne-500/10">
                    {clients
                      .filter(c =>
                        c.fullName?.toLowerCase().includes(clientLookupQuery.toLowerCase()) ||
                        c.phone?.includes(clientLookupQuery)
                      )
                      .slice(0, 8)
                      .map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setPosData(prev => ({
                              ...prev,
                              appointmentId: null,
                              clientName: c.fullName,
                              clientPhone: c.phone
                            }));
                            setClientLookupQuery('');
                          }}
                          className="w-full p-2 hover:bg-espresso-800 rounded-lg text-left flex items-center justify-between text-xs"
                        >
                          <span className="text-warmIvory">{c.fullName}</span>
                          <span className="text-champagne-400 font-mono text-[10px]">{c.phone}</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Guest Details Input */}
              <div className="mt-3 grid grid-cols-2 gap-2 bg-espresso-950/80 p-3 rounded-2xl border border-champagne-500/15">
                <div>
                  <label className="text-[9px] font-mono uppercase text-champagne-400/80 block">Guest Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Guest Name"
                    value={posData.clientName}
                    onChange={(e) => setPosData(prev => ({ ...prev, clientName: e.target.value }))}
                    className="w-full bg-transparent text-xs text-warmIvory focus:outline-none font-medium mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-champagne-400/80 block">WhatsApp Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9823112233"
                    value={posData.clientPhone}
                    onChange={(e) => setPosData(prev => ({ ...prev, clientPhone: e.target.value }))}
                    className="w-full bg-transparent text-xs text-warmIvory focus:outline-none font-mono mt-0.5"
                  />
                </div>
              </div>

              {/* Dingg Active Package & Loyalty Points Callout */}
              {(() => {
                const cleanPhone = (posData.clientPhone || '').replace(/[^0-9]/g, '');
                const matchedClient = clients.find(c => c.phone && c.phone.replace(/[^0-9]/g, '') === cleanPhone);
                const activePasses = clientPackages.filter(p => 
                  p.status === 'active' && 
                  (p.client_phone?.replace(/[^0-9]/g, '') === cleanPhone || (matchedClient && p.client_id === matchedClient.id))
                );

                if (!matchedClient && activePasses.length === 0) return null;

                return (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-xs font-mono space-y-1.5">
                    {matchedClient && matchedClient.loyaltyPoints > 0 && (
                      <div className="flex items-center justify-between text-purple-300">
                        <span className="flex items-center space-x-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>{matchedClient.loyaltyPoints} Loyalty Points</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setPosData(prev => ({ 
                            ...prev, 
                            discountAmount: Math.min(subtotal, matchedClient.loyaltyPoints),
                            discountCode: 'LOYALTY_PTS'
                          }))}
                          className="px-2 py-0.5 rounded bg-purple-500/20 hover:bg-purple-500/40 text-purple-200 border border-purple-500/30 text-[10px]"
                        >
                          Redeem ₹{matchedClient.loyaltyPoints}
                        </button>
                      </div>
                    )}

                    {activePasses.map(pass => (
                      <div key={pass.id} className="flex items-center justify-between pt-1 border-t border-purple-500/20 text-champagne-200">
                        <span className="truncate pr-2 text-[11px]">
                          🎁 {pass.package_name}: {pass.package_type === 'count_based' ? `${pass.remaining_credits} Sittings left` : `₹${pass.remaining_value} balance`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (pass.package_type === 'count_based') {
                              setPosData(prev => ({
                                ...prev,
                                paymentMethod: 'wallet',
                                discountAmount: subtotal,
                                discountCode: 'PKG_SITTING'
                              }));
                            } else {
                              setPosData(prev => ({
                                ...prev,
                                paymentMethod: 'wallet',
                                discountAmount: Math.min(subtotal, Number(pass.remaining_value || 0)),
                                discountCode: 'WALLET_DEBIT'
                              }));
                            }
                          }}
                          className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 border border-amber-500/30 text-[10px] shrink-0 font-bold"
                        >
                          {pass.package_type === 'count_based' ? 'Redeem Sitting' : 'Pay via Wallet'}
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Items List */}
              <div className="mt-4 max-h-[220px] overflow-y-auto space-y-2 pr-1">
                {posData.items.length === 0 ? (
                  <div className="text-center py-10 text-champagne-400/40 text-xs font-mono">
                    No items added yet. Click services or retail products from the left to add.
                  </div>
                ) : (
                  posData.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-espresso-950 border border-champagne-500/15 flex items-center justify-between text-xs"
                    >
                      <div className="flex-1 pr-2">
                        <p className="font-medium text-warmIvory truncate">{item.name}</p>
                        <span className="text-[10px] font-mono text-champagne-400/70">
                          ₹{item.unitPrice.toLocaleString('en-IN')} each
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        {/* Qty Controls */}
                        <div className="flex items-center bg-espresso-900 rounded-lg border border-champagne-500/20 px-1.5 py-0.5 font-mono text-xs">
                          <button
                            type="button"
                            onClick={() => updateItemQty(idx, item.quantity - 1)}
                            className="px-1 text-champagne-400 hover:text-champagne-100"
                          >
                            -
                          </button>
                          <span className="px-2 text-warmIvory">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateItemQty(idx, item.quantity + 1)}
                            className="px-1 text-champagne-400 hover:text-champagne-100"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-mono text-xs font-semibold text-warmIvory w-16 text-right">
                          ₹{item.totalPrice.toLocaleString('en-IN')}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-rose-400/70 hover:text-rose-300 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Totals & Payment Station */}
            <div className="pt-3 border-t border-champagne-500/20 space-y-3">
              
              {/* Discount Input */}
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-champagne-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    placeholder="Discount (₹)"
                    value={posData.discountAmount || ''}
                    onChange={(e) => setPosData(prev => ({ ...prev, discountAmount: Number(e.target.value || 0) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/20 rounded-xl pl-9 pr-3 py-1.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none font-mono"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Promo Code (optional)"
                  value={posData.discountCode}
                  onChange={(e) => setPosData(prev => ({ ...prev, discountCode: e.target.value.toUpperCase() }))}
                  className="w-1/2 bg-espresso-950 border border-champagne-500/20 rounded-xl px-3 py-1.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none font-mono uppercase"
                />
              </div>

              {/* Calculation Summary */}
              <div className="bg-espresso-950/70 rounded-2xl p-3 border border-champagne-500/15 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-champagne-400">
                  <span>Gross Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {posData.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount Applied</span>
                    <span>-₹{Number(posData.discountAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-champagne-400">
                  <span>GST (18% CGST + SGST)</span>
                  <span>₹{taxAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-warmIvory pt-1.5 border-t border-champagne-500/10">
                  <span>Grand Total</span>
                  <span className="font-serif text-base text-champagne-200">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-[10px] font-mono uppercase text-champagne-400 mb-1 block">
                  Tender Payment Method
                </label>
                <div className="grid grid-cols-5 gap-1.5 text-xs font-mono">
                  {[
                    { id: 'upi', label: 'UPI / QR', icon: QrCode },
                    { id: 'cash', label: 'Cash', icon: Banknote },
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'wallet', label: 'Wallet', icon: Sparkles },
                    { id: 'split', label: 'Split', icon: Percent }
                  ].map(method => {
                    const Icon = method.icon;
                    const isSelected = posData.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPosData(prev => ({ ...prev, paymentMethod: method.id }))}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-gradient-to-br from-champagne-500/25 to-amber-600/25 border-champagne-400 text-champagne-100 font-bold'
                            : 'bg-espresso-950 border-champagne-500/20 text-champagne-400 hover:text-champagne-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 mb-1" />
                        <span className="text-[10px]">{method.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Complete & Send WhatsApp Button */}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={posData.items.length === 0}
                className="w-full inline-flex items-center justify-center space-x-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-600 text-espresso-950 font-bold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50"
              >
                <span>Finalize Bill & Dispatch WhatsApp Receipt</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          </div>

        </div>
      )}

      {/* RATE CARD VIEW */}
      {activeTab === 'ratecard' && (
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl text-warmIvory">Brown by Bhumika Studio Rate Card</h3>
              <p className="text-xs text-champagne-400/80 font-mono mt-0.5">
                Official pricing catalog transcribed for unisex salon, hair, skin, nails & bridal
              </p>
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto text-xs font-mono">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl transition-all ${
                    selectedCategory === cat
                      ? 'bg-champagne-500/25 text-champagne-200 border border-champagne-500/40 font-semibold'
                      : 'bg-espresso-950 text-champagne-400 hover:text-champagne-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredServices.map(srv => (
              <div
                key={srv.id}
                className="p-5 rounded-2xl bg-espresso-950/80 border border-champagne-500/20 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-mono text-champagne-400 uppercase tracking-widest">
                      {srv.category}
                    </span>
                    {srv.isPopular && (
                      <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Signature
                      </span>
                    )}
                  </div>
                  <h4 className="font-serif text-base text-warmIvory mt-1">
                    {srv.name}
                  </h4>
                  <p className="text-xs text-champagne-300/70 mt-1 leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-champagne-500/10 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs font-mono text-champagne-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{srv.durationMins} mins</span>
                  </div>
                  <div className="font-serif text-lg text-champagne-200 font-medium">
                    ₹{srv.price.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INVOICES HISTORY VIEW */}
      {activeTab === 'invoices' && (
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl text-warmIvory">Billed Invoices History</h3>
              <p className="text-xs text-champagne-400/80 font-mono">
                Official fiscal audit records & WhatsApp delivery status
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-espresso-950 text-champagne-400 uppercase text-[10px] tracking-wider border-b border-champagne-500/20">
                <tr>
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Date & Time</th>
                  <th className="p-3.5">Client</th>
                  <th className="p-3.5">Payment</th>
                  <th className="p-3.5 text-right">Amount</th>
                  <th className="p-3.5 text-center">WhatsApp Sent</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-espresso-850/60 transition-colors">
                    <td className="p-3.5 font-semibold text-warmIvory">{inv.invoiceNumber}</td>
                    <td className="p-3.5 text-champagne-400">
                      {new Date(inv.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3.5">
                      <span className="text-warmIvory font-medium block">{inv.clientName}</span>
                      <span className="text-[10px] text-champagne-400/70">+{inv.clientPhone}</span>
                    </td>
                    <td className="p-3.5">
                      <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-espresso-950 text-champagne-300 border border-champagne-500/20">
                        {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-serif text-sm font-semibold text-warmIvory">
                      ₹{inv.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5 text-center">
                      {inv.whatsappReceiptSent ? (
                        <span className="inline-flex items-center space-x-1 text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/30">
                          <Check className="w-3 h-3" />
                          <span>Delivered</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-champagne-400/60">Not sent</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => setViewInvoice(inv)}
                        title="Print / View Receipt"
                        className="p-1.5 rounded-lg bg-espresso-950 hover:bg-espresso-800 text-champagne-300 border border-champagne-500/20 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => triggerWhatsAppMessage({
                          phone: inv.clientPhone,
                          clientName: inv.clientName,
                          type: 'invoice_receipt',
                          details: {
                            invoiceNumber: inv.invoiceNumber,
                            totalAmount: inv.totalAmount,
                            paymentMethod: inv.paymentMethod.toUpperCase()
                          }
                        })}
                        title="Re-send WhatsApp Invoice"
                        className="p-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900 text-emerald-400 border border-emerald-500/30 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PRINTABLE RECEIPT MODAL */}
      {viewInvoice && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-md w-full bg-white text-gray-900 rounded-3xl p-6 shadow-2xl my-8 font-sans">
            
            {/* Action Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4 print:hidden">
              <span className="text-xs font-mono uppercase tracking-wider text-gray-500">
                Official Studio Tax Invoice
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-mono flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={() => setViewInvoice(null)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Receipt Body */}
            <div className="text-center mb-4">
              <h2 className="font-serif text-xl tracking-[0.15em] font-bold uppercase text-gray-950">
                BROWN BY BHŪMIKA
              </h2>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                Haute Unisex Salon • Goodluck Chowk, FC Road, Pune
              </p>
              <p className="text-[10px] font-mono text-gray-500">
                GSTIN: 27AABCB1234F1Z6 • Phone: +91 86690 78497
              </p>
            </div>

            <div className="border-t border-b border-dashed border-gray-300 py-2.5 my-3 text-[11px] font-mono text-gray-700 flex justify-between">
              <div>
                <p><strong>Inv #:</strong> {viewInvoice.invoiceNumber}</p>
                <p><strong>Guest:</strong> {viewInvoice.clientName}</p>
              </div>
              <div className="text-right">
                <p><strong>Date:</strong> {new Date(viewInvoice.createdAt).toLocaleDateString('en-IN')}</p>
                <p><strong>Mode:</strong> {viewInvoice.paymentMethod?.toUpperCase()}</p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-1.5 my-3 text-xs">
              {viewInvoice.items?.map((item, i) => (
                <div key={i} className="flex justify-between font-mono">
                  <span>{item.quantity}x {item.name}</span>
                  <span>₹{item.totalPrice?.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-dashed border-gray-300 pt-2 space-y-1 text-xs font-mono">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{viewInvoice.subtotal?.toLocaleString('en-IN')}</span>
              </div>
              {viewInvoice.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-₹{viewInvoice.discountAmount?.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>18% GST</span>
                <span>₹{viewInvoice.taxAmount?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-950 pt-2 border-t border-gray-900">
                <span>TOTAL PAID</span>
                <span>₹{viewInvoice.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="mt-5 text-center text-[10px] text-gray-500 italic">
              "Look Good • Feel Good • Be You"<br />
              Thank you for trusting Brown by Bhumika!
            </div>
          </div>
        </div>
      )}

      {/* 4. ADD SERVICE TO RATE CARD MODAL */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-serif text-xl text-warmIvory mb-4">Add Service to Rate Card</h3>
            <form onSubmit={handleCreateService} className="space-y-3">
              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={newServiceForm.name}
                  onChange={(e) => setNewServiceForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                  placeholder="e.g. Japanese Scalp Oxygen Detox Spa"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Category</label>
                  <select
                    value={newServiceForm.category}
                    onChange={(e) => setNewServiceForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono text-champagne-400 block mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={newServiceForm.durationMins}
                    onChange={(e) => setNewServiceForm(prev => ({ ...prev, durationMins: Number(e.target.value) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Price (₹ INR) *</label>
                <input
                  type="number"
                  required
                  value={newServiceForm.price}
                  onChange={(e) => setNewServiceForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newServiceForm.description}
                  onChange={(e) => setNewServiceForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl p-3 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
