import { supabase } from './supabaseClient';

/**
 * STAFF MANAGEMENT & ROSTER CRUD API
 * Direct database operations on public.profiles
 */
export const staffService = {
  // 1. Fetch all staff members
  async getAll() {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('role', { ascending: true }) // 'admin' first, then 'staff'
      .order('full_name', { ascending: true });

    return { data, error };
  },

  // 2. Fetch single staff member with performance metrics
  async getById(id) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    return { data, error };
  },

  // 3. Create new staff member
  async create(staffData) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const payload = {
      email: staffData.email,
      full_name: staffData.fullName,
      phone: staffData.phone || null,
      role: staffData.role || 'staff',
      role_title: staffData.roleTitle || 'Senior Stylist',
      avatar_url: staffData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      commission_rate: Number(staffData.commissionRate || 10.0),
      specialties: staffData.specialties || ['Hair Architecture'],
      shift_start: staffData.shiftStart || '10:00:00',
      shift_end: staffData.shiftEnd || '20:00:00',
      working_days: staffData.workingDays || ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      bio: staffData.bio || '',
      is_active: staffData.isActive !== undefined ? staffData.isActive : true
    };

    const { data, error } = await supabase
      .from('profiles')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 4. Update staff member details
  async update(id, updates) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const payload = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  },

  // 5. Toggle duty / active status
  async toggleDuty(id, isActive) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('profiles')
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  },

  // 6. Delete staff member
  async delete(id) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', id);

    return { error };
  }
};
