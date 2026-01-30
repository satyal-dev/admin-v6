
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Card, 
  Button, 
  Badge, 
  PageContainer, 
  PageHeader 
} from '../components/UI';
import { ICONS } from '../constants';
import { INVOICES as SAMPLE_INVOICES } from '../data/sampleData';
import { Invoice } from '../types';

const InvoiceDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    const saved: Invoice[] = JSON.parse(localStorage.getItem('driveadmin_invoices') || '[]');
    const found = saved.find(i => i.id === id) || SAMPLE_INVOICES.find(i => i.id === id);
    if (found) {
      setInvoice(found);
    }
  }, [id]);

  if (!invoice) {
    return (
      <PageContainer variant="details">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ICONS.Search size={64} className="text-slate-200 mb-6" />
          <h2 className="text-3xl font-black text-slate-100 tracking-tight">Invoice Not Found</h2>
          <p className="text-slate-500 mt-2 max-w-sm">The invoice record you are looking for does not exist.</p>
          <Button variant="secondary" className="mt-8" onClick={() => navigate('/invoices')}>
            Back to Invoices
          </Button>
        </div>
      </PageContainer>
    );
  }

  // Calculate totals based on saved data or defaults
  const lineItems = invoice.lineItems || [
    { description: 'Vehicle Lease Services', qty: 1, rate: invoice.amount }
  ];
  
  const subtotal = lineItems.reduce((acc, item) => acc + (item.qty * item.rate), 0);
  const taxRate = invoice.taxRate ?? 10;
  const discount = invoice.discount ?? 0;
  const taxAmount = (subtotal * (taxRate / 100));
  const total = subtotal + taxAmount - discount;

  const handlePrint = () => {
    window.print();
  };

  return (
    <PageContainer variant="form">
      <PageHeader 
        title={`Invoice ${invoice.id}`} 
        description={`Issued for ${invoice.customerName} on ${invoice.issueDate}.`}
        backAction={() => navigate('/invoices')}
        actions={
          <div className="flex items-center gap-3 no-print">
            <Button variant="secondary" onClick={handlePrint} icon={<ICONS.Printer size={18} />}>Print</Button>
            <Button variant="secondary" icon={<ICONS.Mail size={18} />} onClick={() => alert('Invoice emailed!')}>Email Hirer</Button>
            <Button icon={<ICONS.Download size={18} />}>Download PDF</Button>
          </div>
        }
      />

      <div className="space-y-8 pb-24">
        <Card className="max-w-5xl mx-auto shadow-2xl border-slate-800 overflow-visible bg-slate-900">
          {/* Invoice Header Section - Matches NewInvoice */}
          <div className="p-8 sm:p-12 border-b border-slate-800 bg-slate-900/50">
            <div className="flex flex-col md:flex-row justify-between gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center">
                    <ICONS.Car className="text-white" size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight text-slate-100 uppercase">TNB CARS</h2>
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Premium Fleet Management</p>
                  </div>
                </div>
                <div className="text-sm text-slate-500 font-medium leading-relaxed">
                  28 Jardine Drive<br />
                  Edmondson Park, NSW 2174<br />
                  admin@tnbcars.com.au
                </div>
              </div>

              <div className="flex flex-col md:items-end gap-4">
                <h1 className="text-5xl font-black text-slate-100 tracking-tighter uppercase">Invoice</h1>
                <div className="flex items-center gap-2">
                  <Badge variant={invoice.status === 'Paid' ? 'success' : 'warning'}>{invoice.status.toUpperCase()}</Badge>
                  <span className="text-lg font-black text-slate-100 tracking-tight">#{invoice.id}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Parties and Meta */}
          <div className="p-8 sm:p-12 grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2 mb-6">Bill To</h3>
              <div className="space-y-1">
                <p className="text-2xl font-black text-slate-100 tracking-tight">{invoice.customerName}</p>
                <p className="text-base font-bold text-slate-500">{invoice.customerEmail || 'No email provided'}</p>
                {invoice.customerPhone && <p className="text-sm text-slate-500 font-medium">{invoice.customerPhone}</p>}
                {invoice.customerAddress && <p className="text-sm text-slate-500 font-medium mt-2 leading-relaxed">{invoice.customerAddress}</p>}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2 mb-6">Invoice Details</h3>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Issue Date</p>
                  <p className="text-base font-black text-slate-100">{invoice.issueDate}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Due Date</p>
                  <p className="text-base font-black text-slate-100">{invoice.dueDate}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Agreement ID</p>
                  <p className="text-base font-bold text-blue-300 underline cursor-pointer hover:text-blue-200" onClick={() => navigate(`/bookings/${invoice.bookingId}`)}>{invoice.bookingId}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="p-8 sm:p-12">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2 mb-6">Service Summary</h3>
            
            <div className="w-full">
              <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                <div className="col-span-6">Description</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-2 text-right">Rate</div>
                <div className="col-span-2 text-right">Amount</div>
              </div>

              <div className="divide-y divide-slate-800">
                {lineItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col md:grid md:grid-cols-12 gap-4 p-4 md:px-4 md:py-6">
                    <div className="col-span-6">
                      <p className="text-base font-black text-slate-100 leading-tight">{item.description}</p>
                    </div>
                    <div className="col-span-2 flex md:block justify-between items-center">
                      <span className="md:hidden text-xs font-black text-slate-500 uppercase">Qty</span>
                      <p className="text-base font-bold text-slate-100 md:text-center">{item.qty}</p>
                    </div>
                    <div className="col-span-2 flex md:block justify-between items-center">
                      <span className="md:hidden text-xs font-black text-slate-500 uppercase">Rate</span>
                      <p className="text-base font-bold text-slate-100 md:text-right">${item.rate.toLocaleString()}</p>
                    </div>
                    <div className="col-span-2 flex md:block justify-between items-center">
                      <span className="md:hidden text-xs font-black text-slate-500 uppercase">Total</span>
                      <p className="text-base font-black text-slate-100 text-right">${(item.qty * item.rate).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Totals Section */}
          <div className="p-8 sm:p-12 border-t border-slate-800 flex flex-col md:flex-row gap-12 bg-slate-900/30">
            <div className="flex-1 space-y-6">
              {invoice.notes && (
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Notes</label>
                  <p className="text-sm text-slate-300 font-medium italic bg-slate-900 p-4 rounded-2xl border border-slate-800 leading-relaxed">
                    {invoice.notes}
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Payment Instructions</label>
                <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                  <pre className="text-xs text-slate-500 font-mono whitespace-pre-line leading-relaxed">
                    {invoice.paymentInstructions || 'Direct deposit to TNB CARS PTY LTD\nBSB: 032372\nACC: 498774'}
                  </pre>
                </div>
              </div>
            </div>

            <div className="w-full md:w-80 space-y-4">
              <div className="flex justify-between items-center text-slate-500 font-bold">
                <span>Subtotal</span>
                <span className="text-slate-100">${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center text-slate-500 font-bold">
                <span>Tax ({taxRate}%)</span>
                <span className="text-slate-100">${taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              {discount > 0 && (
              <div className="flex justify-between items-center text-emerald-300 font-bold">
                <span>Discount</span>
                <span>-${discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              )}
              <div className="h-px bg-slate-800 my-4"></div>
              <div className="flex justify-between items-end">
                <div className="space-y-0.5">
                  <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Total Balance</p>
                  <p className="text-xs font-bold text-slate-500 uppercase">AUD</p>
                </div>
                <div className="text-4xl font-black text-slate-100 tracking-tight">
                  ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              
              <div className="pt-8">
                <div className={`p-4 rounded-2xl flex items-center justify-between border ${invoice.status === 'Paid' ? 'bg-emerald-500/10 border-emerald-500/25' : 'bg-amber-500/10 border-amber-500/25'}`}>
                   <span className={`text-xs font-black uppercase tracking-widest ${invoice.status === 'Paid' ? 'text-emerald-200' : 'text-amber-200'}`}>
                     {invoice.status === 'Paid' ? 'Paid in Full' : 'Amount Due'}
                   </span>
                   <span className={`text-lg font-black ${invoice.status === 'Paid' ? 'text-emerald-200' : 'text-amber-200'}`}>
                     ${(invoice.status === 'Paid' ? 0 : total).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                   </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .max-w-5xl { max-width: 100% !important; border: none !important; box-shadow: none !important; }
          .bg-slate-900\\/30 { background-color: transparent !important; }
          .p-8 { padding: 1rem !important; }
          .sm\\:p-12 { padding: 1.5rem !important; }
        }
      `}</style>
    </PageContainer>
  );
};

export default InvoiceDetails;
