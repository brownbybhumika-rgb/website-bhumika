import { supabase } from './supabaseClient';

/**
 * PACKAGES & MEMBERSHIP PASSES SERVICE
 * Supports count-based sittings, prepaid value wallets, and VIP tier memberships.
 */
export const packageService = {
  // 1. Get all active packages in catalog
  async getCatalog() {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });

    return { data, error };
  },

  // 2. Create a new package or membership plan
  async createPackage(pkg) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const payload = {
      name: pkg.name,
      package_type: pkg.packageType || 'count_based', // 'count_based', 'value_based', 'membership_tier'
      price: Number(pkg.price),
      worth_value: Number(pkg.worthValue || pkg.price),
      validity_days: Number(pkg.validityDays || 180),
      service_names: pkg.serviceNames || [],
      total_credits: Number(pkg.totalCredits || 1),
      discount_pct: Number(pkg.discountPct || 0),
      description: pkg.description || '',
      is_active: true
    };

    const { data, error } = await supabase
      .from('packages')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 3. Get all issued client packages
  async getAllClientPackages() {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('client_packages')
      .select('*, package:packages(*)')
      .order('created_at', { ascending: false });

    return { data, error };
  },

  // 4. Get active packages for a specific client
  async getClientActivePackages(clientId) {
    if (!supabase || !clientId) return { data: [] };

    const { data, error } = await supabase
      .from('client_packages')
      .select('*')
      .eq('client_id', clientId)
      .eq('status', 'active');

    return { data: data || [], error };
  },

  // 5. Issue package to client
  async issuePackage({ clientId, clientName, clientPhone, packageId, packageName, packageType, price, worthValue, validityDays, totalCredits }) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const purchaseDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(purchaseDate.getDate() + Number(validityDays || 180));

    const payload = {
      client_id: clientId,
      client_name: clientName,
      client_phone: clientPhone,
      package_id: packageId,
      package_name: packageName,
      package_type: packageType,
      purchase_date: purchaseDate.toISOString().split('T')[0],
      expiry_date: expiryDate.toISOString().split('T')[0],
      total_credits: packageType === 'count_based' ? Number(totalCredits || 1) : 0,
      remaining_credits: packageType === 'count_based' ? Number(totalCredits || 1) : 0,
      total_value: packageType === 'value_based' ? Number(worthValue || price) : Number(price),
      remaining_value: packageType === 'value_based' ? Number(worthValue || price) : Number(worthValue || price),
      status: 'active',
      notes: `Issued on ${purchaseDate.toLocaleDateString('en-IN')}`
    };

    const { data, error } = await supabase
      .from('client_packages')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 6. Redeem package sitting (count-based)
  async redeemCredit(clientPackageId, creditsToRedeem = 1, serviceName = '') {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const { data: cp, error: fetchErr } = await supabase
      .from('client_packages')
      .select('*')
      .eq('id', clientPackageId)
      .single();

    if (fetchErr || !cp) return { error: fetchErr || new Error('Package pass not found') };

    const newCredits = Math.max(0, Number(cp.remaining_credits || 0) - Number(creditsToRedeem));
    const newStatus = newCredits <= 0 ? 'exhausted' : 'active';

    const { data, error } = await supabase
      .from('client_packages')
      .update({
        remaining_credits: newCredits,
        status: newStatus,
        notes: `${cp.notes || ''} | Redeemed ${creditsToRedeem} session on ${new Date().toLocaleDateString('en-IN')} (${serviceName})`
      })
      .eq('id', clientPackageId)
      .select()
      .single();

    return { data, error };
  },

  // 7. Debit package wallet (value-based)
  async debitWallet(clientPackageId, amount) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const { data: cp, error: fetchErr } = await supabase
      .from('client_packages')
      .select('*')
      .eq('id', clientPackageId)
      .single();

    if (fetchErr || !cp) return { error: fetchErr || new Error('Package pass not found') };

    const debitAmount = Number(amount);
    const newBal = Math.max(0, Number(cp.remaining_value || 0) - debitAmount);
    const newStatus = newBal <= 0 ? 'exhausted' : 'active';

    const { data, error } = await supabase
      .from('client_packages')
      .update({
        remaining_value: newBal,
        status: newStatus,
        notes: `${cp.notes || ''} | Debited ₹${debitAmount} on ${new Date().toLocaleDateString('en-IN')}`
      })
      .eq('id', clientPackageId)
      .select()
      .single();

    return { data, error };
  }
};
