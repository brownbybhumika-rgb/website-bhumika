import { supabase } from './supabaseClient';

/**
 * CASH REGISTER & DAY-END Z-REPORT SERVICE
 * Supports real-time drawer reconciliation, petty cash outflows, 
 * denomination counting, and WhatsApp Z-Report dispatch.
 */
export const cashRegisterService = {
  // 1. Get today's active register
  async getTodayRegister() {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const todayStr = new Date().toISOString().split('T')[0];

    // Fetch register for today
    let { data: register, error } = await supabase
      .from('cash_registers')
      .select('*')
      .eq('register_date', todayStr)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return { data: null, error };

    // If no register exists for today, fetch the latest one or create one
    if (!register) {
      const { data: latest } = await supabase
        .from('cash_registers')
        .select('*')
        .order('register_date', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latest) {
        register = latest;
      }
    }

    // Fetch associated petty cash transactions
    let transactions = [];
    if (register?.id) {
      const { data: txs } = await supabase
        .from('cash_register_transactions')
        .select('*')
        .eq('register_id', register.id)
        .order('created_at', { ascending: false });
      transactions = txs || [];
    }

    return { data: { register, transactions }, error: null };
  },

  // 2. Open / Reset register
  async openRegister({ openingCash = 2000, openedBy = 'Bhumika Chawla', notes = '' }) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const todayStr = new Date().toISOString().split('T')[0];

    const payload = {
      register_date: todayStr,
      opening_cash: Number(openingCash),
      cash_sales: 0,
      upi_sales: 0,
      card_sales: 0,
      wallet_sales: 0,
      total_expenses: 0,
      expected_cash: Number(openingCash),
      status: 'open',
      opened_by: openedBy,
      notes: notes || `Float initialized with ₹${Number(openingCash).toLocaleString('en-IN')}`
    };

    const { data, error } = await supabase
      .from('cash_registers')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 3. Add Petty Cash Expense / Cash Drop
  async addTransaction({ registerId, type = 'expense', category, amount, recipient, voucherNo = '', recordedBy = 'Staff', notes = '' }) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const txPayload = {
      register_id: registerId,
      type,
      category,
      amount: Number(amount),
      recipient_or_vendor: recipient,
      voucher_no: voucherNo || `VOUCH-${Math.floor(100 + Math.random() * 900)}`,
      recorded_by: recordedBy,
      notes
    };

    const { data: tx, error: txError } = await supabase
      .from('cash_register_transactions')
      .insert([txPayload])
      .select()
      .single();

    if (txError) return { data: null, error: txError };

    // Update the parent register's total_expenses and expected_cash
    const { data: currentReg } = await supabase
      .from('cash_registers')
      .select('total_expenses, expected_cash, opening_cash, cash_sales')
      .eq('id', registerId)
      .single();

    if (currentReg) {
      const newTotalExpenses = Number(currentReg.total_expenses || 0) + Number(amount);
      const newExpectedCash = Math.max(0, Number(currentReg.opening_cash || 0) + Number(currentReg.cash_sales || 0) - newTotalExpenses);

      await supabase
        .from('cash_registers')
        .update({
          total_expenses: newTotalExpenses,
          expected_cash: newExpectedCash,
          updated_at: new Date().toISOString()
        })
        .eq('id', registerId);
    }

    return { data: tx, error: null };
  },

  // 4. Update register sales amounts (called on POS checkout)
  async recordPOSSale({ registerId, paymentMethod, amount }) {
    if (!supabase || !registerId) return;

    const { data: reg } = await supabase
      .from('cash_registers')
      .select('*')
      .eq('id', registerId)
      .single();

    if (!reg) return;

    const saleAmount = Number(amount || 0);
    const updates = { updated_at: new Date().toISOString() };

    if (paymentMethod === 'cash') {
      const newCashSales = Number(reg.cash_sales || 0) + saleAmount;
      updates.cash_sales = newCashSales;
      updates.expected_cash = Number(reg.opening_cash || 0) + newCashSales - Number(reg.total_expenses || 0);
    } else if (paymentMethod === 'upi') {
      updates.upi_sales = Number(reg.upi_sales || 0) + saleAmount;
    } else if (paymentMethod === 'card') {
      updates.card_sales = Number(reg.card_sales || 0) + saleAmount;
    } else if (paymentMethod === 'wallet' || paymentMethod === 'package') {
      updates.wallet_sales = Number(reg.wallet_sales || 0) + saleAmount;
    }

    await supabase.from('cash_registers').update(updates).eq('id', registerId);
  },

  // 5. Close Register & Generate Z-Report Reconciliation
  async closeRegister({ registerId, actualCash, notes = '', closedBy = 'Bhumika Chawla' }) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const { data: reg, error: fetchErr } = await supabase
      .from('cash_registers')
      .select('*')
      .eq('id', registerId)
      .single();

    if (fetchErr || !reg) return { data: null, error: fetchErr || new Error('Register not found') };

    const expectedCash = Number(reg.expected_cash || 0);
    const countedCash = Number(actualCash || 0);
    const difference = countedCash - expectedCash;

    const updates = {
      actual_cash: countedCash,
      difference: difference,
      status: 'closed',
      closed_by: closedBy,
      closed_at: new Date().toISOString(),
      notes: notes || (difference === 0 ? 'Cash drawer reconciled with exact zero discrepancy.' : `Reconciled with variance: ${difference > 0 ? '+' : ''}₹${difference}`),
      updated_at: new Date().toISOString()
    };

    const { data: updated, error: updateErr } = await supabase
      .from('cash_registers')
      .update(updates)
      .eq('id', registerId)
      .select()
      .single();

    return { data: updated, error: updateErr };
  },

  // 6. Get Historical Registers (Past Z-Reports)
  async getPastRegisters({ limit = 15 } = {}) {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('cash_registers')
      .select('*')
      .order('register_date', { ascending: false })
      .limit(limit);

    return { data, error };
  },

  // 7. Format WhatsApp Z-Report Summary Text
  formatWhatsAppZReport({ register, transactions = [] }) {
    if (!register) return '';
    const dateFormatted = new Date(register.register_date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const totalRevenue = Number(register.cash_sales || 0) + Number(register.upi_sales || 0) + Number(register.card_sales || 0) + Number(register.wallet_sales || 0);
    const diff = Number(register.difference || 0);
    const diffText = diff === 0 ? '✅ EXACT MATCH (₹0 variance)' : (diff > 0 ? `🟢 SURPLUS: +₹${diff}` : `🔴 SHORTAGE: -₹${Math.abs(diff)}`);

    return `🏛️ *BROWN BY BHUMIKA — DAY-END Z-REPORT*
📍 FC Road Atelier, Pune
📅 *Date:* ${dateFormatted}
👤 *Closed By:* ${register.closed_by || register.opened_by || 'Bhumika Chawla'}
──────────────────
💰 *REVENUE & COLLECTIONS SUMMARY*
• Total Gross Revenue: *₹${totalRevenue.toLocaleString('en-IN')}*
  ├ UPI Collections: ₹${Number(register.upi_sales || 0).toLocaleString('en-IN')}
  ├ Cash In Hand: ₹${Number(register.cash_sales || 0).toLocaleString('en-IN')}
  ├ Card Swipes: ₹${Number(register.card_sales || 0).toLocaleString('en-IN')}
  └ Prepaid / Wallet: ₹${Number(register.wallet_sales || 0).toLocaleString('en-IN')}

💵 *CASH DRAWER RECONCILIATION*
• Opening Cash Float: ₹${Number(register.opening_cash || 0).toLocaleString('en-IN')}
• Cash Collected Today: +₹${Number(register.cash_sales || 0).toLocaleString('en-IN')}
• Petty Cash Expenses: -₹${Number(register.total_expenses || 0).toLocaleString('en-IN')}
• *Calculated Expected Cash:* ₹${Number(register.expected_cash || 0).toLocaleString('en-IN')}
• *Actual Cash Counted:* ₹${Number(register.actual_cash || register.expected_cash || 0).toLocaleString('en-IN')}
• *Status:* ${diffText}

📉 *TODAY'S PETTY CASH OUTFLOWS (${transactions.length} vouchers)*
${transactions.length === 0 ? '• No petty expenses logged.' : transactions.map((t, idx) => ` ${idx + 1}. ${t.category}: ₹${Number(t.amount).toLocaleString('en-IN')} (${t.recipient_or_vendor})`).join('\n')}

──────────────────
✨ *Certified & Logged in Salon Cloud OS*`;
  }
};
