import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured, localStore } from '../services/supabaseClient';
import { appointmentService } from '../services/appointmentService';
import { billingService } from '../services/billingService';
import { inventoryService } from '../services/inventoryService';
import { clientService } from '../services/clientService';
import { staffService } from '../services/staffService';
import { cashRegisterService } from '../services/cashRegisterService';
import { packageService } from '../services/packageService';
import { leadService } from '../services/leadService';
import { recipeService } from '../services/recipeService';

const SalonContext = createContext(null);

function clearLegacyDummyCache() {
  if (localStore.get('clean_db_v1', false)) return;
  [
    'staff',
    'services',
    'clients',
    'appointments',
    'invoices',
    'inventory',
    'inventory_logs',
    'campaigns',
    'whatsapp_logs',
    'cash_register',
    'petty_cash_txs',
    'packages',
    'client_packages',
    'leads',
    'recipes'
  ].forEach((k) => localStore.remove(k));
  localStore.set('clean_db_v1', true);
}

export function SalonProvider({ children }) {
  clearLegacyDummyCache();

  // Core Operational States (live from Supabase, no dummy seed defaults)
  const [staff, setStaff] = useState(() => localStore.get('staff', []));
  const [services, setServices] = useState(() => localStore.get('services', []));
  const [clients, setClients] = useState(() => localStore.get('clients', []));
  const [appointments, setAppointments] = useState(() => localStore.get('appointments', []));
  const [invoices, setInvoices] = useState(() => localStore.get('invoices', []));
  const [inventory, setInventory] = useState(() => localStore.get('inventory', []));
  const [inventoryLogs, setInventoryLogs] = useState(() => localStore.get('inventory_logs', []));
  const [campaigns, setCampaigns] = useState(() => localStore.get('campaigns', []));
  const [whatsAppLogs, setWhatsAppLogs] = useState(() => localStore.get('whatsapp_logs', []));

  // Enterprise Dingg Modules States
  const [cashRegister, setCashRegister] = useState(() => localStore.get('cash_register', null));
  const [pettyCashTxs, setPettyCashTxs] = useState(() => localStore.get('petty_cash_txs', []));
  const [packages, setPackages] = useState(() => localStore.get('packages', []));
  const [clientPackages, setClientPackages] = useState(() => localStore.get('client_packages', []));
  const [leads, setLeads] = useState(() => localStore.get('leads', []));
  const [recipes, setRecipes] = useState(() => localStore.get('recipes', []));

  const [loading, setLoading] = useState(false);

  // Global WhatsApp Trigger Modal State
  const [whatsAppModalData, setWhatsAppModalData] = useState(null);

  // Sync to local cache
  useEffect(() => { localStore.set('staff', staff); }, [staff]);
  useEffect(() => { localStore.set('services', services); }, [services]);
  useEffect(() => { localStore.set('clients', clients); }, [clients]);
  useEffect(() => { localStore.set('appointments', appointments); }, [appointments]);
  useEffect(() => { localStore.set('invoices', invoices); }, [invoices]);
  useEffect(() => { localStore.set('inventory', inventory); }, [inventory]);
  useEffect(() => { localStore.set('inventory_logs', inventoryLogs); }, [inventoryLogs]);
  useEffect(() => { localStore.set('campaigns', campaigns); }, [campaigns]);
  useEffect(() => { localStore.set('whatsapp_logs', whatsAppLogs); }, [whatsAppLogs]);
  useEffect(() => { localStore.set('cash_register', cashRegister); }, [cashRegister]);
  useEffect(() => { localStore.set('petty_cash_txs', pettyCashTxs); }, [pettyCashTxs]);
  useEffect(() => { localStore.set('packages', packages); }, [packages]);
  useEffect(() => { localStore.set('client_packages', clientPackages); }, [clientPackages]);
  useEffect(() => { localStore.set('leads', leads); }, [leads]);
  useEffect(() => { localStore.set('recipes', recipes); }, [recipes]);

  // LIVE SUPABASE FETCH & REALTIME SUBSCRIPTION
  const loadLiveSupabaseData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setLoading(true);
    try {
      const [
        { data: srvData },
        { data: cliData },
        { data: aptData },
        { data: invData },
        { data: stockData },
        { data: logData },
        { data: profileData },
        { data: campData },
        { data: waData },
        regResult,
        pkgResult,
        cliPkgResult,
        leadResult,
        recipeResult
      ] = await Promise.all([
        supabase.from('services').select('*'),
        supabase.from('clients').select('*'),
        supabase.from('appointments').select('*').order('date', { ascending: true }),
        supabase.from('invoices').select('*, items:invoice_items(*)').order('created_at', { ascending: false }),
        supabase.from('inventory_items').select('*').order('name', { ascending: true }),
        supabase.from('inventory_logs').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('role', { ascending: true }).order('full_name', { ascending: true }),
        supabase.from('marketing_campaigns').select('*').order('created_at', { ascending: false }),
        supabase.from('whatsapp_logs').select('*').order('created_at', { ascending: false }),
        cashRegisterService.getTodayRegister(),
        packageService.getCatalog(),
        packageService.getAllClientPackages(),
        leadService.getAll(),
        recipeService.getAll()
      ]);

      if (profileData) {
        setStaff(profileData.map(p => ({
          id: p.id,
          email: p.email,
          fullName: p.full_name,
          phone: p.phone,
          role: p.role,
          roleTitle: p.role_title,
          avatar: p.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          commissionRate: p.commission_rate,
          specialties: p.specialties || ['Hair Architecture'],
          shiftStart: p.shift_start ? p.shift_start.slice(0, 5) : '10:00',
          shiftEnd: p.shift_end ? p.shift_end.slice(0, 5) : '20:00',
          workingDays: p.working_days || ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          bio: p.bio || '',
          isActive: p.is_active !== false
        })));
      }

      if (srvData) {
        setServices(srvData.map(s => ({
          id: s.id,
          name: s.name,
          category: s.category,
          subcategory: s.subcategory || '',
          durationMins: Number(s.duration_mins ?? s.durationMins ?? 45),
          price: Number(s.price || 0),
          gstRate: Number(s.gst_rate ?? s.gstRate ?? 18),
          description: s.description || '',
          isPopular: Boolean(s.is_popular ?? s.isPopular),
          isActive: s.is_active !== false
        })));
      }
      if (cliData) {
        setClients(cliData.map(c => ({
          id: c.id,
          fullName: c.full_name,
          phone: c.phone,
          email: c.email,
          gender: c.gender,
          notes: c.notes,
          totalVisits: c.total_visits,
          totalSpend: c.total_spend,
          lastVisitAt: c.last_visit_at,
          tags: c.tags || [],
          loyaltyPoints: c.loyalty_points || 0,
          membershipTier: c.membership_tier || 'Classic Club'
        })));
      }
      if (aptData) {
        setAppointments(aptData.map(a => ({
          id: a.id,
          appointmentNumber: a.appointment_number,
          clientId: a.client_id,
          clientName: a.client_name,
          clientPhone: a.client_phone,
          staffId: a.staff_id,
          staffName: a.staff_name,
          date: a.date,
          startTime: a.start_time ? String(a.start_time).slice(0, 5) : '',
          endTime: a.end_time ? String(a.end_time).slice(0, 5) : '',
          durationMins: a.duration_mins,
          serviceIds: a.service_ids,
          serviceNames: a.service_names,
          totalEstimatedAmount: a.total_estimated_amount,
          status: a.status,
          source: a.source,
          notes: a.notes,
          createdAt: a.created_at
        })));
      }
      if (invData) {
        setInvoices(invData.map(i => ({
          id: i.id,
          invoiceNumber: i.invoice_number,
          appointmentId: i.appointment_id,
          clientId: i.client_id,
          clientName: i.client_name,
          clientPhone: i.client_phone,
          staffId: i.staff_id,
          subtotal: i.subtotal,
          discountAmount: i.discount_amount,
          discountCode: i.discount_code,
          taxAmount: i.tax_amount,
          totalAmount: i.total_amount,
          paymentMethod: i.payment_method,
          splitDetails: i.split_details,
          status: i.status,
          whatsappReceiptSent: i.whatsapp_receipt_sent,
          createdAt: i.created_at,
          items: i.items || []
        })));
      }
      if (stockData) {
        setInventory(stockData.map(s => ({
          id: s.id,
          name: s.name,
          sku: s.sku,
          category: s.category,
          type: s.type,
          unitOfMeasure: s.unit_of_measure,
          currentStock: s.current_stock,
          minThreshold: s.min_threshold_warning,
          costPerUnit: s.cost_per_unit,
          retailPrice: s.retail_price,
          supplierName: s.supplier_name,
          supplierPhone: s.supplier_phone,
          lastRestockedAt: s.last_restocked_at
        })));
      }
      if (logData) {
        setInventoryLogs(logData.map(l => ({
          id: l.id,
          itemId: l.item_id,
          itemName: l.item_name || 'Inventory Item',
          changeQuantity: l.change_quantity,
          type: l.type,
          referenceAppointmentNumber: l.reference_appointment_id,
          referenceInvoiceNumber: l.reference_invoice_id,
          notes: l.notes,
          loggedBy: l.logged_by,
          createdAt: l.created_at
        })));
      }
      if (campData) {
        setCampaigns(campData.map(c => ({
          id: c.id,
          campaignName: c.campaign_name,
          targetSegment: c.target_segment,
          messageTemplate: c.message_template,
          totalAudience: c.total_audience,
          status: c.status,
          createdAt: c.created_at
        })));
      }
      if (waData) {
        setWhatsAppLogs(waData.map(w => ({
          id: w.id,
          clientPhone: w.client_phone,
          clientName: w.client_name,
          type: w.type,
          message: w.message_body,
          status: w.status,
          sentAt: w.created_at
        })));
      }

      // Populate Modules
      setCashRegister(regResult?.data?.register || null);
      setPettyCashTxs(regResult?.data?.transactions || []);
      if (pkgResult?.data) setPackages(pkgResult.data);
      if (cliPkgResult?.data) setClientPackages(cliPkgResult.data);
      if (leadResult?.data) setLeads(leadResult.data);
      if (recipeResult?.data) setRecipes(recipeResult.data);

    } catch (err) {
      console.warn("Live Supabase fetch notice (operating seamlessly on cached state):", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLiveSupabaseData();

    // Setup Supabase Realtime channel
    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('salon-db-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => {
          loadLiveSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices' }, () => {
          loadLiveSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_items' }, () => {
          loadLiveSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cash_registers' }, () => {
          loadLiveSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cash_register_transactions' }, () => {
          loadLiveSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'leads_enquiries' }, () => {
          loadLiveSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'client_packages' }, () => {
          loadLiveSupabaseData();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [loadLiveSupabaseData]);

  // -------------------------------------------------------------
  // CLIENT ACTIONS (LIVE SUPABASE + OPTIMISTIC UI)
  // -------------------------------------------------------------
  const findOrCreateClient = async (name, phone, additional = {}) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    let existing = clients.find(c => c.phone.replace(/[^0-9]/g, '') === cleanPhone);

    if (existing) {
      if (additional.notes || additional.email) {
        existing = { ...existing, ...additional };
        setClients(prev => prev.map(c => c.id === existing.id ? existing : c));
        if (isSupabaseConfigured && supabase) {
          await clientService.update(existing.id, additional);
        }
      }
      return existing;
    }

    const newClient = {
      id: `cli-${Date.now()}`,
      fullName: name,
      phone: cleanPhone,
      email: additional.email || '',
      gender: additional.gender || 'female',
      notes: additional.notes || '',
      totalVisits: 1,
      totalSpend: 0,
      lastVisitAt: new Date().toISOString(),
      tags: additional.tags || ['New Guest'],
      loyaltyPoints: 150,
      membershipTier: 'Classic Club'
    };

    setClients(prev => [newClient, ...prev]);

    if (isSupabaseConfigured && supabase) {
      const { data: created } = await clientService.findOrCreate(name, cleanPhone, additional);
      if (created) {
        setClients(prev => prev.map(c => c.id === newClient.id ? { ...c, id: created.id } : c));
        return created;
      }
    }

    return newClient;
  };

  const updateClient = async (id, updates) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    if (isSupabaseConfigured && supabase) {
      await clientService.update(id, updates);
    }
  };

  // -------------------------------------------------------------
  // APPOINTMENT ACTIONS (LIVE SUPABASE + OPTIMISTIC UI)
  // -------------------------------------------------------------
  const addAppointment = async (aptData) => {
    const client = await findOrCreateClient(aptData.clientName, aptData.clientPhone, {
      notes: aptData.notes
    });

    const appointmentNumber = `BHM-${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;

    const newApt = {
      id: `apt-${Date.now()}`,
      appointmentNumber,
      clientId: client.id,
      clientName: aptData.clientName,
      clientPhone: aptData.clientPhone,
      staffId: aptData.staffId || staff[0]?.id || null,
      staffName: aptData.staffName || staff.find(s => s.id === aptData.staffId)?.fullName || 'Assigned Stylist',
      date: aptData.date || new Date().toISOString().split('T')[0],
      startTime: aptData.startTime || '12:00',
      endTime: aptData.endTime || '13:00',
      durationMins: aptData.durationMins || 60,
      serviceIds: aptData.serviceIds || [],
      serviceNames: aptData.serviceNames || [],
      totalEstimatedAmount: Number(aptData.totalEstimatedAmount || 0),
      status: aptData.status || 'confirmed',
      source: aptData.source || 'walk_in',
      notes: aptData.notes || '',
      createdAt: new Date().toISOString()
    };

    setAppointments(prev => [newApt, ...prev]);

    if (isSupabaseConfigured && supabase) {
      const { data: liveApt } = await appointmentService.create({
        ...aptData,
        clientId: client.id
      });
      if (liveApt) {
        setAppointments(prev => prev.map(a => a.id === newApt.id ? { ...a, id: liveApt.id, appointmentNumber: liveApt.appointment_number } : a));
      }
    }

    // Trigger WhatsApp confirmation
    triggerWhatsAppMessage({
      phone: aptData.clientPhone,
      clientName: aptData.clientName,
      type: 'booking_confirmation',
      details: {
        date: newApt.date,
        time: newApt.startTime,
        services: newApt.serviceNames.join(', '),
        staffName: newApt.staffName
      }
    });

    return newApt;
  };

  const updateAppointmentStatus = async (id, newStatus) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    if (isSupabaseConfigured && supabase) {
      await appointmentService.updateStatus(id, newStatus);
    }
  };

  const updateAppointment = async (id, updates) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    if (isSupabaseConfigured && supabase) {
      await appointmentService.update(id, updates);
    }
  };

  const deleteAppointment = async (id) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
    if (isSupabaseConfigured && supabase) {
      await appointmentService.delete(id);
    }
  };

  // -------------------------------------------------------------
  // STAFF & ARTIST ROSTER ACTIONS
  // -------------------------------------------------------------
  const addStaff = async (staffData) => {
    const newStaff = {
      id: `staff-${Date.now()}`,
      email: staffData.email,
      fullName: staffData.fullName,
      phone: staffData.phone || '',
      role: staffData.role || 'staff',
      roleTitle: staffData.roleTitle || 'Senior Stylist',
      avatar: staffData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      commissionRate: Number(staffData.commissionRate || 10.0),
      specialties: staffData.specialties || ['Hair Architecture'],
      shiftStart: staffData.shiftStart || '10:00',
      shiftEnd: staffData.shiftEnd || '20:00',
      workingDays: staffData.workingDays || ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      bio: staffData.bio || '',
      isActive: true
    };
    setStaff(prev => [...prev, newStaff]);

    if (isSupabaseConfigured && supabase) {
      const { data: created } = await staffService.create(staffData);
      if (created) {
        setStaff(prev => prev.map(s => s.id === newStaff.id ? { ...s, id: created.id } : s));
      }
    }
    return newStaff;
  };

  const updateStaff = async (id, updates) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    if (isSupabaseConfigured && supabase) {
      const dbUpdates = {};
      if (updates.fullName) dbUpdates.full_name = updates.fullName;
      if (updates.roleTitle) dbUpdates.role_title = updates.roleTitle;
      if (updates.phone) dbUpdates.phone = updates.phone;
      if (updates.commissionRate !== undefined) dbUpdates.commission_rate = updates.commissionRate;
      if (updates.specialties) dbUpdates.specialties = updates.specialties;
      if (updates.shiftStart) dbUpdates.shift_start = updates.shiftStart;
      if (updates.shiftEnd) dbUpdates.shift_end = updates.shiftEnd;
      if (updates.workingDays) dbUpdates.working_days = updates.workingDays;
      if (updates.bio !== undefined) dbUpdates.bio = updates.bio;
      if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
      await staffService.update(id, dbUpdates);
    }
  };

  const toggleStaffDuty = async (id) => {
    const member = staff.find(s => s.id === id);
    if (!member) return;
    const newStatus = !member.isActive;
    setStaff(prev => prev.map(s => s.id === id ? { ...s, isActive: newStatus } : s));
    if (isSupabaseConfigured && supabase) {
      await staffService.toggleDuty(id, newStatus);
    }
  };

  const deleteStaff = async (id) => {
    setStaff(prev => prev.filter(s => s.id !== id));
    if (isSupabaseConfigured && supabase) {
      await staffService.delete(id);
    }
  };

  // -------------------------------------------------------------
  // RATE CARD ACTIONS
  // -------------------------------------------------------------
  const addService = async (srvData) => {
    const newService = {
      id: `srv-${Date.now()}`,
      name: srvData.name,
      category: srvData.category || 'Hair Architecture',
      subcategory: srvData.subcategory || 'General',
      durationMins: Number(srvData.durationMins || 45),
      price: Number(srvData.price || 0),
      gstRate: 18,
      isPopular: Boolean(srvData.isPopular),
      description: srvData.description || ''
    };
    setServices(prev => [newService, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('services').insert([{
        name: newService.name,
        category: newService.category,
        subcategory: newService.subcategory,
        duration_mins: newService.durationMins,
        price: newService.price,
        description: newService.description,
        is_popular: newService.isPopular
      }]);
    }
    return newService;
  };

  // -------------------------------------------------------------
  // POS BILLING ACTIONS (LIVE SUPABASE + INVENTORY & REGISTER)
  // -------------------------------------------------------------
  const createInvoice = async (invData) => {
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    let resolvedClientId = invData.clientId || null;
    if (!resolvedClientId && invData.clientName && invData.clientPhone) {
      const matchedOrCreated = await findOrCreateClient(invData.clientName, invData.clientPhone);
      if (matchedOrCreated?.id && !String(matchedOrCreated.id).startsWith('cli-')) {
        resolvedClientId = matchedOrCreated.id;
      }
    }

    const newInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      appointmentId: invData.appointmentId || null,
      clientId: resolvedClientId,
      clientName: invData.clientName,
      clientPhone: invData.clientPhone,
      staffId: invData.staffId || null,
      subtotal: Number(invData.subtotal || 0),
      discountAmount: Number(invData.discountAmount || 0),
      discountCode: invData.discountCode || null,
      taxAmount: Number(invData.taxAmount || 0),
      totalAmount: Number(invData.totalAmount || 0),
      paymentMethod: invData.paymentMethod || 'upi',
      splitDetails: invData.splitDetails || null,
      status: 'paid',
      whatsappReceiptSent: false,
      createdAt: new Date().toISOString(),
      items: invData.items || []
    };

    setInvoices(prev => [newInvoice, ...prev]);
    if (invData.appointmentId) {
      setAppointments(prev => prev.map(a => a.id === invData.appointmentId ? { ...a, status: 'completed' } : a));
    }

    if (isSupabaseConfigured && supabase) {
      const { data: liveInvoice } = await billingService.createInvoice({
        ...invData,
        clientId: resolvedClientId,
        items: invData.items
      });
      if (liveInvoice) {
        setInvoices(prev => prev.map(i => i.id === newInvoice.id ? { ...i, id: liveInvoice.id, invoiceNumber: liveInvoice.invoice_number } : i));
      }
      // Reload updated register & inventory logs
      loadLiveSupabaseData();
    }

    // Trigger WhatsApp digital receipt modal
    triggerWhatsAppMessage({
      phone: newInvoice.clientPhone,
      clientName: newInvoice.clientName,
      type: 'invoice_receipt',
      details: {
        invoiceNumber: newInvoice.invoiceNumber,
        totalAmount: newInvoice.totalAmount,
        paymentMethod: newInvoice.paymentMethod.toUpperCase(),
        itemCount: newInvoice.items.length
      }
    });

    return newInvoice;
  };

  const markInvoiceWhatsAppSent = async (invId) => {
    setInvoices(prev => prev.map(inv => inv.id === invId ? { ...inv, whatsappReceiptSent: true } : inv));
    if (isSupabaseConfigured && supabase) {
      await billingService.markWhatsAppSent(invId);
    }
  };

  // -------------------------------------------------------------
  // INVENTORY & STOCK LOGS ACTIONS
  // -------------------------------------------------------------
  const recordStockMovement = async (itemId, changeQty, type, notes = '', refApt = '', refInv = '', loggedBy = 'Bhumika') => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;

    const newStock = Math.max(0, Number(item.currentStock) + Number(changeQty));

    setInventory(prev => prev.map(i => i.id === itemId ? { ...i, currentStock: newStock } : i));

    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      itemId,
      itemName: item.name,
      changeQuantity: Number(changeQty),
      type,
      referenceAppointmentNumber: refApt,
      referenceInvoiceNumber: refInv,
      notes,
      loggedBy,
      createdAt: new Date().toISOString()
    };
    setInventoryLogs(prev => [newLog, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await inventoryService.recordMovement({
        itemId,
        changeQty,
        type,
        notes,
        loggedBy
      });
    }
  };

  const addInventoryItem = async (itemData) => {
    const newItem = {
      id: `inv-${Date.now()}`,
      name: itemData.name,
      sku: itemData.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      category: itemData.category || 'Retail Products',
      type: itemData.type || 'retail_shelf',
      unitOfMeasure: itemData.unitOfMeasure || 'bottles',
      currentStock: Number(itemData.currentStock || 0),
      minThreshold: Number(itemData.minThreshold || 5),
      costPerUnit: Number(itemData.costPerUnit || 0),
      retailPrice: Number(itemData.retailPrice || 0),
      supplierName: itemData.supplierName || 'Esskay Beauty Hub',
      supplierPhone: itemData.supplierPhone || '+91 98220 99881',
      lastRestockedAt: new Date().toISOString().split('T')[0]
    };
    setInventory(prev => [newItem, ...prev]);

    if (isSupabaseConfigured && supabase) {
      const { data: created } = await inventoryService.create(itemData);
      if (created) {
        setInventory(prev => prev.map(i => i.id === newItem.id ? { ...i, id: created.id } : i));
      }
    }
    return newItem;
  };

  // -------------------------------------------------------------
  // CASH REGISTER & PETTY CASH (DINGG Z-REPORT)
  // -------------------------------------------------------------
  const openRegister = async ({ openingCash = 2000, openedBy = 'Bhumika Chawla', notes = '' }) => {
    const { data: newReg, error } = await cashRegisterService.openRegister({ openingCash, openedBy, notes });
    if (newReg) {
      setCashRegister(newReg);
      setPettyCashTxs([]);
    }
    return { data: newReg, error };
  };

  const addPettyCashTransaction = async (txData) => {
    if (!cashRegister?.id) return { error: new Error('No open cash register found for today') };

    const { data: tx, error } = await cashRegisterService.addTransaction({
      registerId: cashRegister.id,
      ...txData
    });

    if (tx) {
      setPettyCashTxs(prev => [tx, ...prev]);
      const newExp = Number(cashRegister.total_expenses || 0) + Number(txData.amount);
      const newExpectedCash = Math.max(0, Number(cashRegister.opening_cash || 0) + Number(cashRegister.cash_sales || 0) - newExp);
      setCashRegister(prev => ({
        ...prev,
        total_expenses: newExp,
        expected_cash: newExpectedCash
      }));
    }
    return { data: tx, error };
  };

  const closeRegister = async ({ actualCash, notes, closedBy }) => {
    if (!cashRegister?.id) return { error: new Error('No open register to close') };

    const { data: closedReg, error } = await cashRegisterService.closeRegister({
      registerId: cashRegister.id,
      actualCash,
      notes,
      closedBy
    });

    if (closedReg) {
      setCashRegister(closedReg);
    }
    return { data: closedReg, error };
  };

  // -------------------------------------------------------------
  // PACKAGES & MEMBERSHIPS (DINGG PACKAGES & WALLETS)
  // -------------------------------------------------------------
  const createPackage = async (pkgData) => {
    const { data: newPkg, error } = await packageService.createPackage(pkgData);
    if (newPkg) {
      setPackages(prev => [...prev, newPkg]);
    }
    return { data: newPkg, error };
  };

  const issuePackage = async (issueData) => {
    const { data: issued, error } = await packageService.issuePackage(issueData);
    if (issued) {
      setClientPackages(prev => [issued, ...prev]);
    }
    return { data: issued, error };
  };

  const redeemPackageCredit = async (clientPackageId, credits = 1, serviceName = '') => {
    const { data: updated, error } = await packageService.redeemCredit(clientPackageId, credits, serviceName);
    if (updated) {
      setClientPackages(prev => prev.map(cp => cp.id === clientPackageId ? updated : cp));
    }
    return { data: updated, error };
  };

  const debitPackageWallet = async (clientPackageId, amount) => {
    const { data: updated, error } = await packageService.debitWallet(clientPackageId, amount);
    if (updated) {
      setClientPackages(prev => prev.map(cp => cp.id === clientPackageId ? updated : cp));
    }
    return { data: updated, error };
  };

  // -------------------------------------------------------------
  // LEADS & INBOUND ENQUIRIES (DINGG LEADS PIPELINE)
  // -------------------------------------------------------------
  const createLead = async (leadData) => {
    const { data: newLead, error } = await leadService.create(leadData);
    if (newLead) {
      setLeads(prev => [newLead, ...prev]);
    }
    return { data: newLead, error };
  };

  const updateLeadStage = async (leadId, stage) => {
    const { data: updated, error } = await leadService.updateStage(leadId, stage);
    if (updated) {
      setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
    } else {
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage } : l));
    }
    return { data: updated, error };
  };

  const updateLead = async (leadId, updates) => {
    const { data: updated, error } = await leadService.update(leadId, updates);
    if (updated) {
      setLeads(prev => prev.map(l => l.id === leadId ? updated : l));
    }
    return { data: updated, error };
  };

  const deleteLead = async (leadId) => {
    setLeads(prev => prev.filter(l => l.id !== leadId));
    if (isSupabaseConfigured && supabase) {
      await leadService.delete(leadId);
    }
  };

  // -------------------------------------------------------------
  // SERVICE RECIPES (DINGG CHEMICAL AUTO-CONSUMPTION BOM)
  // -------------------------------------------------------------
  const createRecipe = async (recipeData) => {
    const { data: newRecipe, error } = await recipeService.createRecipe(recipeData);
    if (newRecipe) {
      setRecipes(prev => [...prev, newRecipe]);
    }
    return { data: newRecipe, error };
  };

  const deleteRecipe = async (recipeId) => {
    setRecipes(prev => prev.filter(r => r.id !== recipeId));
    if (isSupabaseConfigured && supabase) {
      await recipeService.deleteRecipe(recipeId);
    }
  };

  // -------------------------------------------------------------
  // WHATSAPP TRIGGER & MESSAGING ENGINE
  // -------------------------------------------------------------
  const generateWhatsAppMessage = ({ type, clientName, details = {} }) => {
    const salonName = "Brown by Bhumika";
    const address = "Goodluck Chowk, FC Road, Pune";
    const googleReviewUrl = "https://g.page/r/brownbybhumika/review";

    switch (type) {
      case 'booking_confirmation':
        return (
          `*Appointment Confirmed - ${salonName}* ✨\n\n` +
          `Hello ${clientName || 'Valued Guest'},\n` +
          `Your luxury session has been scheduled with us:\n\n` +
          `📅 *Date:* ${details.date || 'Today'}\n` +
          `⏰ *Time:* ${details.time || 'Confirmed'}\n` +
          `✂️ *Services:* ${details.services || 'Requested Services'}\n` +
          `👤 *Master Stylist:* ${details.staffName || 'Bhumika'}\n\n` +
          `📍 *Location:* ${address}\n` +
          `Google Maps: https://maps.google.com/?q=Goodluck+Chowk+FC+Road+Pune\n\n` +
          `Need to reschedule? Please reply to this message directly. We look forward to welcoming you!`
        );

      case 'reminder_2h':
        return (
          `*Gentle Reminder - Your Session is Today* ⏰\n\n` +
          `Dear ${clientName},\n` +
          `We look forward to seeing you at *${details.time || 'your appointment time'}* today at ${salonName}, ${address}.\n\n` +
          `Please arrive 5 minutes prior to relax and enjoy our signature artisanal beverage.`
        );

      case 'invoice_receipt':
        return (
          `*Thank You for Visiting ${salonName}* 🌟\n\n` +
          `Dear ${clientName},\n` +
          `Here is your digital bill summary for today's atelier experience:\n\n` +
          `🧾 *Invoice No:* ${details.invoiceNumber || 'INV-TODAY'}\n` +
          `💳 *Total Paid:* ₹${Number(details.totalAmount || 0).toLocaleString('en-IN')}\n` +
          `✅ *Payment Mode:* ${details.paymentMethod || 'UPI'}\n\n` +
          `We hope you loved your transformation! Could you take 30 seconds to share your experience on our 5.0 Google profile?\n` +
          `⭐ *Leave a Review:* ${googleReviewUrl}\n\n` +
          `Keep your hair nourished, and we will see you soon!`
        );

      case 'custom_broadcast':
      default:
        return (
          details.messageTemplate
            ? details.messageTemplate.replace(/{client_name}/g, clientName || 'Friend')
            : `Hello ${clientName}! Exciting offers await at Brown by Bhumika, FC Road Pune. Book your session today!`
        );
    }
  };

  const triggerWhatsAppMessage = ({ phone, clientName, type, details = {} }) => {
    const message = generateWhatsAppMessage({ type, clientName, details });
    const cleanPhone = phone ? phone.replace(/[^0-9]/g, '') : '';
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

    setWhatsAppModalData({
      phone: formattedPhone,
      rawPhone: cleanPhone,
      clientName: clientName || 'Guest',
      type,
      message,
      invoiceNumber: details.invoiceNumber || null
    });
  };

  const logWhatsAppSent = async (record) => {
    const newLog = {
      id: `wa-${Date.now()}`,
      clientPhone: record.phone,
      clientName: record.clientName,
      type: record.type,
      message: record.message,
      status: 'sent',
      sentAt: new Date().toISOString()
    };
    setWhatsAppLogs(prev => [newLog, ...prev]);

    if (record.invoiceNumber) {
      setInvoices(prev => prev.map(inv => inv.invoiceNumber === record.invoiceNumber ? { ...inv, whatsappReceiptSent: true } : inv));
      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('invoices')
          .update({ whatsapp_receipt_sent: true })
          .eq('invoice_number', record.invoiceNumber);
      }
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.from('whatsapp_logs').insert([{
        client_phone: record.phone,
        client_name: record.clientName,
        type: record.type,
        message_body: record.message,
        status: 'sent'
      }]);
    }
  };

  const createCampaign = async (campaignData) => {
    const newCamp = {
      id: `cmp-${Date.now()}`,
      campaignName: campaignData.campaignName,
      targetSegment: campaignData.targetSegment,
      messageTemplate: campaignData.messageTemplate,
      totalAudience: campaignData.totalAudience || 0,
      status: 'ready',
      createdAt: new Date().toISOString()
    };
    setCampaigns(prev => [newCamp, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('marketing_campaigns').insert([{
        campaign_name: campaignData.campaignName,
        target_segment: campaignData.targetSegment,
        message_template: campaignData.messageTemplate,
        total_audience: campaignData.totalAudience,
        status: 'ready'
      }]);
    }
    return newCamp;
  };

  // -------------------------------------------------------------
  // COMPUTED KPIS
  // -------------------------------------------------------------
  const todayStr = new Date().toLocaleDateString('en-CA');
  const todayAppointments = appointments.filter(a => a.date === todayStr);
  const activeInChair = todayAppointments.filter(a => a.status === 'in_chair');
  const pendingWebsiteCount = appointments.filter(a => a.status === 'pending').length;

  const todayRevenue = invoices.reduce((sum, inv) => {
    const isToday = inv.createdAt?.startsWith(todayStr);
    return isToday ? sum + Number(inv.totalAmount || 0) : sum;
  }, 0);

  const lowStockItems = inventory.filter(i => Number(i.currentStock) <= Number(i.minThreshold));

  const value = {
    staff,
    services,
    clients,
    appointments,
    invoices,
    inventory,
    inventoryLogs,
    campaigns,
    whatsAppLogs,
    // Dingg Modules
    cashRegister,
    pettyCashTxs,
    packages,
    clientPackages,
    leads,
    recipes,
    whatsAppModalData,
    setWhatsAppModalData,
    loading,
    todayStats: {
      revenue: todayRevenue,
      appointmentsCount: todayAppointments.length,
      inChairCount: activeInChair.length,
      pendingWebsiteCount,
      lowStockCount: lowStockItems.length,
      totalClients: clients.length,
      activeLeadsCount: leads.filter(l => l.stage !== 'converted' && l.stage !== 'lost').length,
      activePackagesCount: clientPackages.filter(p => p.status === 'active').length
    },
    lowStockItems,
    loadLiveSupabaseData,
    addAppointment,
    updateAppointmentStatus,
    updateAppointment,
    deleteAppointment,
    addService,
    addStaff,
    updateStaff,
    toggleStaffDuty,
    deleteStaff,
    findOrCreateClient,
    updateClient,
    createInvoice,
    markInvoiceWhatsAppSent,
    recordStockMovement,
    addInventoryItem,
    // Dingg Action Handlers
    openRegister,
    addPettyCashTransaction,
    closeRegister,
    createPackage,
    issuePackage,
    redeemPackageCredit,
    debitPackageWallet,
    createLead,
    updateLeadStage,
    updateLead,
    deleteLead,
    createRecipe,
    deleteRecipe,
    // WhatsApp
    triggerWhatsAppMessage,
    generateWhatsAppMessage,
    logWhatsAppSent,
    createCampaign
  };

  return <SalonContext.Provider value={value}>{children}</SalonContext.Provider>;
}

export function useSalon() {
  const context = useContext(SalonContext);
  if (!context) {
    throw new Error('useSalon must be used within a SalonProvider');
  }
  return context;
}
