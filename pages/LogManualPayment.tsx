import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { 
  Card, 
  Button, 
  Input, 
  PageContainer, 
  PageHeader, 
  AppIcon
} from '../components/UI';
import { Autocomplete, AutocompleteOption } from '../components/Autocomplete';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';
import { BOOKINGS, INVOICES } from '../data/sampleData';
import { Booking, Invoice, Transaction } from '../types';

interface ManualPaymentFormData {
  linkType: 'Agreement' | 'Invoice';
  linkedId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  status: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  reference: string;
  notes: string;
  receivedBy: string;
  attachmentUrl?: string;
}

const LogManualPayment: React.FC = () => {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Booking | Invoice | null>(null);

  const { control, register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ManualPaymentFormData>({
    defaultValues: {
      linkType: 'Agreement',
      paymentDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'Paid',
      receivedBy: 'Admin User',
    }
  });

  const watchLinkType = watch('linkType');

  useEffect(() => {
    setSelectedEntity(null);
    setValue('linkedId', '');
    setValue('amount', 0);
  }, [watchLinkType, setValue]);

  const agreementOptions = useMemo(() => 
    BOOKINGS.map(b => ({
      id: b.id,
      label: `${b.id} - ${b.customerName}`,
      sublabel: `${b.carModel} • ${b.startDate}`,
      status: b.status,
      icon: ICONS.CalendarRange,
      data: b
    })), []);

  const invoiceOptions = useMemo(() => 
    INVOICES.map(i => ({
      id: i.id,
      label: `${i.id} - ${i.customerName}`,
      sublabel: `$${i.amount.toLocaleString()} • Due: ${i.dueDate}`,
      status: i.status,
      icon: ICONS.FileText,
      data: i
    })), []);

  const onSubmit = async (data: ManualPaymentFormData) => {
    if (!selectedEntity) {
      alert('Please select an Agreement or Invoice to link the payment.');
      return;
    }

    setIsSaving(true);
    
    const newTxn: Transaction = {
      id: `TXN-MAN-${Math.floor(Math.random() * 90000) + 10000}`,
      date: new Date(data.paymentDate).toISOString(),
      customerId: selectedEntity.customerId,
      customerName: selectedEntity.customerName,
      customerEmail: (selectedEntity as any).customerEmail || 'manual@example.com',
      amount: Number(data.amount),
      currency: 'AUD',
      status: data.status,
      method: data.paymentMethod,
      referenceType: data.linkType,
      referenceId: data.linkedId,
      providerRef: data.reference || 'MANUAL_ENTRY',
      notes: data.notes,
      attachmentUrl: data.attachmentUrl,
      receivedBy: data.receivedBy
    };

    const existing: Transaction[] = JSON.parse(localStorage.getItem('driveadmin_transactions_manual') || '[]');
    localStorage.setItem('driveadmin_transactions_manual', JSON.stringify([newTxn, ...existing]));

    setTimeout(() => {
      setIsSaving(false);
      navigate(`/transactions`);
    }, 1200);
  };

  const handleEntitySelect = (opt: AutocompleteOption) => {
    setSelectedEntity(opt.data);
    setValue('linkedId', opt.id);
    if (watchLinkType === 'Invoice') {
      setValue('amount', (opt.data as Invoice).amount);
    } else if (watchLinkType === 'Agreement') {
      setValue('amount', (opt.data as Booking).weeklyFee);
    }
  };

  return (
    <PageContainer variant="form">
      <PageHeader 
        title="Log Manual Entry" 
        description="Record a payment received via offline channels."
        backAction={() => navigate('/transactions')}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-32 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          <div className="lg:col-span-2 space-y-10">
            <Card className="p-8">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                1. Context & Ledger Link
              </h3>
              
              <div className="space-y-8">
                <div className="flex gap-4">
                  {['Agreement', 'Invoice'].map((type) => (
                    <label key={type} className="flex-1 cursor-pointer group">
                      <input 
                        type="radio" 
                        className="sr-only peer" 
                        value={type} 
                        {...register('linkType')} 
                      />
                      <div className="p-6 border-2 border-slate-800 rounded-3xl flex flex-col items-center gap-3 transition-all group-hover:border-slate-700 peer-checked:border-blue-500/60 peer-checked:bg-blue-500/10">
                        <AppIcon icon={type === 'Agreement' ? ICONS.CalendarRange : ICONS.FileText} size={28} className="text-slate-500 group-peer-checked:text-blue-200" />
                        <span className="text-sm font-black uppercase tracking-widest">Link to {type}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="animate-in fade-in duration-300">
                  <Autocomplete 
                    label={`Identify ${watchLinkType}`} 
                    placeholder={`Search by ID or Hirer...`}
                    options={watchLinkType === 'Agreement' ? agreementOptions : invoiceOptions}
                    onSelect={handleEntitySelect}
                    error={errors.linkedId?.message}
                    icon={watchLinkType === 'Agreement' ? ICONS.CalendarRange : ICONS.FileText}
                    value={selectedEntity?.id}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                2. Commercial Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input 
                  label="Amount Total (AUD)" 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00"
                  icon={<span className="text-slate-500 font-bold">$</span>}
                  {...register('amount', { required: 'Required', min: 0.01 })} 
                  error={errors.amount?.message}
                />

                <Controller
                  name="paymentDate"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <DatePicker 
                      label="Payment Date" 
                      value={field.value} 
                      onChange={field.onChange} 
                      placeholder="Select Date"
                    />
                  )}
                />

                <div className="space-y-2">
                  <label className="text-[15px] font-bold text-slate-300 uppercase tracking-wide ml-0.5">Method</label>
                  <select 
                    {...register('paymentMethod', { required: true })}
                    className="flex h-12 w-full rounded-xl border border-slate-800 bg-slate-900 px-4 text-base focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                  >
                    <option value="Cash">Physical Cash</option>
                    <option value="Bank Transfer">Bank Transfer (EFT)</option>
                    <option value="Card (Manual)">Card (Manual Entry)</option>
                    <option value="Cheque">Bank Cheque</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[15px] font-bold text-slate-300 uppercase tracking-wide ml-0.5">Final Status</label>
                  <select 
                    {...register('status', { required: true })}
                    className="flex h-12 w-full rounded-xl border border-slate-800 bg-slate-900 px-4 text-base focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                  >
                    <option value="Paid">Authorised & Cleared</option>
                    <option value="Pending">Pending Clearance</option>
                  </select>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                3. Audit & Narrative
              </h3>
              
              <div className="space-y-8">
                <Input label="External Reference" placeholder="e.g. Receipt #, Bank Txn ID" {...register('reference')} />
                <div className="space-y-2">
                  <label className="text-[15px] font-bold text-slate-300 uppercase tracking-wide ml-0.5">Technical Notes</label>
                  <textarea 
                    className="flex min-h-[120px] w-full rounded-2xl border border-slate-800 bg-slate-900 px-5 py-4 text-base focus:ring-2 focus:ring-slate-900 outline-none transition-all resize-none"
                    placeholder="Provide additional context for the ledger entry..."
                    {...register('notes')}
                  />
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-8 sticky top-10">
            <Card className="overflow-hidden shadow-lg border-slate-800">
              <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                <div>
                  <h4 className="text-[10px] font-black uppercase text-white/40 tracking-widest leading-none mb-1">Target Account</h4>
                  <p className="text-xl font-bold tracking-tight">{selectedEntity ? selectedEntity.customerName : 'Awaiting Selection'}</p>
                </div>
                <AppIcon icon={ICONS.Users} size={24} className="text-white/20" />
              </div>
              <div className="p-8 space-y-8">
                {!selectedEntity ? (
                  <div className="flex flex-col items-center py-10 text-center text-slate-300">
                    <AppIcon icon={ICONS.Search} size={40} className="mb-4 opacity-30" />
                    <p className="text-xs font-bold uppercase tracking-[0.2em] leading-relaxed">Identify a record to link this payment</p>
                  </div>
                ) : (
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex justify-between items-center py-2 border-b border-slate-800">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Source ID</span>
                      <span className="text-base font-black text-slate-100">{selectedEntity.id}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Balance Impact</span>
                      <span className="text-2xl font-black text-slate-100">-${Number(watch('amount') || 0).toLocaleString()}</span>
                    </div>
                    <div className="pt-4">
                       <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3">
                          <AppIcon icon={ICONS.CheckCircle2} size={18} className="text-emerald-300" />
                          <p className="text-[11px] font-bold text-emerald-200 uppercase tracking-tight">Ledger auto-sync active</p>
                       </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
            
            <div className="p-2">
              <Button 
                className="w-full h-16 rounded-[2rem] shadow-2xl" 
                type="submit" 
                isLoading={isSaving}
                disabled={!selectedEntity}
                icon={<AppIcon icon={ICONS.CheckCircle2} size={22} />}
              >
                Log Ledger Entry
              </Button>
              <Button variant="ghost" className="w-full mt-4" onClick={() => navigate('/transactions')}>Discard</Button>
            </div>
          </div>
        </div>
      </form>
    </PageContainer>
  );
};

export default LogManualPayment;
