import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { useAuth } from '../context/AuthContext';
import { 
  Package, 
  CreditCard, 
  Gift, 
  Search, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  User, 
  Sparkles, 
  Scissors, 
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Tag,
  DollarSign,
  Smartphone,
  Layers
} from 'lucide-react';

export default function PackagesPage() {
  const { 
    packages, 
    clientPackages, 
    clients, 
    services, 
    createPackage, 
    issuePackage, 
    redeemPackageCredit, 
    debitPackageWallet,
    loadLiveSupabaseData 
  } = useSalon();

  const [activeTab, setActiveTab] = useState('passes'); // 'passes' | 'catalog'
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedPass, setSelectedPass] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Issue Form State
  const [issueForm, setIssueForm] = useState({
    clientId: '',
    packageId: '',
    paymentMethod: 'upi'
  });

  // Create Package Form State
  const [createForm, setCreateForm] = useState({
    name: '',
    packageType: 'count_based', // 'count_based' | 'value_based' | 'membership_tier'
    price: '',
    worthValue: '',
    validityDays: 180,
    totalCredits: 5,
    discountPct: 0,
    serviceNames: [],
    description: ''
  });

  // Quick Redeem Form
  const [redeemCredits, setRedeemCredits] = useState(1);
  const [redeemServiceName, setRedeemServiceName] = useState('');
  const [debitAmount, setDebitAmount] = useState('');

  // Filter client passes
  const filteredPasses = clientPackages.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      (p.client_name && p.client_name.toLowerCase().includes(q)) ||
      (p.client_phone && p.client_phone.includes(q)) ||
      (p.package_name && p.package_name.toLowerCase().includes(q))
    );
  });

  const handleIssueSubmit = async (e) => {
    e.preventDefault();
    if (!issueForm.clientId || !issueForm.packageId) return;
    setIsSubmitting(true);
    try {
      const client = clients.find(c => c.id === issueForm.clientId);
      const pkg = packages.find(p => p.id === issueForm.packageId);
      if (!client || !pkg) return;

      await issuePackage({
        clientId: client.id,
        clientName: client.fullName,
        clientPhone: client.phone,
        packageId: pkg.id,
        packageName: pkg.name,
        packageType: pkg.package_type,
        price: pkg.price,
        worthValue: pkg.worth_value,
        validityDays: pkg.validity_days,
        totalCredits: pkg.total_credits
      });

      setShowIssueModal(false);
      setIssueForm({ clientId: '', packageId: '', paymentMethod: 'upi' });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreatePackageSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.name || !createForm.price) return;
    setIsSubmitting(true);
    try {
      await createPackage({
        name: createForm.name,
        packageType: createForm.packageType,
        price: Number(createForm.price),
        worthValue: Number(createForm.worthValue || createForm.price),
        validityDays: Number(createForm.validityDays),
        totalCredits: Number(createForm.totalCredits || 1),
        discountPct: Number(createForm.discountPct || 0),
        serviceNames: createForm.serviceNames,
        description: createForm.description
      });
      setShowCreateModal(false);
      setCreateForm({
        name: '',
        packageType: 'count_based',
        price: '',
        worthValue: '',
        validityDays: 180,
        totalCredits: 5,
        discountPct: 0,
        serviceNames: [],
        description: ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRedeemSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPass) return;
    setIsSubmitting(true);
    try {
      if (selectedPass.package_type === 'count_based') {
        await redeemPackageCredit(selectedPass.id, redeemCredits, redeemServiceName || 'Salon Service');
      } else {
        await debitPackageWallet(selectedPass.id, debitAmount);
      }
      setShowRedeemModal(false);
      setSelectedPass(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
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
            <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-purple-500/10 text-purple-300 border border-purple-500/30">
              {clientPackages.filter(p => p.status === 'active').length} Active Passes Held
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-serif text-warmIvory tracking-wide">
            Memberships, Prepaid Packages & Wallet Passes
          </h1>
          <p className="text-xs lg:text-sm text-champagne-300/70 mt-1">
            Curate prepaid service bundles, deposit value wallets, and VIP memberships with instant redemption at checkout.
          </p>
        </div>

        {/* TOP ACTIONS */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-espresso-900 border border-champagne-500/30 text-champagne-200 hover:text-warmIvory hover:border-champagne-500/50 text-xs font-medium flex items-center space-x-2 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 text-champagne-400" />
            <span>New Package Plan</span>
          </button>

          <button
            onClick={() => setShowIssueModal(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase flex items-center space-x-2 shadow-lg shadow-amber-900/20 transition-all"
          >
            <Gift className="w-4 h-4" />
            <span>Issue Pass to Client</span>
          </button>
        </div>
      </div>

      {/* TABS & SEARCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 p-1 rounded-xl bg-espresso-900 border border-champagne-500/20 w-fit">
          <button
            onClick={() => setActiveTab('passes')}
            className={`px-4 py-2 rounded-lg text-xs font-serif transition-all ${
              activeTab === 'passes'
                ? 'bg-gradient-to-r from-amber-600 to-champagne-500 text-espresso-950 font-bold shadow-sm'
                : 'text-champagne-300 hover:text-warmIvory'
            }`}
          >
            Client Subscriptions & Active Passes ({clientPackages.length})
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-lg text-xs font-serif transition-all ${
              activeTab === 'catalog'
                ? 'bg-gradient-to-r from-amber-600 to-champagne-500 text-espresso-950 font-bold shadow-sm'
                : 'text-champagne-300 hover:text-warmIvory'
            }`}
          >
            Package & Membership Catalog ({packages.length})
          </button>
        </div>

        {activeTab === 'passes' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-champagne-500/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by client or pass..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-espresso-900/80 border border-champagne-500/20 rounded-xl text-xs text-warmIvory placeholder-champagne-500/50 focus:outline-none focus:border-champagne-400"
            />
          </div>
        )}
      </div>

      {/* TAB 1: CLIENT PASSES */}
      {activeTab === 'passes' && (
        <div className="space-y-4">
          {filteredPasses.length === 0 ? (
            <div className="text-center py-16 rounded-2xl bg-espresso-900/40 border border-champagne-500/10">
              <Package className="w-12 h-12 text-champagne-500/30 mx-auto mb-3" />
              <h3 className="font-serif text-lg text-warmIvory">No Client Passes Found</h3>
              <p className="text-xs text-champagne-400/60 mt-1 max-w-sm mx-auto">
                Issue a prepaid blowout series, bridal pass, or credit wallet to an existing guest.
              </p>
              <button
                onClick={() => setShowIssueModal(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-champagne-500/20 border border-champagne-500/30 text-champagne-200 text-xs font-mono"
              >
                + Issue Pass Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPasses.map((pass) => {
                const isActive = pass.status === 'active';
                const isCount = pass.package_type === 'count_based';
                const isValue = pass.package_type === 'value_based';

                return (
                  <div
                    key={pass.id}
                    className={`p-6 rounded-2xl border transition-all relative overflow-hidden backdrop-blur-md flex flex-col justify-between ${
                      isActive 
                        ? 'bg-espresso-900/60 border-champagne-500/30 hover:border-champagne-500/60 shadow-xl' 
                        : 'bg-espresso-950/40 border-champagne-500/10 opacity-70'
                    }`}
                  >
                    <div>
                      {/* Top status & badge */}
                      <div className="flex items-center justify-between pb-3 border-b border-champagne-500/10">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                          isCount 
                            ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' 
                            : isValue 
                              ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                              : 'bg-purple-500/10 text-purple-300 border border-purple-500/20'
                        }`}>
                          {isCount ? 'Sitting Bundle' : isValue ? 'Prepaid Wallet' : 'VIP Club'}
                        </span>
                        <span className={`text-[11px] font-mono font-medium ${isActive ? 'text-emerald-400' : 'text-champagne-500'}`}>
                          {pass.status.toUpperCase()}
                        </span>
                      </div>

                      {/* Package Name */}
                      <h3 className="font-serif text-base text-warmIvory font-medium mt-3">
                        {pass.package_name}
                      </h3>

                      {/* Guest Info */}
                      <div className="flex items-center space-x-2 mt-2 text-xs text-champagne-300">
                        <User className="w-3.5 h-3.5 text-champagne-400" />
                        <span className="font-semibold text-warmIvory">{pass.client_name}</span>
                        <span className="text-champagne-500">({pass.client_phone})</span>
                      </div>

                      {/* Credit / Balance meter */}
                      <div className="mt-4 p-3.5 rounded-xl bg-espresso-950/60 border border-champagne-500/10 space-y-2">
                        {isCount ? (
                          <>
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span className="text-champagne-400">Remaining Sittings:</span>
                              <span className="text-warmIvory font-bold text-sm">
                                {pass.remaining_credits} / {pass.total_credits} Sessions
                              </span>
                            </div>
                            <div className="w-full bg-espresso-800 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-amber-500 to-champagne-400 h-full rounded-full transition-all"
                                style={{ width: `${Math.min(100, (pass.remaining_credits / Math.max(1, pass.total_credits)) * 100)}%` }}
                              />
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span className="text-champagne-400">Available Wallet Balance:</span>
                              <span className="text-emerald-300 font-bold text-sm">
                                ₹{Number(pass.remaining_value || 0).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <p className="text-[11px] text-champagne-400/60 font-mono">
                              Initial value: ₹{Number(pass.total_value || 0).toLocaleString('en-IN')}
                            </p>
                          </>
                        )}
                      </div>

                      {/* Validity */}
                      <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-champagne-400/70">
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3 text-champagne-500" />
                          <span>Expires: {new Date(pass.expiry_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </span>
                      </div>
                    </div>

                    {/* Bottom Action */}
                    {isActive && (
                      <button
                        onClick={() => {
                          setSelectedPass(pass);
                          setShowRedeemModal(true);
                        }}
                        className="w-full mt-4 py-2.5 rounded-xl bg-espresso-800 hover:bg-espresso-700 border border-champagne-500/30 text-xs font-serif font-bold text-champagne-200 hover:text-warmIvory flex items-center justify-center space-x-2 transition-all shadow-sm"
                      >
                        <Scissors className="w-3.5 h-3.5 text-champagne-400" />
                        <span>{isCount ? 'Redeem 1 Session' : 'Debit from Pass'}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PACKAGES CATALOG */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 hover:border-champagne-500/40 transition-all flex flex-col justify-between shadow-xl backdrop-blur-md relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-champagne-500/10">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-champagne-500/10 text-champagne-300 border border-champagne-500/20">
                    {pkg.package_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono text-champagne-400">
                    Valid {pkg.validity_days} Days
                  </span>
                </div>

                <h3 className="font-serif text-lg text-warmIvory font-medium mt-3">
                  {pkg.name}
                </h3>
                <p className="text-xs text-champagne-300/70 mt-1 line-clamp-2">
                  {pkg.description || 'Exclusive luxury salon package.'}
                </p>

                {/* Price Matrix */}
                <div className="mt-4 p-3.5 rounded-xl bg-espresso-950/60 border border-champagne-500/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-champagne-400/70 uppercase">Client Pays</span>
                    <div className="text-xl font-serif text-warmIvory font-bold">
                      ₹{Number(pkg.price).toLocaleString('en-IN')}
                    </div>
                  </div>
                  {pkg.worth_value > pkg.price && (
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-emerald-400/80 uppercase">Total Worth</span>
                      <div className="text-sm font-mono text-emerald-300 font-bold line-through">
                        ₹{Number(pkg.worth_value).toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Features & Inclusions */}
                {pkg.service_names && pkg.service_names.length > 0 && (
                  <div className="mt-3">
                    <span className="text-[10px] font-mono text-champagne-400/70 uppercase">Included Services:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {pkg.service_names.map((srv, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-espresso-800 text-[10px] font-mono text-champagne-300 border border-champagne-500/10">
                          {srv}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setIssueForm(prev => ({ ...prev, packageId: pkg.id }));
                  setShowIssueModal(true);
                }}
                className="w-full mt-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center space-x-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Issue This Package</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ISSUE PACKAGE MODAL */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <Gift className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Issue Package to Guest</h3>
              </div>
              <button onClick={() => setShowIssueModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleIssueSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Select Client</label>
                <select
                  required
                  value={issueForm.clientId}
                  onChange={(e) => setIssueForm(prev => ({ ...prev, clientId: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                >
                  <option value="">-- Choose guest from directory --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Select Package / Pass Plan</label>
                <select
                  required
                  value={issueForm.packageId}
                  onChange={(e) => setIssueForm(prev => ({ ...prev, packageId: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                >
                  <option value="">-- Choose package plan --</option>
                  {packages.map(p => (
                    <option key={p.id} value={p.id}>{p.name} — ₹{Number(p.price).toLocaleString('en-IN')}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Payment Method</label>
                <select
                  value={issueForm.paymentMethod}
                  onChange={(e) => setIssueForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                >
                  <option value="upi">UPI / QR Code</option>
                  <option value="cash">Cash Tender</option>
                  <option value="card">Credit / Debit Card</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Issuing...' : 'Confirm & Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PACKAGE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <Package className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Create New Package Plan</h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleCreatePackageSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Package Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Signature Hollywood Blowout Series"
                  value={createForm.name}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Package Type</label>
                  <select
                    value={createForm.packageType}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, packageType: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                  >
                    <option value="count_based">Count Based (Sittings)</option>
                    <option value="value_based">Value Wallet Pass</option>
                    <option value="membership_tier">VIP Discount Tier</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Validity (Days)</label>
                  <input
                    type="number"
                    required
                    value={createForm.validityDays}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, validityDays: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="3200"
                    value={createForm.price}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Worth Value (₹)</label>
                  <input
                    type="number"
                    placeholder="4000"
                    value={createForm.worthValue}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, worthValue: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
              </div>

              {createForm.packageType === 'count_based' && (
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Total Sittings / Credits</label>
                  <input
                    type="number"
                    min="1"
                    value={createForm.totalCredits}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, totalCredits: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Description / Perks</label>
                <textarea
                  rows="2"
                  placeholder="e.g. 5 Hollywood blowouts with complimentary thermal head wash & Olaplex gloss."
                  value={createForm.description}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Saving...' : 'Create Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK REDEEM MODAL */}
      {showRedeemModal && selectedPass && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <Scissors className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Redeem Guest Pass</h3>
              </div>
              <button onClick={() => setShowRedeemModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleRedeemSubmit} className="mt-4 space-y-4">
              <div className="p-3.5 rounded-xl bg-espresso-950 border border-champagne-500/10 space-y-1 text-xs font-mono">
                <div className="text-champagne-400">Guest: <span className="text-warmIvory font-medium">{selectedPass.client_name}</span></div>
                <div className="text-champagne-400">Pass: <span className="text-amber-300 font-medium">{selectedPass.package_name}</span></div>
                <div className="text-champagne-400">
                  Current Balance:{' '}
                  <span className="text-emerald-400 font-bold">
                    {selectedPass.package_type === 'count_based' 
                      ? `${selectedPass.remaining_credits} Sittings left` 
                      : `₹${Number(selectedPass.remaining_value || 0).toLocaleString('en-IN')} Wallet balance`}
                  </span>
                </div>
              </div>

              {selectedPass.package_type === 'count_based' ? (
                <>
                  <div>
                    <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Sessions to Redeem</label>
                    <input
                      type="number"
                      min="1"
                      max={selectedPass.remaining_credits}
                      value={redeemCredits}
                      onChange={(e) => setRedeemCredits(e.target.value)}
                      className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Service Delivered</label>
                    <input
                      type="text"
                      placeholder="e.g. Signature Hollywood Blowout"
                      value={redeemServiceName}
                      onChange={(e) => setRedeemServiceName(e.target.value)}
                      className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Amount to Debit (₹)</label>
                  <input
                    type="number"
                    min="1"
                    max={selectedPass.remaining_value}
                    required
                    value={debitAmount}
                    onChange={(e) => setDebitAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-sm font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
              )}

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowRedeemModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Redeeming...' : 'Confirm Redemption'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
