
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Card, Button, Badge, PageContainer, PageHeader } from '../components/UI';
import { ICONS } from '../constants';
import { TRANSACTIONS } from '../data/sampleData';
import { Transaction } from '../types';

const TransactionDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [txn, setTxn] = useState<Transaction | null>(null);

  useEffect(() => {
    const found = TRANSACTIONS.find(t => t.id === id);
    if (found) {
      setTxn(found);
    }
  }, [id]);

  if (!txn) {
    return (
      <PageContainer variant="details">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ICONS.Search size={64} className="text-slate-200 mb-6" />
          <h2 className="text-3xl font-black text-slate-100 tracking-tight">Record Not Found</h2>
          <p className="text-slate-500 mt-2 max-w-sm">The transaction you are looking for does not exist in our ledger.</p>
          <Button variant="secondary" className="mt-8" onClick={() => navigate('/transactions')}>
            Back to Ledger
          </Button>
        </div>
      </PageContainer>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleViewPDF = () => {
    // Logic to determine PDF routing based on requirement
    if (txn.referenceType === 'Invoice') {
      navigate(`/invoices/${txn.referenceId}`);
    } else if (txn.referenceType === 'Agreement') {
      navigate(`/agreements/${txn.referenceId}/pdf`);
    } else {
      // Default to print/receipt context
      window.print();
    }
  };

  const statusColors = {
    Paid: 'text-emerald-200 bg-emerald-500/10 border-emerald-500/25',
    Pending: 'text-amber-200 bg-amber-500/10 border-amber-500/25',
    Failed: 'text-red-200 bg-red-500/10 border-red-500/25',
    Refunded: 'text-slate-200 bg-slate-900/70 border-slate-800'
  };

  return (
    <PageContainer variant="details">
      <div className="no-print">
        <PageHeader 
          title="Transaction Details" 
          description={`Ledger entry for payment received from ${txn.customerName}.`}
          backAction={() => navigate('/transactions')}
          actions={
            <div className="flex gap-3">
              <Button variant="secondary" icon={<ICONS.Printer size={18} />} onClick={handlePrint}>Print Receipt</Button>
              <Button icon={<ICONS.FileText size={18} />} onClick={handleViewPDF}>View Source Document</Button>
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info Column */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="overflow-visible">
            <div className="p-8 sm:p-12">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Transaction ID</p>
                  <h2 className="text-3xl font-black text-slate-100 tracking-tight leading-tight">{txn.id}</h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`px-4 py-2 rounded-2xl border font-black text-sm uppercase tracking-widest ${statusColors[txn.status]}`}>
                    {txn.status}
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Amount Total</p>
                    <p className="text-4xl font-black text-slate-100 tracking-tighter">${txn.amount.toFixed(2)} <span className="text-sm font-bold text-slate-500">{txn.currency}</span></p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10 border-t border-slate-800 pt-10">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-3">Customer Information</h3>
                    <div className="space-y-1">
                      <p className="text-lg font-black text-slate-100 tracking-tight leading-tight">{txn.customerName}</p>
                      <p className="text-sm font-bold text-slate-500">{txn.customerEmail}</p>
                      {txn.customerPhone && <p className="text-sm font-bold text-slate-500">{txn.customerPhone}</p>}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-3">Payment Method</h3>
                    <div className="flex items-center gap-3 p-4 bg-slate-900 rounded-2xl border border-slate-800">
                      <div className="p-2.5 bg-slate-900 rounded-xl shadow-sm">
                        {txn.method === 'Card' ? <ICONS.CreditCard size={20} className="text-slate-100" /> : <ICONS.Wallet size={20} className="text-slate-100" />}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-100 uppercase tracking-tight leading-none">{txn.method}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1.5">Processed via Stripe</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-3">Linked Records</h3>
                    <div className="space-y-3">
                      <div 
                        className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-2xl cursor-pointer hover:border-slate-400 transition-all group"
                        onClick={() => txn.referenceType === 'Invoice' ? navigate(`/invoices/${txn.referenceId}`) : navigate(`/bookings/${txn.referenceId}`)}
                      >
                        <div className="flex items-center gap-3">
                           <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-900 group-hover:text-white transition-colors">
                              {txn.referenceType === 'Invoice' ? <ICONS.FileText size={16} /> : <ICONS.CalendarRange size={16} />}
                           </div>
                           <div>
                             <p className="text-xs font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Source {txn.referenceType}</p>
                             <p className="text-sm font-black text-slate-100">{txn.referenceId}</p>
                           </div>
                        </div>
                        <ICONS.ExternalLink size={14} className="text-slate-300" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-3">Internal Metadata</h3>
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-xs font-mono text-slate-500 space-y-2">
                       <p className="flex justify-between"><span>Entry Created:</span> <span className="text-slate-100 font-bold">{format(new Date(txn.date), 'yyyy-MM-dd HH:mm:ss')}</span></p>
                       <p className="flex justify-between"><span>Provider Ref:</span> <span className="text-slate-100 font-bold break-all ml-4">{txn.providerRef || 'MANUAL_ENTRY'}</span></p>
                    </div>
                  </div>
                </div>
              </div>

              {txn.notes && (
                <div className="mt-12 p-6 bg-blue-500/10 border border-blue-500/25 rounded-3xl">
                  <div className="flex gap-4">
                    <ICONS.AlertCircle className="text-blue-200 shrink-0" size={20} />
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-blue-100 uppercase tracking-widest">Transaction Notes</h4>
                      <p className="text-sm text-blue-100/80 font-medium leading-relaxed italic">"{txn.notes}"</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-8 no-print">
          <Card className="p-8">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              Receipt Management
            </h3>
            <div className="space-y-4">
              <Button variant="secondary" className="w-full justify-start" icon={<ICONS.Mail size={18} />}>Email to Customer</Button>
              <Button variant="secondary" className="w-full justify-start" icon={<ICONS.Send size={18} />}>Share Link</Button>
              <Button variant="secondary" className="w-full justify-start text-red-300 hover:bg-red-500/10" icon={<ICONS.RefreshCcw size={18} />}>Request Refund</Button>
            </div>
          </Card>

          <Card className="p-8 bg-slate-900 text-white shadow-2xl">
             <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center justify-center mb-6">
                  <ICONS.CheckCircle2 size={32} className="text-emerald-400" />
                </div>
                <h4 className="text-lg font-black tracking-tight">Verified Payment</h4>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">This transaction has been successfully authorized and settled via the primary processing channel.</p>
                <div className="mt-8 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl w-full">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Network ID</p>
                   <p className="text-xs font-mono font-bold truncate">NTW-0987-AX-9921-PQ</p>
                </div>
             </div>
          </Card>
        </div>
      </div>

      {/* Hidden Print Content (The "Real" Receipt) */}
      <div className="hidden print:block fixed inset-0 bg-slate-900 z-[9999] p-[20mm]">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="flex justify-between items-start border-b-8 border-slate-900 pb-8">
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-slate-100 leading-none">TNB CARS</h1>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">Premium Fleet Logistics</p>
              <div className="mt-6 text-xs text-slate-500 font-medium space-y-0.5">
                <p>28 Jardine Drive</p>
                <p>Edmondson Park, NSW 2174</p>
                <p>admin@tnbcars.com.au</p>
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-5xl font-black text-slate-100 tracking-tighter uppercase">Receipt</h2>
              <p className="text-lg font-bold text-slate-100 mt-2">ID: {txn.id}</p>
              <p className="text-sm font-black text-slate-500 uppercase tracking-widest mt-1">Issued: {format(new Date(txn.date), 'dd MMM yyyy')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2">Customer Info</p>
              <p className="text-xl font-black text-slate-100 leading-none">{txn.customerName}</p>
              <p className="text-sm font-bold text-slate-500 mt-2">{txn.customerEmail}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2">Payment Source</p>
              <p className="text-lg font-black text-slate-100 uppercase tracking-tight leading-none">{txn.method}</p>
              <p className="text-xs font-bold text-slate-500 mt-2">Source Ref: {txn.referenceId}</p>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 flex justify-between items-center">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest leading-none mb-2">Reference / Description</p>
              <p className="text-xl font-black text-slate-100 uppercase tracking-tight">{txn.referenceType} Entry • {txn.id}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest leading-none mb-1">Total Paid (AUD)</p>
              <p className="text-5xl font-black text-slate-100 tracking-tighter">${txn.amount.toFixed(2)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 pt-12">
            <div className="p-6 border-2 border-slate-800 rounded-[2.5rem] bg-slate-900/30">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Declaration</h4>
               <p className="text-[11px] leading-relaxed text-slate-500 font-medium italic">
                 This receipt confirms that payment has been successfully authorized for the amount specified above. 
                 The transaction has been logged in our secure ledger and linked to the source vehicle lease record. 
                 If you have any questions regarding this payment, please contact our support team quoting the Transaction ID.
               </p>
            </div>
          </div>

          <div className="mt-24 pt-8 border-t border-slate-800 text-center">
             <p className="text-xs font-black text-slate-500 uppercase tracking-widest leading-none">Thank you for your business</p>
             <p className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.2em] mt-2">© 2024 DriveAdmin Global Logistics • Registered NSW ABN: 97 676 498 534</p>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .max-w-5xl { max-width: 100% !important; border: none !important; box-shadow: none !important; }
          .p-8, .sm\\:p-12 { padding: 0 !important; }
          @page { margin: 10mm; size: A4; }
        }
      `}</style>
    </PageContainer>
  );
};

export default TransactionDetails;
