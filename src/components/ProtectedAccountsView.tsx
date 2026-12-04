import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProtectedAccount } from '../types';
import { 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Mail, 
  Phone, 
  CreditCard, 
  CheckCircle, 
  AlertTriangle, 
  Lock, 
  Info,
  Building,
  Edit2
} from 'lucide-react';

export const ProtectedAccountsView: React.FC = () => {
  const { protectedAccounts, addProtectedAccount, deleteProtectedAccount, showToast } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [accountType, setAccountType] = useState<ProtectedAccount['type']>('email');
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');
  const [institution, setInstitution] = useState('Chase Bank');
  const [finAccountType, setFinAccountType] = useState<ProtectedAccount['account_type']>('Checking');
  const [maskedDigits, setMaskedDigits] = useState('');

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();

    if (accountType === 'email') {
      if (!value || !value.includes('@')) {
        showToast('Please provide a valid email address', 'warning');
        return;
      }
      addProtectedAccount({
        type: 'email',
        label: label.trim() || 'Protected Email',
        value: value.trim(),
        is_verified: true,
        status: 'active',
      });
    } else if (accountType === 'phone') {
      if (!value || value.length < 7) {
        showToast('Please provide a valid phone number', 'warning');
        return;
      }
      addProtectedAccount({
        type: 'phone',
        label: label.trim() || 'Mobile Contact',
        value: value.trim(),
        is_verified: true,
        status: 'active',
      });
    } else {
      const cleanDigits = maskedDigits.replace(/[^\d]/g, '').slice(-4);
      const maskedFormatted = `•••• ${cleanDigits || '0000'}`;
      const compositeValue = `${institution} ${finAccountType} (${maskedFormatted})`;
      addProtectedAccount({
        type: 'financial_label',
        label: label.trim() || `${institution} Reference`,
        value: compositeValue,
        institution_name: institution,
        account_nickname: label.trim() || 'Primary Account',
        account_type: finAccountType,
        masked_identifier: maskedFormatted,
        is_verified: true,
        status: 'active',
      });
    }

    setModalOpen(false);
    setLabel('');
    setValue('');
    setMaskedDigits('');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Identity & Reference Register</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Protected Account Register
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Register your authorized email addresses, phone numbers, and safe financial institution nicknames. Enables the engine to correlate whether incoming messages mention your legitimate institutions.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Account Reference</span>
        </button>
      </div>

      {/* Strict Security Principle Banner */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold">
          <Lock className="w-4 h-4" />
          <span>Zero-Knowledge Financial Security Architecture</span>
        </div>
        <p className="text-slate-400 leading-relaxed text-[11px]">
          We <strong>never request, accept, or store</strong> bank passwords, PINs, CVVs, full card numbers, or OTPs. We store only safe metadata labels (e.g., institution name and masked last 4 digits) to detect deceptive bank fraud alerts and brand mimicry.
        </p>
      </div>

      {/* Accounts List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {protectedAccounts.map((acc) => {
          const isEmail = acc.type === 'email';
          const isPhone = acc.type === 'phone';
          const isFinancial = acc.type === 'financial_label';

          return (
            <div
              key={acc.id}
              className="p-4 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-3 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${
                    isEmail ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/40' :
                    isPhone ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/40' :
                    'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                  }`}>
                    {isEmail && <Mail className="w-4 h-4" />}
                    {isPhone && <Phone className="w-4 h-4" />}
                    {isFinancial && <CreditCard className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{acc.label}</h3>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">
                      {isFinancial ? `${acc.institution_name} · ${acc.account_type}` : acc.type.toUpperCase()}
                    </span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800/40">
                  {acc.status === 'active' ? 'Active' : 'Pending'}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200">
                {acc.value}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Verified Identity</span>
                </span>

                <button
                  onClick={() => deleteProtectedAccount(acc.id)}
                  className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                  title="Remove account reference"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Account Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b101e] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Register Protected Account</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Account Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('email')}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                      accountType === 'email'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('phone')}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                      accountType === 'phone'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Phone
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('financial_label')}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                      accountType === 'financial_label'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Bank Ref
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Reference Label / Nickname
                </label>
                <input
                  type="text"
                  required
                  placeholder={accountType === 'financial_label' ? 'e.g. Primary Checking' : 'e.g. Work Email'}
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {accountType === 'email' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="user@example.com"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}

              {accountType === 'phone' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}

              {accountType === 'financial_label' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Financial Institution Name
                    </label>
                    <select
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Chase Bank">Chase Bank</option>
                      <option value="Bank of America">Bank of America</option>
                      <option value="Wells Fargo">Wells Fargo</option>
                      <option value="Citibank">Citibank</option>
                      <option value="Capital One">Capital One</option>
                      <option value="Fidelity">Fidelity</option>
                      <option value="Other Institution">Other Financial Institution</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Account Type
                      </label>
                      <select
                        value={finAccountType}
                        onChange={(e) => setFinAccountType(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      >
                        <option value="Checking">Checking</option>
                        <option value="Savings">Savings</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Brokerage">Brokerage</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Masked Last 4 Digits
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="e.g. 4821"
                        value={maskedDigits}
                        onChange={(e) => setMaskedDigits(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>
                  </div>

                  <p className="text-[10px] text-amber-300/90 bg-amber-950/40 p-2 rounded-lg border border-amber-800/40">
                    ⚠️ Never enter full card numbers, PINs, or CVVs. Only the last 4 digits are used for benign reference.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 text-white hover:bg-cyan-500 transition-all"
                >
                  Save Protected Reference
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
