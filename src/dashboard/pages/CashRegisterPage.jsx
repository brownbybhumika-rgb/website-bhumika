import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { useAuth } from '../context/AuthContext';
import { cashRegisterService } from '../services/cashRegisterService';
import { 
  Landmark, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Plus, 
  Send, 
  Receipt, 
  Calculator, 
  Calendar,
  Lock,
  Unlock,
  RefreshCw,
  Coins,
  CreditCard,
  Smartphone,
  ChevronDown,
  Sparkles
} from 'lucide-react';

export const PETTY_EXPENSE_CATEGORIES = [
  'Refreshments / Tea & Coffee',
  'Laundry & Towel Sanitization',
  'Housekeeping & Barbicide Supplies',
  'Salon Repairs & Maintenance',
  'Client Emergency Travel / Cab',
  'Daily Newspaper & Magazines',
  'Staff Meals & Welfare',
  'Courier & Logistics',
  'Other Petty Expense'
];

export default function CashRegisterPage() {
  const { currentUser } = useAuth();
  const { 
    cashRegister, 
    pettyCashTxs, 
    openRegister, 
    addPettyCashTransaction, 
    closeRegister,
    triggerWhatsAppMessage,
    loadLiveSupabaseData
  } = useSalon();

  // Modals & States
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Denominations Counter State for Drawer Closing
  const [denominations, setDenominations] = useState({
    d500: 0,
    d200: 0,
    d100: 0,
    d50: 0,
    d20: 0,
    d10: 0,
    coins: 0
  });

  // Expense Form
  const [expenseForm, setExpenseForm] = useState({
    category: PETTY_EXPENSE_CATEGORIES[0],
    amount: '',
    recipient: '',
    voucherNo: '',
    notes: ''
  });

  // Open Form
  const [openForm, setOpenForm] = useState({
    openingCash: 2000,
    notes: 'Morning float initialized'
  });

  // Closing Notes
  const [closingNotes, setClosingNotes] = useState('');

  // Calculate counted cash from denominations
  const countedCashTotal = 
    (Number(denominations.d500) * 500) +
    (Number(denominations.d200) * 200) +
    (Number(denominations.d100) * 100) +
    (Number(denominations.d50) * 50) +
    (Number(denominations.d20) * 20) +
    (Number(denominations.d10) * 10) +
    Number(denominations.coins || 0);

  const expectedCash = Number(cashRegister?.expected_cash || 0);
  const difference = countedCashTotal - expectedCash;

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    if (!expenseForm.amount || Number(expenseForm.amount) <= 0) return;
    setIsSubmitting(true);
    try {
      await addPettyCashTransaction({
        category: expenseForm.category,
        amount: Number(expenseForm.amount),
        recipient: expenseForm.recipient || 'Local Vendor',
        voucherNo: expenseForm.voucherNo || `VOUCH-${Math.floor(100 + Math.random() * 900)}`,
        recordedBy: currentUser?.fullName || 'Manager',
        notes: expenseForm.notes
      });
      setShowExpenseModal(false);
      setExpenseForm({
        category: PETTY_EXPENSE_CATEGORIES[0],
        amount: '',
        recipient: '',
        voucherNo: '',
        notes: ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await openRegister({
        openingCash: Number(openForm.openingCash),
        openedBy: currentUser?.fullName || 'Bhumika Chawla',
        notes: openForm.notes
      });
      setShowOpenModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseRegisterSubmit = async () => {
    setIsSubmitting(true);
    try {
      await closeRegister({
        actualCash: countedCashTotal,
        notes: closingNotes || `Closed with ₹${countedCashTotal} counted in drawer`,
        closedBy: currentUser?.fullName || 'Bhumika Chawla'
      });
      setShowCloseModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendWhatsAppZReport = () => {
    if (!cashRegister) return;
    const reportText = cashRegisterService.formatWhatsAppZReport({
      register: cashRegister,
      transactions: pettyCashTxs
    });

    const ownerPhone = "919822012345"; // Bhumika Chawla (Owner)
    const encoded = encodeURIComponent(reportText);
    window.open(`https://api.whatsapp.com/send?phone=${ownerPhone}&text=${encoded}`, '_blank');
  };

  const isOpen = cashRegister?.status === 'open';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-champagne-500/10">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase bg-champagne-500/10 text-champagne-300 border border-champagne-500/20">
              Dingg Enterprise Feature
            </span>
            <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium border ${
              isOpen 
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' 
                : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
              <span>{isOpen ? 'REGISTER OPEN (LIVE)' : 'REGISTER CLOSED (Z-REPORT FILED)'}</span>
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-serif text-warmIvory tracking-wide">
            Cash Register & Day-End Closing (Z-Report)
          </h1>
          <p className="text-xs lg:text-sm text-champagne-300/70 mt-1">
            Reconcile physical cash drawer float, record petty cash expenses, and generate verified day-end Z-Reports.
          </p>
        </div>

        {/* TOP ACTIONS */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => loadLiveSupabaseData()}
            className="px-3.5 py-2.5 rounded-xl bg-espresso-900 border border-champagne-500/20 text-champagne-200 hover:text-warmIvory hover:border-champagne-500/40 text-xs font-medium flex items-center space-x-2 transition-all shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync</span>
          </button>

          {isOpen ? (
            <>
              <button
                onClick={() => setShowExpenseModal(true)}
                className="px-4 py-2.5 rounded-xl bg-espresso-800 border border-rose-500/30 text-rose-300 hover:bg-rose-950/40 hover:border-rose-500/50 text-xs font-medium flex items-center space-x-2 transition-all shadow-sm"
              >
                <ArrowDownRight className="w-4 h-4 text-rose-400" />
                <span>Petty Cash Out</span>
              </button>

              <button
                onClick={() => setShowCloseModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase flex items-center space-x-2 shadow-lg shadow-amber-900/20 transition-all"
              >
                <Lock className="w-4 h-4" />
                <span>Close Day & Reconcile</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowOpenModal(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase flex items-center space-x-2 shadow-lg transition-all"
            >
              <Unlock className="w-4 h-4" />
              <span>Open New Cash Float</span>
            </button>
          )}

          <button
            onClick={handleSendWhatsAppZReport}
            className="px-4 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-xs font-medium flex items-center space-x-2 transition-all"
            title="Dispatch Z-Report to Owner via WhatsApp"
          >
            <Send className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Z-Report</span>
          </button>
        </div>
      </div>

      {/* DRAWER RECONCILIATION SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. Opening Cash Float */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-champagne-400 text-xs uppercase tracking-wider font-mono">
            <span>Opening Float</span>
            <Coins className="w-4 h-4 text-champagne-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-warmIvory font-medium">
            ₹{Number(cashRegister?.opening_cash || 0).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-champagne-400/60 font-mono">
            Opened by {cashRegister?.opened_by || 'Bhumika'}
          </p>
        </div>

        {/* 2. Cash Collected Today */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-emerald-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-emerald-400 text-xs uppercase tracking-wider font-mono">
            <span>Cash Sales In</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-emerald-300 font-medium">
            +₹{Number(cashRegister?.cash_sales || 0).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-emerald-400/60 font-mono">
            Cash tender receipts
          </p>
        </div>

        {/* 3. Petty Cash Outflows */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-rose-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-rose-400 text-xs uppercase tracking-wider font-mono">
            <span>Petty Expenses</span>
            <ArrowDownRight className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-rose-300 font-medium">
            -₹{Number(cashRegister?.total_expenses || 0).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-rose-400/60 font-mono">
            {pettyCashTxs.length} vouchers logged today
          </p>
        </div>

        {/* 4. Expected Cash in Drawer */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-amber-500/30 relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-amber-500/5 to-transparent">
          <div className="flex items-center justify-between text-amber-300 text-xs uppercase tracking-wider font-mono">
            <span>Expected in Drawer</span>
            <Calculator className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-amber-200 font-bold">
            ₹{Number(cashRegister?.expected_cash || 0).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-amber-400/70 font-mono">
            Float + Cash In - Petty
          </p>
        </div>

        {/* 5. Digital Sales Breakdown */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-champagne-400 text-xs uppercase tracking-wider font-mono">
            <span>Digital & UPI</span>
            <Smartphone className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-warmIvory font-medium">
            ₹{(Number(cashRegister?.upi_sales || 0) + Number(cashRegister?.card_sales || 0)).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-champagne-400/60 font-mono">
            UPI: ₹{Number(cashRegister?.upi_sales || 0).toLocaleString('en-IN')} | Card: ₹{Number(cashRegister?.card_sales || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* MAIN TWO COLUMN WORKSTATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT 2 COLUMNS: PETTY CASH & REGISTER AUDIT TRAIL */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-espresso-900/50 border border-champagne-500/20 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-3">
                <Receipt className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Today's Petty Cash Outflows & Expense Log</h3>
              </div>
              <button
                onClick={() => setShowExpenseModal(true)}
                disabled={!isOpen}
                className="px-3 py-1.5 rounded-xl bg-espresso-800 hover:bg-espresso-700 border border-champagne-500/20 text-xs text-champagne-200 hover:text-warmIvory font-mono flex items-center space-x-1.5 transition-all disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5 text-champagne-400" />
                <span>Record Outflow</span>
              </button>
            </div>

            {pettyCashTxs.length === 0 ? (
              <div className="text-center py-12">
                <Receipt className="w-10 h-10 text-champagne-500/30 mx-auto mb-3" />
                <p className="text-sm font-serif text-champagne-300">No petty cash outflows recorded today</p>
                <p className="text-xs text-champagne-400/60 mt-1">Expenses like refreshments, laundry, and daily maintenance will appear here.</p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-champagne-500/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-champagne-400/70 font-mono uppercase tracking-wider border-b border-champagne-500/10">
                      <th className="py-2.5 px-3">Voucher</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Recipient / Vendor</th>
                      <th className="py-2.5 px-3">Staff</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-champagne-500/5">
                    {pettyCashTxs.map((tx) => (
                      <tr key={tx.id} className="hover:bg-espresso-800/30 transition-colors">
                        <td className="py-3 px-3 font-mono text-champagne-400">{tx.voucher_no || 'VOUCH'}</td>
                        <td className="py-3 px-3">
                          <span className="font-medium text-warmIvory">{tx.category}</span>
                          {tx.notes && <p className="text-[11px] text-champagne-400/60 truncate max-w-xs">{tx.notes}</p>}
                        </td>
                        <td className="py-3 px-3 text-champagne-300">{tx.recipient_or_vendor}</td>
                        <td className="py-3 px-3 text-champagne-400 font-mono text-[11px]">{tx.recorded_by}</td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-rose-300">
                          -₹{Number(tx.amount).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* REGISTER CLOSING LOGS (PAST Z-REPORTS) */}
          <div className="p-6 rounded-2xl bg-espresso-900/50 border border-champagne-500/20 shadow-xl backdrop-blur-md">
            <div className="flex items-center space-x-3 pb-4 border-b border-champagne-500/10">
              <Calendar className="w-5 h-5 text-champagne-400" />
              <h3 className="font-serif text-lg text-warmIvory">Z-Report Audit Status</h3>
            </div>
            <div className="mt-4 p-4 rounded-xl bg-espresso-950/60 border border-champagne-500/10 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-champagne-400">Date:</span>
                <span className="text-warmIvory font-medium">
                  {cashRegister ? new Date(cashRegister.register_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Today'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-champagne-400">Status:</span>
                <span className={`font-semibold ${isOpen ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {isOpen ? 'Open — Actively collecting payments' : `Reconciled & Closed at ${cashRegister?.closed_at ? new Date(cashRegister.closed_at).toLocaleTimeString('en-IN') : 'Day End'}`}
                </span>
              </div>
              {cashRegister?.actual_cash !== null && cashRegister?.actual_cash !== undefined && (
                <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-champagne-500/10">
                  <span className="text-champagne-400">Counted Variance:</span>
                  <span className={`font-bold ${Number(cashRegister.difference) === 0 ? 'text-emerald-400' : (Number(cashRegister.difference) > 0 ? 'text-blue-400' : 'text-rose-400')}`}>
                    {Number(cashRegister.difference) === 0 ? 'Exact Match (₹0 discrepancy)' : `${Number(cashRegister.difference) > 0 ? '+' : ''}₹${cashRegister.difference}`}
                  </span>
                </div>
              )}
              {cashRegister?.notes && (
                <p className="text-xs text-champagne-300/70 italic pt-1 border-t border-champagne-500/10">
                  "{cashRegister.notes}"
                </p>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT 1 COLUMN: DENOMINATION COUNTER & RECONCILIATION STATION */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/30 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <Calculator className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Denomination Counter</h3>
              </div>
              <span className="text-[10px] font-mono text-champagne-400/70 uppercase">Cash Count</span>
            </div>

            <p className="text-xs text-champagne-300/70 my-3">
              Enter physical currency notes in the drawer to audit against expected float.
            </p>

            {/* CURRENCY INPUT GRID */}
            <div className="space-y-2.5">
              {[
                { key: 'd500', label: '₹500 Notes', mult: 500 },
                { key: 'd200', label: '₹200 Notes', mult: 200 },
                { key: 'd100', label: '₹100 Notes', mult: 100 },
                { key: 'd50', label: '₹50 Notes', mult: 50 },
                { key: 'd20', label: '₹20 Notes', mult: 20 },
                { key: 'd10', label: '₹10 Notes', mult: 10 },
                { key: 'coins', label: 'Coins & Change (₹)', mult: 1 }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-2 rounded-xl bg-espresso-950/60 border border-champagne-500/10">
                  <span className="text-xs font-mono text-champagne-300 w-28">{item.label}</span>
                  <span className="text-[10px] text-champagne-500 font-mono">×</span>
                  <input
                    type="number"
                    min="0"
                    value={denominations[item.key] || ''}
                    placeholder="0"
                    onChange={(e) => setDenominations(prev => ({ ...prev, [item.key]: Math.max(0, parseInt(e.target.value) || 0) }))}
                    className="w-20 px-2 py-1 bg-espresso-900 border border-champagne-500/20 rounded-lg text-xs font-mono text-center text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                  <span className="text-xs font-mono text-right w-24 text-champagne-200">
                    = ₹{((Number(denominations[item.key] || 0)) * item.mult).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* AUDIT COMPARISON RESULT */}
            <div className="mt-6 p-4 rounded-xl bg-espresso-950 border border-champagne-500/20 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-champagne-400">Total Counted:</span>
                <span className="text-warmIvory font-bold text-sm">₹{countedCashTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-champagne-400">Calculated Expected:</span>
                <span className="text-amber-300 font-medium">₹{expectedCash.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-champagne-500/20 flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-warmIvory">Reconciliation Status:</span>
                {difference === 0 ? (
                  <span className="text-emerald-400 font-bold flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Exact Match (₹0)</span>
                  </span>
                ) : difference > 0 ? (
                  <span className="text-blue-400 font-bold flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Surplus +₹{difference.toLocaleString('en-IN')}</span>
                  </span>
                ) : (
                  <span className="text-rose-400 font-bold flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Shortage -₹{Math.abs(difference).toLocaleString('en-IN')}</span>
                  </span>
                )}
              </div>
            </div>

            {isOpen && (
              <button
                onClick={() => setShowCloseModal(true)}
                className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
              >
                Sign Off & File Day Z-Report
              </button>
            )}
          </div>
        </div>

      </div>

      {/* RECORD PETTY CASH MODAL */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <ArrowDownRight className="w-5 h-5 text-rose-400" />
                <h3 className="font-serif text-lg text-warmIvory">Record Petty Cash Outflow</h3>
              </div>
              <button onClick={() => setShowExpenseModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Expense Category</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                >
                  {PETTY_EXPENSE_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 350"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-sm font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Recipient / Vendor</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chai Point, Fresh Laundry FC Rd, Barbicide Store"
                  value={expenseForm.recipient}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, recipient: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Voucher / Bill Number (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. PETTY-26-09"
                  value={expenseForm.voucherNo}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, voucherNo: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Purpose / Notes</label>
                <textarea
                  rows="2"
                  placeholder="Brief note on what was purchased..."
                  value={expenseForm.notes}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Recording...' : 'Record Outflow'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OPEN REGISTER MODAL */}
      {showOpenModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <Unlock className="w-5 h-5 text-emerald-400" />
                <h3 className="font-serif text-lg text-warmIvory">Open Cash Drawer Float</h3>
              </div>
              <button onClick={() => setShowOpenModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleOpenRegisterSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Opening Cash Float (₹)</label>
                <input
                  type="number"
                  step="1"
                  required
                  value={openForm.openingCash}
                  onChange={(e) => setOpenForm(prev => ({ ...prev, openingCash: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-sm font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                />
                <p className="text-[11px] text-champagne-400/60 mt-1 font-mono">Standard Pune studio float is ₹2,000 or ₹3,000.</p>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Notes</label>
                <input
                  type="text"
                  value={openForm.notes}
                  onChange={(e) => setOpenForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowOpenModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Opening...' : 'Start Day Float'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLOSE REGISTER RECONCILIATION MODAL */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <Lock className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif text-lg text-warmIvory">Confirm Day-End Closing (Z-Report)</h3>
              </div>
              <button onClick={() => setShowCloseModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="p-4 rounded-xl bg-espresso-950 border border-champagne-500/10 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-champagne-400">Calculated Expected Cash:</span>
                  <span className="text-amber-300 font-bold">₹{expectedCash.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-champagne-400">Counted Cash (from counter):</span>
                  <span className="text-warmIvory font-bold">₹{countedCashTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-champagne-500/10">
                  <span className="text-champagne-400">Drawer Discrepancy:</span>
                  <span className={`font-bold ${difference === 0 ? 'text-emerald-400' : (difference > 0 ? 'text-blue-400' : 'text-rose-400')}`}>
                    {difference === 0 ? 'Exact 0 Discrepancy' : `${difference > 0 ? '+' : ''}₹${difference}`}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Manager Sign-off Notes</label>
                <textarea
                  rows="2"
                  placeholder="e.g. All appointments serviced. All cash counted and verified with Bhumika."
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center space-x-3 text-xs text-emerald-300">
                <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Closing will file this Z-Report into the database and unlock WhatsApp dispatch to the owner.</span>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCloseModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleCloseRegisterSubmit}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Closing Day...' : 'Sign & Close Day'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
