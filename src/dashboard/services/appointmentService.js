import { supabase } from './supabaseClient';

/**
 * APPOINTMENT CRUD & BUSINESS API
 * Real live database operations on public.appointments & public.clients
 */
export const appointmentService = {
  // 1. Get all appointments with optional date/staff filter
  async getAll({ date, staffId, status } = {}) {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    let query = supabase
      .from('appointments')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (date) query = query.eq('date', date);
    if (staffId && staffId !== 'all') query = query.eq('staff_id', staffId);
    if (status && status !== 'all') query = query.eq('status', status);

    const { data, error } = await query;
    return { data, error };
  },

  // 2. Get single appointment
  async getById(id) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', id)
      .single();
    return { data, error };
  },

  // 3. Create appointment & upsert client record
  async create(appointmentData) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    // Auto-generate appointment number
    const appointmentNumber = `BHM-${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;

    const payload = {
      appointment_number: appointmentNumber,
      client_id: appointmentData.clientId || null,
      client_name: appointmentData.clientName,
      client_phone: appointmentData.clientPhone,
      staff_id: appointmentData.staffId || null,
      staff_name: appointmentData.staffName,
      date: appointmentData.date,
      start_time: appointmentData.startTime,
      end_time: appointmentData.endTime,
      duration_mins: Number(appointmentData.durationMins || 60),
      service_ids: appointmentData.serviceIds || [],
      service_names: appointmentData.serviceNames || [],
      total_estimated_amount: Number(appointmentData.totalEstimatedAmount || 0),
      status: appointmentData.status || 'confirmed',
      source: appointmentData.source || 'walk_in',
      notes: appointmentData.notes || ''
    };

    const { data, error } = await supabase
      .from('appointments')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 4. Update appointment status (pending -> confirmed -> in_chair -> completed -> cancelled)
  async updateStatus(id, newStatus) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase
      .from('appointments')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  },

  // 5. Update appointment details
  async update(id, updates) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase
      .from('appointments')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  },

  // 6. Delete appointment
  async delete(id) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };
    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', id);
    return { error };
  }
};
