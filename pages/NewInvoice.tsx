import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray, FormProvider, Controller } from 'react-hook-form';
import { format, addDays } from 'date-fns';
import { 
  Card, 
  Button, 
  Input, 
  Badge, 
  PageContainer, 
  PageHeader, 
  AppIcon 
} from '../components/UI';
import { Autocomplete, AutocompleteOption } from '../components/Autocomplete';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';
import { BOOKINGS } from '../data/sampleData';
import { Booking, Invoice, InvoiceLineItem } from '../types';

interface LineItem extends InvoiceLineItem {
  amount: number;
}

interface InvoiceFormData {
  invoiceNumber: string;
  status: 'Draft' | 'Sent';
  issueDate: string;
  dueDate: string;
  agreementId?: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerPhone: string;
  vehicleInfo?: string;
  lineItems: LineItem[];
  taxRate: number;
  discount: number;
  notes: string;
  paymentInstructions: string;
}

const NewInvoice: React.FC = () => {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);

  const defaultValues: InvoiceFormData = {
    invoiceNumber: `INV-${Math.floor(Math.random() * 90000) + 10000}`,
    status: 'Draft',
    issueDate: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    agreementId: '',
    customerName: '',
    customerEmail: '',
    customerAddress: '',
    customerPhone: '',
    lineItems: [{ description: '', qty: 1, rate: 0, amount: 0 }],
    taxRate: 10,
    discount: 0,
    notes: 'Thank you for choosing TNB Cars.',
    paymentInstructions: 'Please pay via bank transfer to:\nBSB: 032372\nAccount: 498774\nRef: [Invoice Number]'
  };

  const methods = useForm<InvoiceFormData>({ defaultValues });
  const { control, register, handleSubmit, watch, setValue, formState: { errors } } = methods;
  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });

  const watchedItems = watch("lineItems");
  const watchedTax = watch("taxRate");
  const watchedDiscount = watch("discount");
  const selectedAgreementId = watch("agreementId");

  const subtotal = useMemo(() => {
    return watchedItems.reduce((acc, item) => acc + (Number(item.qty) * Number(item.rate) || 0), 0);
  }, [watchedItems]);

  const taxAmount = (subtotal * (watchedTax / 100));
  const total = subtotal + taxAmount - watchedDiscount;

  const agreementOptions = useMemo(() => 
    BOOKINGS.map(b => ({
      id: b.id,
      label: `${b.id} - ${b.customerName}`,
      sublabel: `${b.carModel} • ${b.startDate}`,
      status: b.status,
      icon: ICONS.CalendarRange,
      data: b
    })), []);

  const handleAgreementSelect = (opt: AutocompleteOption) => {
    const booking = opt.data as Booking;
    const options = { shouldValidate: true, shouldDirty: true };
    setValue('agreementId', booking.id, options);
    setValue('customerName', booking.customerName, options);
    setValue('customerEmail', booking.customerEmail || '', options);
    setValue('customerAddress', booking.customerAddress || '', options);
    setValue('customerPhone', booking.customerMobile || '', options);
    setValue('vehicleInfo', `${booking.carModel} (${booking.carRegistration})`, options);
    
    if (watchedItems.length <= 1 && (!watchedItems[0] || !watchedItems[0].description)) {
      if (watchedItems[0]) remove(0);
      append({ 
        description: `Weekly Rental Fee - ${booking.carModel}`, 
        qty: 1, 
        rate: booking.weeklyFee, 
        amount: booking.weeklyFee 
      });
    }
  };

  const onSubmit = async (data: InvoiceFormData) => {
    setIsSaving(true);
    
    const newInvoice: Invoice = {
      id: data.invoiceNumber,
      bookingId: data.agreementId || 'N/A',
      customerId: 'NEW', 
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerAddress: data.customerAddress,
      customerPhone: data.customerPhone,
      issueDate: data.issueDate,
      dueDate: data.dueDate,
      amount: total,
      status: 'Unpaid',
      lineItems: data.lineItems.map(item => ({
        description: item.description,
        qty: item.qty,
        rate: item.rate
      })),
      taxRate: data.taxRate,
      discount: data.discount,
      notes: data.notes,
      paymentInstructions: data.paymentInstructions
    };

    const existing: Invoice[] = JSON.parse(localStorage.getItem('driveadmin_invoices') || '[]');
    localStorage.setItem('driveadmin_invoices', JSON.stringify([newInvoice, ...existing]));

    setTimeout(() => {
      setIsSaving(false);
      navigate('/invoices');
    }, 1000);
  };

  return (
    <PageContainer variant="form">
      <PageHeader 
        title="New Invoice" 
        description="Generate a tax invoice for vehicle rental or service charges."
        backAction={() => navigate('/invoices')}
        actions={
          <div className="flex items-center gap-3 no-print">
            <Button variant="ghost" onClick={() => navigate('/invoices')}>Discard</Button>
            <Button variant="secondary" onClick={handleSubmit(onSubmit)} isLoading={isSaving}>Save Draft</Button>
            <Button onClick={handleSubmit(onSubmit)} isLoading={isSaving}>Issue Invoice</Button>
          </div>
        }
      />

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-24">
          <Card className="max-w-5xl mx-auto shadow-2xl border-slate-800 overflow-visible text-left">
            <div className="p-8 sm:p-12 border-b border-slate-800 bg-slate-900/50">
              <div className="flex flex-col md:flex-row justify-between gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center">
                      <AppIcon icon={ICONS.Car} className="text-white" size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black tracking-tight text-slate-100">TNB CARS</h2>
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
                    <Badge variant="neutral">DRAFT</Badge>
                    <span className="text-lg font-black text-slate-100 tracking-tight">#{watch('invoiceNumber')}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 sm:p-12 grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2">Bill To</h3>
                
                <div className="space-y-4">
                  {!selectedAgreementId ? (
                    <Autocomplete 
                      label="Search Active Agreement" 
                      placeholder="Auto-fill from agreement..."
                      options={agreementOptions}
                      onSelect={handleAgreementSelect}
                      icon={ICONS.CalendarRange}
                    />
                  ) : (
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between animate-in fade-in slide-in-from-top-2">
                       <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                           <AppIcon icon={ICONS.FileText} size={18} />
                         </div>
                         <div>
                           <p className="text-sm font-bold text-slate-100">Linked: {selectedAgreementId}</p>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Lease Context</p>
                         </div>
                       </div>
                       <button 
                         type="button" 
                         onClick={() => setValue('agreementId', '')}
                         className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                       >
                         <AppIcon icon={ICONS.X} size={16} strokeWidth={3} />
                       </button>
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    <Input label="Customer Name" {...register('customerName', { required: 'Required' })} error={errors.customerName?.message} />
                    <Input label="Email Address" type="email" {...register('customerEmail')} />
                    <Input label="Phone" {...register('customerPhone')} />
                    <Input label="Address" {...register('customerAddress')} />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2 mb-6">Invoice Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Controller
                    name="issueDate"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <DatePicker 
                        label="Issue Date" 
                        value={field.value} 
                        onChange={field.onChange} 
                        placeholder="Select Date"
                      />
                    )}
                  />
                  <Controller
                    name="dueDate"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <DatePicker 
                        label="Due Date" 
                        value={field.value} 
                        onChange={field.onChange} 
                        placeholder="Select Date"
                        minDate={new Date(watch('issueDate'))}
                      />
                    )}
                  />
                </div>

                {watch('vehicleInfo') && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/25 rounded-2xl animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-3">
                      <AppIcon icon={ICONS.ShieldCheck} className="text-blue-600" size={18} />
                      <div>
                        <p className="text-xs font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Linked Asset</p>
                        <p className="text-sm font-bold text-blue-900">{watch('vehicleInfo')}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 sm:p-12 space-y-6">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest border-b border-slate-800 pb-2 flex-1">Line Items</h3>
              <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-black text-slate-500 uppercase tracking-widest">
                <div className="col-span-6">Description</div>
                <div className="col-span-1 text-center">Qty</div>
                <div className="col-span-2 text-right">Rate</div>
                <div className="col-span-2 text-right">Amount</div>
                <div className="col-span-1"></div>
              </div>
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="group animate-in fade-in duration-300">
                    <div className="flex flex-col md:grid md:grid-cols-12 gap-4 p-4 md:p-2 bg-slate-900 md:bg-transparent rounded-2xl md:rounded-none relative">
                      <div className="col-span-6">
                        <input 
                          {...register(`lineItems.${index}.description` as const, { required: 'Required' })}
                          placeholder="e.g. Weekly Hire Fee"
                          className="w-full bg-slate-900 md:bg-slate-900 border border-slate-800 md:border-transparent rounded-xl md:rounded-lg px-4 py-2 focus:bg-slate-900 focus:border-slate-700 focus:ring-0 transition-all font-bold text-slate-100"
                        />
                      </div>
                      <div className="col-span-1 flex md:block items-center gap-4">
                        <span className="md:hidden text-xs font-black text-slate-500 uppercase w-12">Qty</span>
                        <input 
                          type="number"
                          {...register(`lineItems.${index}.qty` as const, { valueAsNumber: true, required: true })}
                          className="w-full text-center bg-slate-900 md:bg-slate-900 border border-slate-800 md:border-transparent rounded-xl md:rounded-lg px-2 py-2 focus:bg-slate-900 focus:border-slate-700 transition-all font-bold"
                        />
                      </div>
                      <div className="col-span-2 flex md:block items-center gap-4">
                        <span className="md:hidden text-xs font-black text-slate-500 uppercase w-12">Rate</span>
                        <input 
                          type="number"
                          step="0.01"
                          {...register(`lineItems.${index}.rate` as const, { valueAsNumber: true, required: true })}
                          className="w-full text-right bg-slate-900 md:bg-slate-900 border border-slate-800 md:border-transparent rounded-xl md:rounded-lg px-4 py-2 focus:bg-slate-900 focus:border-slate-700 transition-all font-black"
                        />
                      </div>
                      <div className="col-span-2 flex md:block items-center gap-4">
                        <span className="md:hidden text-xs font-black text-slate-500 uppercase w-12">Total</span>
                        <div className="w-full text-right px-4 py-2 font-black text-slate-100">
                          ${((watch(`lineItems.${index}.qty`) || 0) * (watch(`lineItems.${index}.rate`) || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                      <div className="col-span-1 flex justify-end items-center">
                        <button 
                          type="button" 
                          onClick={() => remove(index)}
                          className="p-2 text-slate-300 hover:text-red-500 transition-colors md:opacity-0 group-hover:opacity-100"
                        >
                          <AppIcon icon={ICONS.Trash} size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-4 no-print">
                <Button 
                  type="button" 
                  variant="secondary" 
                  size="sm" 
                  icon={<AppIcon icon={ICONS.Plus} size={16} />} 
                  onClick={() => append({ description: '', qty: 1, rate: 0, amount: 0 })}
                >
                  Add Custom Item
                </Button>
              </div>
            </div>

            <div className="p-8 sm:p-12 border-t border-slate-800 flex flex-col md:flex-row gap-12 bg-slate-900/30">
              <div className="flex-1 space-y-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Internal Notes</label>
                  <textarea 
                    {...register('notes')}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-slate-900 transition-all min-h-[100px]"
                    placeholder="Visible to customer..."
                  />
                </div>
              </div>
              <div className="w-full md:w-80 space-y-4">
                <div className="flex justify-between items-center text-slate-500 font-bold">
                  <span>Subtotal</span>
                  <span className="text-slate-100">${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="h-px bg-slate-800 my-4"></div>
                <div className="flex justify-between items-end">
                  <div className="space-y-0.5">
                    <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Total Due</p>
                    <p className="text-xs font-bold text-slate-500 uppercase">AUD</p>
                  </div>
                  <div className="text-4xl font-black text-slate-100 tracking-tight">
                    ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </form>
      </FormProvider>
    </PageContainer>
  );
};

export default NewInvoice;
