import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Table, Badge, PageContainer, PageHeader, AppIcon, EmptyState } from '../components/UI';
import { ICONS } from '../constants';
import { INVOICES as INITIAL_INVOICES } from '../data/sampleData';
import { Invoice } from '../types';

const Invoices: React.FC = () => {
  const navigate = useNavigate();
  
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('driveadmin_invoices');
    const parsedSaved = saved ? JSON.parse(saved) : [];
    // Combine saved with initial samples, avoiding duplicates by ID
    const savedIds = new Set(parsedSaved.map((i: Invoice) => i.id));
    const filteredInitial = INITIAL_INVOICES.filter(i => !savedIds.has(i.id));
    return [...parsedSaved, ...filteredInitial].sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  });

  const handleEmail = (email: string) => {
    alert(`Invoice transmission initiated to ${email}`);
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently remove this invoice from the ledger? This action is irreversible.')) {
      const updated = invoices.filter(i => i.id !== id);
      setInvoices(updated);
      // Persist the deletion by filtering the saved list
      const savedRaw = localStorage.getItem('driveadmin_invoices');
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        const newSaved = saved.filter((i: Invoice) => i.id !== id);
        localStorage.setItem('driveadmin_invoices', JSON.stringify(newSaved));
      }
    }
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Billing Ledger" 
        description="Comprehensive log of financial documents and accounts receivable." 
        actions={
          <Button onClick={() => navigate('/invoices/new')} icon={<AppIcon icon={ICONS.Plus} />} size="md">
            Issue Invoice
          </Button>
        }
      />

      <Card className="no-print">
        {invoices.length > 0 ? (
          <Table headers={['Reference', 'Hirer / ID', 'Financials', 'Due Date', 'Status', 'Actions']}>
            {invoices.map(inv => (
              <tr key={inv.id} className="hover:bg-slate-900/50 transition-colors group">
                <td className="px-6 py-6">
                  <button 
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                    className="font-black text-slate-100 text-lg tracking-tight hover:text-blue-600 transition-colors"
                  >
                    {inv.id}
                  </button>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1.5 tracking-widest">Agreement: {inv.bookingId}</p>
                </td>
                <td className="px-6 py-6">
                  <p className="text-base font-black text-slate-100 leading-none">{inv.customerName}</p>
                  <p className="text-xs text-slate-500 font-medium mt-2 truncate max-w-[180px]">{inv.customerEmail || 'No contact email'}</p>
                </td>
                <td className="px-6 py-6">
                  <p className="text-lg font-black text-slate-100">${inv.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">Gross Balance</p>
                </td>
                <td className="px-6 py-6">
                  <p className="text-sm font-bold text-slate-300">{new Date(inv.dueDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </td>
                <td className="px-6 py-6">
                  <Badge variant={inv.status === 'Paid' ? 'success' : inv.status === 'Overdue' ? 'danger' : 'warning'}>
                    {inv.status}
                  </Badge>
                </td>
                <td className="px-6 py-6 text-right">
                  <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                    <Button variant="ghost" size="sm" className="p-2.5 h-auto rounded-xl" onClick={() => navigate(`/invoices/${inv.id}`)}>
                      <AppIcon icon={ICONS.Eye} size={18} />
                    </Button>
                    <Button variant="ghost" size="sm" className="p-2.5 h-auto rounded-xl" onClick={() => handleEmail(inv.customerEmail || 'client@example.com')}>
                      <AppIcon icon={ICONS.Mail} size={18} />
                    </Button>
                    <Button variant="ghost" size="sm" className="p-2.5 h-auto rounded-xl text-red-300 hover:bg-red-500/10" onClick={() => handleDelete(inv.id)}>
                      <AppIcon icon={ICONS.Trash} size={18} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <EmptyState 
            title="Invoice ledger empty" 
            description="No documents found in the database. Start by issuing a new invoice."
            icon={ICONS.FileText}
            action={<Button onClick={() => navigate('/invoices/new')}>Issue First Invoice</Button>}
          />
        )}
      </Card>
    </PageContainer>
  );
};

export default Invoices;
