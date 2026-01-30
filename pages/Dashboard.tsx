import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Badge, Table, Button, PageContainer, PageHeader, AppIcon } from '../components/UI';
import { ICONS } from '../constants';
import { Metric } from '../types';
import { BOOKINGS, INVOICES } from '../data/sampleData';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const metrics: Metric[] = [
    { label: 'Revenue (Total)', value: '$24,560', change: 12.5, trend: 'up' },
    { label: 'Active Leases', value: '18', change: 5.2, trend: 'up' },
    { label: 'Hirers Onboarded', value: '142', change: -2.4, trend: 'down' },
    { label: 'Avg Duration', value: '4.2 days', change: 0, trend: 'neutral' },
  ];

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Fleet Overview" 
        description="Monitor system utilization, recurring revenue, and operational tasks." 
        actions={
          <div className="flex gap-3">
             <Button variant="secondary" icon={<AppIcon icon={ICONS.Download} />}>Generate CSV</Button>
             <Button size="md" onClick={() => navigate('/bookings/new')} icon={<AppIcon icon={ICONS.Plus} />}>Create Lease</Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <Card key={i} className="p-6 transition-all hover:border-slate-700">
            <p className="text-[13px] font-black text-slate-500 uppercase tracking-widest mb-3">{m.label}</p>
            <div className="flex items-baseline justify-between">
              <span className="text-4xl font-bold text-slate-100 tracking-tight leading-none">{m.value}</span>
              {m.change !== 0 && (
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-black uppercase ${m.trend === 'up' ? 'text-emerald-200 bg-emerald-500/10' : 'text-red-200 bg-red-500/10'}`}>
                  {m.trend === 'up' ? '↑' : '↓'}{Math.abs(m.change)}%
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">Recent Ledger Activity</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/bookings')} className="text-blue-300 font-bold hover:bg-blue-500/10 px-3">View Ledger</Button>
          </div>
          <Card>
            <Table headers={['Reference', 'Hirer Identity', 'Asset Details', 'Weekly Rate', 'Status']}>
              {BOOKINGS.map(booking => (
                <tr key={booking.id} className="hover:bg-slate-900/80 cursor-pointer group" onClick={() => navigate(`/bookings/${booking.id}`)}>
                  <td className="px-6 py-5">
                    <p className="text-base font-bold text-slate-100 group-hover:text-blue-600 transition-colors">{booking.id}</p>
                    <p className="text-xs text-slate-500 font-bold uppercase mt-1 tracking-widest">{booking.startDate}</p>
                  </td>
                  <td className="px-6 py-5 text-lg text-slate-200 font-semibold">{booking.customerName}</td>
                  <td className="px-6 py-5 text-sm text-slate-500 font-black uppercase tracking-widest">{booking.carModel}</td>
                  <td className="px-6 py-5 text-base text-slate-100 font-bold">${booking.weeklyFee}</td>
                  <td className="px-6 py-5">
                    <Badge variant={booking.status === 'Completed' ? 'success' : booking.status === 'Pending' ? 'warning' : 'info'}>
                      {booking.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">Invoicing Dues</h3>
          </div>
          <Card className="flex flex-col h-full bg-slate-900 divide-y divide-slate-800">
            <div className="flex-1 overflow-y-auto max-h-[500px] custom-scrollbar">
              {INVOICES.filter(inv => inv.status !== 'Paid').map(inv => (
                <div 
                  key={inv.id} 
                  className="p-5 flex items-center justify-between hover:bg-slate-900 transition-colors cursor-pointer group"
                  onClick={() => navigate(`/invoices/${inv.id}`)}
                >
                  <div className="space-y-1">
                    <p className="text-lg font-bold text-slate-100 leading-none">{inv.customerName}</p>
                    <p className="text-xs text-slate-500 font-black uppercase tracking-wider">Due {inv.dueDate}</p>
                  </div>
                  <div className="text-right space-y-1.5">
                    <p className="text-lg font-black text-slate-100 leading-none">${inv.amount}</p>
                    <Badge variant="warning">Unpaid</Badge>
                  </div>
                </div>
              ))}
              {INVOICES.filter(inv => inv.status !== 'Paid').length === 0 && (
                <div className="py-16 text-center px-6">
                  <AppIcon icon={ICONS.Success} size={32} className="mx-auto text-emerald-200 mb-4" strokeWidth={1.5} />
                  <p className="text-[13px] font-black text-slate-500 uppercase tracking-widest">Accounts Reconciled</p>
                </div>
              )}
            </div>
            <div className="p-5 bg-slate-900/50 border-t border-slate-800 mt-auto">
              <Button variant="secondary" className="w-full text-sm font-black uppercase tracking-widest" onClick={() => navigate('/invoices')}>Open Reconciliation Center</Button>
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
};

export default Dashboard;
