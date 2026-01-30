
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, isWithinInterval, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { Card, Button, Table, Badge, Input, PageContainer, PageHeader } from '../components/UI';
import { DateRangePicker } from '../components/DateRangePicker';
import { ICONS } from '../constants';
import { TRANSACTIONS as SAMPLE_TRANSACTIONS } from '../data/sampleData';
import { Transaction, DateRange, Metric } from '../types';

const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [dateRange, setDateRange] = useState<DateRange>({ from: undefined, to: undefined });

  // Sync with local storage if manual payments were logged
  const transactions = useMemo(() => {
    const savedManual: Transaction[] = JSON.parse(localStorage.getItem('driveadmin_transactions_manual') || '[]');
    // Filter out sample duplicates if IDs overlap (unlikely with our random IDs but safe)
    const initialIds = new Set(SAMPLE_TRANSACTIONS.map(t => t.id));
    const uniqueManual = savedManual.filter(t => !initialIds.has(t.id));
    return [...uniqueManual, ...SAMPLE_TRANSACTIONS].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, []);

  // Summary Metrics Calculation
  const metrics: Metric[] = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const last30DaysStart = subDays(now, 30);

    const thisMonthTotal = transactions
      .filter(t => t.status === 'Paid' && new Date(t.date) >= monthStart && new Date(t.date) <= monthEnd)
      .reduce((sum, t) => sum + t.amount, 0);

    const last30DaysTotal = transactions
      .filter(t => t.status === 'Paid' && new Date(t.date) >= last30DaysStart)
      .reduce((sum, t) => sum + t.amount, 0);

    const failedCount = transactions.filter(t => t.status === 'Failed').length;

    return [
      { label: 'Revenue (This Month)', value: `$${thisMonthTotal.toLocaleString()}`, change: 8.2, trend: 'up' },
      { label: 'Revenue (Last 30 Days)', value: `$${last30DaysTotal.toLocaleString()}`, change: 12.5, trend: 'up' },
      { label: 'Failed Payments', value: failedCount.toString(), change: -2, trend: 'down' },
      { label: 'Success Rate', value: '94.8%', change: 0.5, trend: 'up' },
    ];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = 
        t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.referenceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesMethod = methodFilter === 'All' || t.method === methodFilter;
      
      let matchesDate = true;
      if (dateRange.from && dateRange.to) {
        matchesDate = isWithinInterval(new Date(t.date), { 
          start: dateRange.from, 
          end: dateRange.to 
        });
      }

      return matchesSearch && matchesStatus && matchesMethod && matchesDate;
    });
  }, [transactions, searchQuery, statusFilter, methodFilter, dateRange]);

  const getStatusVariant = (status: Transaction['status']) => {
    switch (status) {
      case 'Paid': return 'success';
      case 'Pending': return 'warning';
      case 'Failed': return 'danger';
      case 'Refunded': return 'neutral';
      default: return 'neutral';
    }
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Transactions" 
        description="Unified ledger of all payments, bond deposits, and refunds." 
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" icon={<ICONS.Download size={18} />}>Export CSV</Button>
            <Button icon={<ICONS.Plus size={18} />} onClick={() => navigate('/transactions/manual/new')}>Log Manual Payment</Button>
          </div>
        }
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <Card key={i} className="p-6">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest">{m.label}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-100 tracking-tight">{m.value}</span>
              <span className={`text-xs font-bold ${m.trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                {m.trend === 'up' ? '↑' : '↓'} {Math.abs(m.change)}%
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Filter Bar */}
      <Card className="p-4 sm:p-6 bg-slate-900/50 border-slate-800">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 w-full">
            <Input 
              placeholder="Search by customer, reference, or ID..." 
              icon={<ICONS.Search size={18} />} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
            <DateRangePicker 
              onRangeChange={setDateRange} 
              initialRange={dateRange} 
              placeholder="Date Range"
            />
            <select 
              className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-sm font-bold focus:ring-2 focus:ring-slate-900"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>
            <select 
              className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-sm font-bold focus:ring-2 focus:ring-slate-900"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              <option value="All">All Methods</option>
              <option value="Card">Card</option>
              <option value="Direct Debit">Direct Debit</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Main Table */}
      <Card>
        <div className="hidden md:block">
          <Table headers={['Transaction', 'Customer', 'Reference', 'Amount', 'Method', 'Status', 'Actions']}>
            {filteredTransactions.map(txn => (
              <tr key={txn.id} className="hover:bg-slate-900/50 transition-colors group">
                <td className="px-6 py-5">
                  <p className="text-base font-black text-slate-100 tracking-tight leading-none">{txn.id}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1.5">{format(new Date(txn.date), 'MMM d, h:mm a')}</p>
                </td>
                <td className="px-6 py-5">
                  <p className="text-base font-bold text-slate-200 leading-tight">{txn.customerName}</p>
                  <p className="text-xs text-slate-500 font-medium truncate max-w-[150px]">{txn.customerEmail}</p>
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral">{txn.referenceType}</Badge>
                    <span className="text-sm font-black text-slate-100">{txn.referenceId}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="text-lg font-black text-slate-100">${txn.amount.toFixed(2)}</span>
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    {txn.method === 'Card' ? <ICONS.CreditCard size={14} /> : txn.method === 'Cash' ? <ICONS.Wallet size={14} /> : <ICONS.ExternalLink size={14} />}
                    {txn.method}
                  </div>
                </td>
                <td className="px-6 py-5">
                  <Badge variant={getStatusVariant(txn.status)}>{txn.status}</Badge>
                </td>
                <td className="px-6 py-5 text-right">
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/transactions/${txn.id}`)} icon={<ICONS.Eye size={16} />}>
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </Table>
        </div>

        {/* Mobile List View */}
        <div className="md:hidden divide-y divide-slate-800">
          {filteredTransactions.map(txn => (
            <div key={txn.id} className="p-4 space-y-3" onClick={() => navigate(`/transactions/${txn.id}`)}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-black text-slate-100">{txn.id}</p>
                  <p className="text-xs text-slate-500">{format(new Date(txn.date), 'MMM d, yyyy • h:mm a')}</p>
                </div>
                <Badge variant={getStatusVariant(txn.status)}>{txn.status}</Badge>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-base font-bold text-slate-100 leading-tight">{txn.customerName}</p>
                  <p className="text-xs text-slate-500 font-medium">Ref: {txn.referenceId}</p>
                </div>
                <p className="text-xl font-black text-slate-100">${txn.amount.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        {filteredTransactions.length === 0 && (
          <div className="py-20 text-center">
            <ICONS.History size={48} className="mx-auto text-slate-200 mb-4" />
            <h3 className="text-xl font-black text-slate-100 tracking-tight">No transactions found</h3>
            <p className="text-slate-500 mt-1">Adjust your filters or search query to find records.</p>
            <Button variant="secondary" className="mt-6" onClick={() => { setSearchQuery(''); setStatusFilter('All'); setMethodFilter('All'); setDateRange({from: undefined, to: undefined}); }}>
              Clear All Filters
            </Button>
          </div>
        )}
      </Card>
    </PageContainer>
  );
};

export default Transactions;
