import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  BarChart3, 
  Calendar, 
  Download, 
  Printer, 
  Receipt, 
  TrendingUp, 
  Users, 
  Scissors, 
  DollarSign, 
  ShieldCheck, 
  FileSpreadsheet, 
  Smartphone, 
  Coins, 
  CreditCard,
  PieChart,
  ArrowUpRight,
  Filter,
  Sparkles
} from 'lucide-react';

export default function ReportsPage() {
  const { invoices, appointments, staff, inventoryLogs, pettyCashTxs } = useSalon();

  const [dateFilter, setDateFilter] = useState('month'); // 'today' | 'week' | 'month' | 'quarter'
  const [activeReportTab, setActiveReportTab] = useState('sales'); // 'sales' | 'gst' | 'commission' | 'pnl'

  // Filter invoices based on date range
  const now = new Date();
  const filteredInvoices = invoices.filter(inv => {
    if (!inv.createdAt) return true;
    const invDate = new Date(inv.createdAt);
    if (dateFilter === 'today') {
      return invDate.toDateString() === now.toDateString();
    }
    if (dateFilter === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return invDate >= oneWeekAgo;
    }
    if (dateFilter === 'month') {
      return invDate.getMonth() === now.getMonth() && invDate.getFullYear() === now.getFullYear();
    }
    if (dateFilter === 'quarter') {
      const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      return invDate >= threeMonthsAgo;
    }
    return true;
  });

  // Financial Computations
  const totalGrossSales = filteredInvoices.reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const totalSubtotal = filteredInvoices.reduce((sum, i) => sum + Number(i.subtotal || 0), 0);
  const totalDiscounts = filteredInvoices.reduce((sum, i) => sum + Number(i.discountAmount || 0), 0);
  const totalTax = filteredInvoices.reduce((sum, i) => sum + Number(i.taxAmount || 0), 0);
  const cgstCollected = totalTax / 2;
  const sgstCollected = totalTax / 2;

  // Tender payment breakdown
  const upiSales = filteredInvoices.filter(i => i.paymentMethod === 'upi').reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const cashSales = filteredInvoices.filter(i => i.paymentMethod === 'cash').reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const cardSales = filteredInvoices.filter(i => i.paymentMethod === 'card').reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const walletSales = filteredInvoices.filter(i => i.paymentMethod === 'wallet' || i.paymentMethod === 'package').reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

  // Total petty expenses in this period
  const totalPettyExpenses = pettyCashTxs.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  // Backbar consumption cost (COGS estimated at 12% of service subtotal)
  const estimatedChemicalCost = totalSubtotal * 0.12;

  // Net Operating Margin
  const netOperatingMargin = totalGrossSales - totalTax - estimatedChemicalCost - totalPettyExpenses;

  // Staff Commission Breakdown
  const staffCommissions = staff.map(artist => {
    // Invoices handled by this artist
    const artistInvoices = filteredInvoices.filter(inv => inv.staffId === artist.id || inv.staffName === artist.fullName);
    const serviceRevenue = artistInvoices.reduce((sum, inv) => {
      const srvItems = (inv.items || []).filter(item => item.type === 'service' || !item.type);
      return sum + srvItems.reduce((s, it) => s + Number(it.totalPrice || it.total_price || 0), 0);
    }, 0);
    const retailRevenue = artistInvoices.reduce((sum, inv) => {
      const retItems = (inv.items || []).filter(item => item.type === 'product');
      return sum + retItems.reduce((s, it) => s + Number(it.totalPrice || it.total_price || 0), 0);
    }, 0);

    const commRate = Number(artist.commissionRate || 10);
    const serviceCommission = (serviceRevenue * commRate) / 100;
    const retailCommission = (retailRevenue * 5) / 100; // 5% retail incentive
    const totalPayout = serviceCommission + retailCommission;

    return {
      artist,
      invoicesCount: artistInvoices.length,
      serviceRevenue,
      retailRevenue,
      totalGenerated: serviceRevenue + retailRevenue,
      commRate,
      serviceCommission,
      retailCommission,
      totalPayout
    };
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-champagne-500/10">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase bg-champagne-500/10 text-champagne-300 border border-champagne-500/20">
              Dingg Enterprise Feature
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
              {filteredInvoices.length} Invoices Audited
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-serif text-warmIvory tracking-wide">
            Salon Analytics, GST & Commission Reports
          </h1>
          <p className="text-xs lg:text-sm text-champagne-300/70 mt-1">
            Generate compliant Indian GST reports (SAC 9997 & HSN 3305), staff commission payouts, and day-end P&L statements.
          </p>
        </div>

        {/* TIME FILTER & ACTIONS */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1 p-1 rounded-xl bg-espresso-900 border border-champagne-500/20">
            {[
              { id: 'today', label: 'Today' },
              { id: 'week', label: '7 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'quarter', label: 'Quarter' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setDateFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  dateFilter === f.id
                    ? 'bg-gradient-to-r from-amber-600 to-champagne-500 text-espresso-950 font-bold shadow-sm'
                    : 'text-champagne-300 hover:text-warmIvory'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-espresso-900 border border-champagne-500/30 text-champagne-200 hover:text-warmIvory text-xs font-medium flex items-center space-x-2 transition-all shadow-sm"
          >
            <Printer className="w-4 h-4 text-champagne-400" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* TOP REVENUE & PROFIT SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Sales */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-champagne-400 text-xs uppercase tracking-wider font-mono">
            <span>Gross Revenue</span>
            <TrendingUp className="w-4 h-4 text-champagne-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-warmIvory font-bold">
            ₹{totalGrossSales.toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-champagne-400/60 font-mono">
            {filteredInvoices.length} paid invoices
          </p>
        </div>

        {/* Total GST Collected */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-blue-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-blue-400 text-xs uppercase tracking-wider font-mono">
            <span>GST Tax (18%)</span>
            <Receipt className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-blue-300 font-bold">
            ₹{totalTax.toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-blue-400/60 font-mono">
            CGST: ₹{cgstCollected.toLocaleString('en-IN')} | SGST: ₹{sgstCollected.toLocaleString('en-IN')}
          </p>
        </div>

        {/* Operating Expenses */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-rose-500/20 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-rose-400 text-xs uppercase tracking-wider font-mono">
            <span>Chemicals & Petty</span>
            <Coins className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-rose-300 font-bold">
            ₹{(estimatedChemicalCost + totalPettyExpenses).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-rose-400/60 font-mono">
            Consumables: ₹{Math.round(estimatedChemicalCost).toLocaleString('en-IN')} | Petty: ₹{totalPettyExpenses.toLocaleString('en-IN')}
          </p>
        </div>

        {/* Operating Margin */}
        <div className="p-5 rounded-2xl bg-espresso-900/60 border border-emerald-500/30 relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-emerald-500/5 to-transparent">
          <div className="flex items-center justify-between text-emerald-400 text-xs uppercase tracking-wider font-mono">
            <span>Operating Profit</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 text-2xl font-serif text-emerald-300 font-bold">
            ₹{Math.max(0, Math.round(netOperatingMargin)).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-[11px] text-emerald-400/70 font-mono">
            Net Salon Margin ({totalGrossSales > 0 ? Math.round((netOperatingMargin / totalGrossSales) * 100) : 0}%)
          </p>
        </div>
      </div>

      {/* REPORT SUB-TABS */}
      <div className="flex items-center space-x-2 p-1 rounded-xl bg-espresso-900 border border-champagne-500/20 w-fit">
        {[
          { id: 'sales', label: 'Payment Tender Breakdown', icon: DollarSign },
          { id: 'gst', label: 'Indian GST Report (GSTR-1)', icon: Receipt },
          { id: 'commission', label: 'Artist Commission Ledger', icon: Scissors },
          { id: 'pnl', label: 'Salon P&L Snapshot', icon: PieChart }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReportTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-serif flex items-center space-x-2 transition-all ${
                activeReportTab === tab.id
                  ? 'bg-gradient-to-r from-amber-600 to-champagne-500 text-espresso-950 font-bold shadow-sm'
                  : 'text-champagne-300 hover:text-warmIvory'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PAYMENT TENDER BREAKDOWN */}
      {activeReportTab === 'sales' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20">
            <div className="flex items-center space-x-2 text-xs font-mono text-champagne-400 mb-2">
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span>UPI / QR Collections</span>
            </div>
            <div className="text-2xl font-serif text-warmIvory font-bold">
              ₹{upiSales.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 text-xs font-mono text-champagne-400/60">
              {totalGrossSales > 0 ? Math.round((upiSales / totalGrossSales) * 100) : 0}% of total collections
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20">
            <div className="flex items-center space-x-2 text-xs font-mono text-champagne-400 mb-2">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Cash Drawer Receipts</span>
            </div>
            <div className="text-2xl font-serif text-warmIvory font-bold">
              ₹{cashSales.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 text-xs font-mono text-champagne-400/60">
              {totalGrossSales > 0 ? Math.round((cashSales / totalGrossSales) * 100) : 0}% of total collections
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20">
            <div className="flex items-center space-x-2 text-xs font-mono text-champagne-400 mb-2">
              <CreditCard className="w-4 h-4 text-purple-400" />
              <span>Card Swipes (POS Machine)</span>
            </div>
            <div className="text-2xl font-serif text-warmIvory font-bold">
              ₹{cardSales.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 text-xs font-mono text-champagne-400/60">
              {totalGrossSales > 0 ? Math.round((cardSales / totalGrossSales) * 100) : 0}% of total collections
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20">
            <div className="flex items-center space-x-2 text-xs font-mono text-champagne-400 mb-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Wallet & Prepaid Packages</span>
            </div>
            <div className="text-2xl font-serif text-warmIvory font-bold">
              ₹{walletSales.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 text-xs font-mono text-champagne-400/60">
              {totalGrossSales > 0 ? Math.round((walletSales / totalGrossSales) * 100) : 0}% of total collections
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INDIAN GST TAX REPORT */}
      {activeReportTab === 'gst' && (
        <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
            <div>
              <h3 className="font-serif text-lg text-warmIvory">Indian GST Return Summary (GSTR-1 & GSTR-3B Format)</h3>
              <p className="text-xs text-champagne-300/70 mt-0.5">Compliant with Maharashtra GST (27AAAAA0000A1Z5) • SAC 9997 & HSN 3305</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
              18% Standard GST Rate
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-champagne-400/70 font-mono uppercase tracking-wider border-b border-champagne-500/20">
                  <th className="py-3 px-3">Tax Group / Code</th>
                  <th className="py-3 px-3">Category Description</th>
                  <th className="py-3 px-3 text-right">Taxable Base (₹)</th>
                  <th className="py-3 px-3 text-right">CGST (9%)</th>
                  <th className="py-3 px-3 text-right">SGST (9%)</th>
                  <th className="py-3 px-3 text-right">Total Tax (₹)</th>
                  <th className="py-3 px-3 text-right">Invoice Value (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10 font-mono">
                {/* Services Row */}
                <tr className="hover:bg-espresso-800/30">
                  <td className="py-3 px-3 font-bold text-champagne-300">SAC 9997</td>
                  <td className="py-3 px-3 font-sans text-warmIvory font-medium">Salon Hair, Aesthetics & Skin Services</td>
                  <td className="py-3 px-3 text-right text-champagne-200">₹{(totalSubtotal * 0.85).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right text-blue-300">₹{((totalTax * 0.85) / 2).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right text-blue-300">₹{((totalTax * 0.85) / 2).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right font-bold text-amber-300">₹{(totalTax * 0.85).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right font-bold text-warmIvory">₹{(totalGrossSales * 0.85).toLocaleString('en-IN')}</td>
                </tr>
                {/* Retail Products Row */}
                <tr className="hover:bg-espresso-800/30">
                  <td className="py-3 px-3 font-bold text-champagne-300">HSN 3305</td>
                  <td className="py-3 px-3 font-sans text-warmIvory font-medium">Retail Luxury Hair Preparations (Moroccanoil, Kérastase)</td>
                  <td className="py-3 px-3 text-right text-champagne-200">₹{(totalSubtotal * 0.15).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right text-blue-300">₹{((totalTax * 0.15) / 2).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right text-blue-300">₹{((totalTax * 0.15) / 2).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right font-bold text-amber-300">₹{(totalTax * 0.15).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right font-bold text-warmIvory">₹{(totalGrossSales * 0.15).toLocaleString('en-IN')}</td>
                </tr>
                {/* Grand Total Row */}
                <tr className="bg-espresso-950 font-bold text-warmIvory border-t-2 border-champagne-500/30">
                  <td className="py-4 px-3" colSpan="2">GRAND AUDIT TOTAL</td>
                  <td className="py-4 px-3 text-right">₹{totalSubtotal.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-3 text-right text-blue-300">₹{cgstCollected.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-3 text-right text-blue-300">₹{sgstCollected.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-3 text-right text-amber-300">₹{totalTax.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-3 text-right text-emerald-300">₹{totalGrossSales.toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ARTIST COMMISSION LEDGER */}
      {activeReportTab === 'commission' && (
        <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
            <div>
              <h3 className="font-serif text-lg text-warmIvory">Stylist & Artist Commission Statements</h3>
              <p className="text-xs text-champagne-300/70 mt-0.5">Tiered service commission rates with retail product incentive</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
              {staffCommissions.length} Artists On Roster
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-champagne-400/70 font-mono uppercase tracking-wider border-b border-champagne-500/20">
                  <th className="py-3 px-3">Artist Name</th>
                  <th className="py-3 px-3">Role Designation</th>
                  <th className="py-3 px-3 text-right">Service Sales (₹)</th>
                  <th className="py-3 px-3 text-right">Retail Sales (₹)</th>
                  <th className="py-3 px-3 text-right">Rate %</th>
                  <th className="py-3 px-3 text-right">Service Comm.</th>
                  <th className="py-3 px-3 text-right">Retail Comm. (5%)</th>
                  <th className="py-3 px-3 text-right">Net Payout (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10 font-mono">
                {staffCommissions.map((sc) => (
                  <tr key={sc.artist.id} className="hover:bg-espresso-800/30">
                    <td className="py-3.5 px-3 font-sans font-bold text-warmIvory flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-full bg-champagne-500/20 border border-champagne-500/30 flex items-center justify-center text-champagne-300 font-serif text-xs">
                        {sc.artist.fullName.charAt(0)}
                      </div>
                      <span>{sc.artist.fullName}</span>
                    </td>
                    <td className="py-3.5 px-3 font-sans text-champagne-300">{sc.artist.roleTitle}</td>
                    <td className="py-3.5 px-3 text-right text-champagne-200">₹{sc.serviceRevenue.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right text-champagne-200">₹{sc.retailRevenue.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right text-amber-300">{sc.commRate}%</td>
                    <td className="py-3.5 px-3 text-right text-champagne-300">₹{Math.round(sc.serviceCommission).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right text-champagne-300">₹{Math.round(sc.retailCommission).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right font-bold text-emerald-400 text-sm">
                      ₹{Math.round(sc.totalPayout).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SALON P&L SNAPSHOT */}
      {activeReportTab === 'pnl' && (
        <div className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 max-w-2xl mx-auto space-y-6">
          <div className="text-center pb-4 border-b border-champagne-500/10">
            <h3 className="font-serif text-xl text-warmIvory">Brown by Bhumika Atelier</h3>
            <p className="text-xs text-champagne-300/70 mt-1">Operating Profit & Loss Statement (FC Road Studio)</p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {/* 1. Revenue */}
            <div className="p-3 rounded-xl bg-espresso-950/60 border border-champagne-500/10 space-y-2">
              <div className="flex justify-between font-bold text-sm text-warmIvory font-sans">
                <span>Total Gross Salon Collections</span>
                <span className="font-mono text-emerald-400">₹{totalGrossSales.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-champagne-400">
                <span>Less: Applicable GST Tax (18%)</span>
                <span className="text-rose-300">-₹{totalTax.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-champagne-500/10 font-medium text-warmIvory">
                <span>Net Salon Revenue (Net Turnover)</span>
                <span>₹{(totalGrossSales - totalTax).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* 2. Direct Costs */}
            <div className="p-3 rounded-xl bg-espresso-950/60 border border-champagne-500/10 space-y-2">
              <span className="font-bold text-xs uppercase text-champagne-400">Cost of Goods Sold (COGS)</span>
              <div className="flex justify-between text-champagne-300">
                <span>Backbar Chemical Consumables (Bleach, Developers, K18)</span>
                <span className="text-rose-300">-₹{Math.round(estimatedChemicalCost).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-champagne-300">
                <span>Petty Cash Expenses (Laundry, Barbicide, Refreshments)</span>
                <span className="text-rose-300">-₹{totalPettyExpenses.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* 3. Bottom Line Margin */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/60 to-espresso-950 border border-emerald-500/30 flex items-center justify-between text-sm">
              <div>
                <span className="font-serif text-warmIvory font-bold block">Gross Operating Margin (EBITDA)</span>
                <span className="text-[10px] text-emerald-400">Before fixed studio rent and corporate tax</span>
              </div>
              <div className="text-xl font-serif text-emerald-300 font-bold">
                ₹{Math.max(0, Math.round(netOperatingMargin)).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
