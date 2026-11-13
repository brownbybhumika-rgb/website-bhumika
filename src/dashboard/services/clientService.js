import { supabase } from './supabaseClient';

/**
 * CLIENT DIRECTORY & CRM CRUD & BUSINESS API
 * Real live database operations on public.clients
 */
export const clientService = {
  // 1. Get all clients with optional search & tag filters
  async getAll({ search = '', tag = 'All' } = {}) {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    let query = supabase
      .from('clients')
      .select('*')
      .order('last_visit_at', { ascending: false });

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
    }

    if (tag && tag !== 'All') {
      query = query.contains('tags', [tag]);
    }

    const { data, error } = await query;
    return { data, error };
  },

  // 2. Upsert / Register client by phone
  async findOrCreate(fullName, phone, additional = {}) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const cleanPhone = phone.replace(/[^0-9]/g, '');

    // Check existing
    const { data: existing } = await supabase
      .from('clients')
      .select('*')
      .eq('phone', cleanPhone)
      .maybeSingle();

    if (existing) {
      if (additional.notes || additional.email) {
        const { data: updated, error } = await supabase
          .from('clients')
          .update({
            notes: additional.notes || existing.notes,
            email: additional.email || existing.email,
            updated_at: new Date().toISOString()
          })
          .eq('id', existing.id)
          .select()
          .single();
        return { data: updated || existing, error };
      }
      return { data: existing, error: null };
    }

    // Insert new
    const payload = {
      full_name: fullName,
      phone: cleanPhone,
      email: additional.email || null,
      gender: additional.gender || 'female',
      notes: additional.notes || '',
      tags: additional.tags || ['New Guest'],
      total_visits: 1,
      total_spend: 0,
      last_visit_at: new Date().toISOString()
    };

    const { data: created, error } = await supabase
      .from('clients')
      .insert([payload])
      .select()
      .single();

    return { data: created, error };
  },

  // 3. Update client record
  async update(id, updates) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };
    const { data, error } = await supabase
      .from('clients')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  }
};
