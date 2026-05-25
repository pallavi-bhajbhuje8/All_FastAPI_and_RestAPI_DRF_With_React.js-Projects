import React, { useEffect, useState } from 'react';
import { DollarSign, CheckCircle, Clock, AlertCircle, Download, CreditCard } from 'lucide-react';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

function Billing() {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = () => {
    api.get('/health/invoices').then(r => setInvoices(r.data)).finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handlePay = async (id) => {
    try {
      await api.put(`/health/invoices/${id}/pay`);
      toast.success('Payment recorded!');
      fetchData();
    } catch { toast.error('Payment failed'); }
  };

  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const totalUnpaid = invoices.filter(i => i.status === 'unpaid').reduce((s, i) => s + i.amount, 0);

  const statusConfig = {
    paid:    { badge: 'badge-completed', icon: CheckCircle, iconColor: 'text-emerald-400' },
    unpaid:  { badge: 'badge-pending',   icon: Clock,         iconColor: 'text-yellow-400' },
    overdue: { badge: 'badge-cancelled', icon: AlertCircle,   iconColor: 'text-red-400' },
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-display font-bold text-white text-xl">Billing & Invoices</h2>
        <p className="text-secondary text-sm mt-0.5">Track your healthcare payments</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Paid',    value: `$${totalPaid.toFixed(2)}`,   color: 'bg-emerald-500/15 text-emerald-400', icon: CheckCircle },
          { label: 'Outstanding',   value: `$${totalUnpaid.toFixed(2)}`, color: 'bg-yellow-500/15 text-yellow-400',  icon: Clock },
          { label: 'Total Invoices',value: invoices.length,              color: 'bg-brand-500/15 text-brand-400',    icon: DollarSign },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="stat-card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-2xl text-white">{value}</div>
              <div className="text-secondary text-sm">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Invoices Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-surface-border">
          <h3 className="font-display font-bold text-white">Invoice History</h3>
        </div>
        {invoices.length === 0 ? (
          <div className="py-16 text-center">
            <DollarSign className="w-10 h-10 text-muted mx-auto mb-3" />
            <p className="text-secondary text-sm">No invoices yet</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {invoices.map((inv, i) => {
              const cfg = statusConfig[inv.status] || statusConfig.unpaid;
              const StatusIcon = cfg.icon;
              return (
                <div key={inv.id} className="flex items-center gap-4 p-4 hover:bg-surface-elevated/50 transition-all animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${inv.status === 'paid' ? 'bg-emerald-500/15' : 'bg-yellow-500/15'}`}>
                    <StatusIcon className={`w-4 h-4 ${cfg.iconColor}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{inv.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {inv.patient && <span className="text-xs text-muted">{inv.patient.full_name}</span>}
                      {inv.created_at && <span className="text-xs text-muted">• {format(parseISO(inv.created_at), 'MMM d, yyyy')}</span>}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="font-display font-bold text-white text-lg">${inv.amount.toFixed(2)}</div>
                    <span className={cfg.badge}>{inv.status}</span>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-surface-elevated hover:border-brand-500/50 border border-surface-border text-secondary hover:text-white transition-all" title="Download">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {inv.status === 'unpaid' && (
                      <button
                        onClick={() => handlePay(inv.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold rounded-lg transition-all"
                      >
                        <CreditCard className="w-3 h-3" /> Pay
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Billing;