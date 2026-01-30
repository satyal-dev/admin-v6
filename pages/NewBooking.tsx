import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, FormProvider, useFormContext, useFieldArray } from 'react-hook-form';
import { format } from 'date-fns';
import { Card, Button, Input, PageContainer, PageHeader, Badge, AppIcon, FormFooter } from '../components/UI';
import { Autocomplete, AutocompleteOption } from '../components/Autocomplete';
import { DateRangePicker } from '../components/DateRangePicker';
import { ICONS } from '../constants';
import { CUSTOMERS, VEHICLES } from '../data/sampleData';
import { Booking } from '../types';

const STEPS = [
  { id: 1, title: 'Agreement Basics' },
  { id: 2, title: 'Hirer Identity' },
  { id: 3, title: 'Vehicle Allocation' },
  { id: 4, title: 'Condition Audit' },
  { id: 5, title: 'Execution Review' },
];

const StepHeader: React.FC<{ currentStep: number; totalSteps: number; title: string }> = ({ currentStep, totalSteps, title }) => (
  <div className="space-y-5 mb-10">
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Step {currentStep} of {totalSteps}</p>
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">{title}</h2>
      </div>
      <div className="hidden sm:flex gap-2">
        {STEPS.map((s) => (
          <div 
            key={s.id} 
            className={`w-2 h-2 rounded-full transition-all duration-300 ${s.id <= currentStep ? 'bg-gray-900 scale-125' : 'bg-slate-800'}`}
          />
        ))}
      </div>
    </div>
    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
      <div 
        className="h-full bg-gray-900 transition-all duration-500"
        style={{ width: `${(currentStep / totalSteps) * 100}%` }}
      />
    </div>
  </div>
);

const StepBasics = () => {
  const { register, setValue, watch } = useFormContext<Booking>();
  const startDate = watch('startDate');
  const endDate = watch('endDate');

  const initialRange = useMemo(() => ({
    from: startDate ? new Date(startDate) : undefined,
    to: endDate ? new Date(endDate) : undefined
  }), [startDate, endDate]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
        <Input label="Agreement Category" placeholder="e.g. Weekly Rental" {...register('agreementType', { required: true })} />
        <DateRangePicker 
          label="Lease Schedule"
          initialRange={initialRange}
          onRangeChange={(range) => {
            if (range.from) setValue('startDate', format(range.from, 'yyyy-MM-dd'), { shouldValidate: true, shouldDirty: true });
            if (range.to) setValue('endDate', format(range.to, 'yyyy-MM-dd'), { shouldValidate: true, shouldDirty: true });
          }}
        />
      </div>
    </div>
  );
};

const StepParties = () => {
  const { setValue, watch } = useFormContext<Booking>();
  const customerId = watch('customerId');
  const customerName = watch('customerName');
  const customerEmail = watch('customerEmail');
  const customerMobile = watch('customerMobile');
  const customerLicenseNo = watch('customerLicenseNo');

  const customerOptions = useMemo(() => 
    CUSTOMERS.map(c => ({
      id: c.id,
      label: c.name,
      sublabel: `${c.email} • ${c.phone}`,
      status: c.status,
      icon: ICONS.Users,
      data: c
    })), []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {!customerId ? (
        <Autocomplete 
          label="Identify Hirer" 
          placeholder="Search by name, phone or email..."
          options={customerOptions}
          onSelect={(opt) => {
            const c = opt.data;
            setValue('customerId', c.id, { shouldValidate: true, shouldDirty: true });
            setValue('customerName', c.name, { shouldValidate: true, shouldDirty: true });
            setValue('customerEmail', c.email, { shouldValidate: true, shouldDirty: true });
            setValue('customerMobile', c.phone, { shouldValidate: true, shouldDirty: true });
            setValue('customerDOB', c.dob, { shouldValidate: true, shouldDirty: true });
            setValue('customerAddress', c.address, { shouldValidate: true, shouldDirty: true });
            setValue('customerLicenseNo', c.licenseNumber, { shouldValidate: true, shouldDirty: true });
            setValue('customerLicenseExpiry', c.licenseExpiry, { shouldValidate: true, shouldDirty: true });
            setValue('emergencyContactName', c.emergencyContactName, { shouldValidate: true, shouldDirty: true });
            setValue('emergencyContactNumber', c.emergencyContactNumber, { shouldValidate: true, shouldDirty: true });
          }}
        />
      ) : (
        <Card className="p-8 border-slate-800 bg-slate-900/30 text-left">
          <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center text-white font-black text-xl shadow-lg">
                {customerName?.[0]}
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-100 tracking-tight leading-none">{customerName}</h4>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2 leading-none">Record: {customerId}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setValue('customerId', '')} icon={<AppIcon icon={ICONS.X} size={14} strokeWidth={3} />}>Clear Hirer</Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Verified Channels</p>
              <p className="text-base font-bold text-slate-100">{customerEmail}</p>
              <p className="text-base font-bold text-slate-300 mt-1">{customerMobile}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Regulatory Check</p>
              <p className="text-sm font-bold text-slate-200 uppercase">Licence: <span className="font-mono text-slate-100">{customerLicenseNo}</span></p>
              <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mt-2 flex items-center gap-1.5">
                 <AppIcon icon={ICONS.CheckCircle2} size={12} />
                 ID Verification Physical Sighted
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

const StepAllocation = () => {
  const { setValue, watch, register } = useFormContext<Booking>();
  const vehicleId = watch('vehicleId');
  const carModel = watch('carModel');
  const carRegistration = watch('carRegistration');

  const vehicleOptions = useMemo(() => 
    VEHICLES.map(v => ({
      id: v.id,
      label: `${v.year} ${v.make} ${v.model}`,
      sublabel: v.registration,
      status: v.status,
      icon: ICONS.Car,
      data: v
    })), []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {!vehicleId ? (
        <Autocomplete 
          label="Allocate Vehicle" 
          placeholder="Search fleet by registration, make or model..."
          options={vehicleOptions}
          icon={ICONS.Car}
          onSelect={(opt) => {
            const v = opt.data;
            setValue('vehicleId', v.id, { shouldValidate: true, shouldDirty: true });
            setValue('carModel', `${v.year} ${v.make} ${v.model}`, { shouldValidate: true, shouldDirty: true });
            setValue('carYear', v.year, { shouldValidate: true, shouldDirty: true });
            setValue('carMake', v.make, { shouldValidate: true, shouldDirty: true });
            setValue('carColour', v.colour, { shouldValidate: true, shouldDirty: true });
            setValue('carBodyType', v.bodyType, { shouldValidate: true, shouldDirty: true });
            setValue('carRegistration', v.registration, { shouldValidate: true, shouldDirty: true });
            setValue('carVIN', v.vin, { shouldValidate: true, shouldDirty: true });
            setValue('carOdometer', v.odometer, { shouldValidate: true, shouldDirty: true });
          }}
        />
      ) : (
        <Card className="p-8 border-slate-800 bg-slate-900/30 text-left">
          <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
                <AppIcon icon={ICONS.Car} size={28} />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-100 tracking-tight leading-none">{carModel}</h4>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2 leading-none">Registration: {carRegistration}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setValue('vehicleId', '')} icon={<AppIcon icon={ICONS.X} size={14} strokeWidth={3} />}>Change Asset</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
             <Input label="Current Odometer (KM)" type="number" {...register('carOdometer', { required: true })} />
             <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 flex items-center gap-3">
                <AppIcon icon={ICONS.ShieldCheck} size={20} className="text-emerald-500" />
                <p className="text-sm font-bold text-slate-200">Insurance Active & Valid</p>
             </div>
          </div>
        </Card>
      )}
    </div>
  );
};

const StepAudit = () => {
  const { control, register } = useFormContext<Booking>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "conditions"
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Mandatory Physical Condition Log</p>
        <Button type="button" variant="secondary" size="sm" onClick={() => append({ partName: '', condition: '' })} icon={<AppIcon icon={ICONS.Plus} size={14} strokeWidth={3} />}>Log Item</Button>
      </div>
      
      {fields.length > 0 ? (
        <div className="space-y-4 text-left">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-4 items-end bg-slate-900/50 p-6 rounded-2xl border border-slate-800 animate-in slide-in-from-top-2">
              <div className="flex-1">
                 <Input label="Component" placeholder="e.g. Front Bumper" {...register(`conditions.${index}.partName` as const, { required: true })} />
              </div>
              <div className="flex-1">
                 <Input label="Condition" placeholder="e.g. Clean" {...register(`conditions.${index}.condition` as const, { required: true })} />
              </div>
              <Button type="button" variant="ghost" className="h-11 px-3 text-red-300 hover:bg-red-500/10" onClick={() => remove(index)}>
                <AppIcon icon={ICONS.Trash} size={20} />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border-2 border-dashed border-slate-800 rounded-[2.5rem] bg-slate-900/40">
           <AppIcon icon={ICONS.ClipboardCheck} size={48} className="text-slate-200 mx-auto mb-4 opacity-60" />
           <p className="text-base font-bold text-slate-400 uppercase tracking-widest">No audit items logged</p>
           <p className="text-sm text-slate-500 mt-1">Add items to record the current state of the vehicle.</p>
        </div>
      )}
    </div>
  );
};

const StepReview = () => {
  const { watch } = useFormContext<Booking>();
  const data = watch();

  const SummaryItem = ({ label, value }: { label: string; value: string | number | undefined }) => (
    <div className="flex justify-between items-center py-4 border-b border-slate-800 last:border-0">
      <span className="text-[13px] font-bold text-slate-300 uppercase tracking-wide">{label}</span>
      <span className="text-base font-bold text-slate-100">{value || '-'}</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-300 text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-10">
          <section>
            <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-1">Hirer Verification</h4>
            <Card className="p-6 bg-slate-900/50 border-slate-800">
              <div className="space-y-1 mb-6">
                <p className="text-2xl font-black text-slate-100 tracking-tight">{data.customerName}</p>
                <p className="text-sm font-semibold text-slate-500">{data.customerEmail}</p>
              </div>
              <SummaryItem label="Mobile" value={data.customerMobile} />
              <SummaryItem label="License" value={data.customerLicenseNo} />
            </Card>
          </section>

          <section>
            <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-1">Asset Allocation</h4>
            <Card className="p-6 bg-slate-900/50 border-slate-800">
              <div className="space-y-1 mb-6">
                <p className="text-2xl font-black text-slate-100 tracking-tight">{data.carModel}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="neutral">{data.carRegistration}</Badge>
                  <Badge variant="neutral">{data.carYear}</Badge>
                </div>
              </div>
              <SummaryItem label="VIN (Last 6)" value={data.carVIN?.slice(-6)} />
              <SummaryItem label="Starting Odo" value={`${data.carOdometer?.toLocaleString()} KM`} />
            </Card>
          </section>
        </div>

        <div className="space-y-10">
          <section>
            <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-1">Execution Terms</h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="p-6 bg-slate-900/80 text-white rounded-2xl shadow-xl border border-slate-800">
                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Weekly Hire Fee</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tighter">${data.weeklyFee?.toLocaleString()}</span>
                  <span className="text-xs font-bold text-white/40 uppercase tracking-widest">/ Week</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Security Bond</p>
                  <p className="text-2xl font-black text-slate-100 tracking-tighter">${data.bond?.toLocaleString()}</p>
                </div>
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Standard Excess</p>
                  <p className="text-2xl font-black text-slate-100 tracking-tighter">${data.insuranceExcess?.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-1">Schedule</h4>
            <Card className="p-6 bg-slate-900/50 border-slate-800">
              <div className="flex items-center gap-4 py-2">
                <div className="flex-1">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Commences</p>
                  <p className="text-lg font-bold text-slate-100">{data.startDate}</p>
                </div>
                <AppIcon icon={ICONS.ChevronRight} size={20} className="text-slate-300" />
                <div className="flex-1 text-right">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Concludes</p>
                  <p className="text-lg font-bold text-slate-100">{data.endDate || 'Ongoing'}</p>
                </div>
              </div>
            </Card>
          </section>

          <div className="p-8 text-center bg-emerald-500/10 rounded-3xl border-2 border-dashed border-emerald-500/25">
             <AppIcon icon={ICONS.ShieldCheck} size={40} className="text-emerald-300 mx-auto mb-3" />
             <h4 className="text-base font-bold text-emerald-200 tracking-tight mb-1">Agreement Ready for Execution</h4>
             <p className="text-xs text-emerald-200/80 font-medium leading-relaxed max-w-[240px] mx-auto uppercase tracking-wide">Legally verified & data compliant</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const NewBooking: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const methods = useForm<Booking>({
    defaultValues: {
      id: `BK-${Math.floor(Math.random() * 9000) + 1000}`,
      status: 'Confirmed',
      agreementType: 'Weekly Rental',
      customerId: '', 
      vehicleId: '',    
      paymentMethod: 'Card',
      weeklyFee: 750,
      bond: 1500,
      insuranceExcess: 1500,
      ageExcess: 2000,
      conditions: [],
      createdAt: new Date().toISOString()
    }
  });

  const handleFinalSubmit = (data: Booking) => {
    setIsSaving(true);
    const existing: Booking[] = JSON.parse(localStorage.getItem('driveadmin_agreements') || '[]');
    const updated = [data, ...existing];
    localStorage.setItem('driveadmin_agreements', JSON.stringify(updated));
    setTimeout(() => { 
      setSubmittedId(data.id); 
      setIsSaving(false); 
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1500);
  };

  const nextStep = async () => {
    let isValid = true;
    if (currentStep === 1) isValid = await methods.trigger(['agreementType', 'startDate', 'endDate']);
    if (currentStep === 2) isValid = await methods.trigger(['customerId']);
    if (currentStep === 3) isValid = await methods.trigger(['vehicleId', 'carOdometer']);
    if (currentStep === 4) isValid = await methods.trigger(['conditions']);
    
    if (isValid) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (submittedId) {
    return (
      <PageContainer variant="form">
        <div className="text-center py-24 animate-in zoom-in-95 duration-700">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
            <AppIcon icon={ICONS.CheckCircle2} size={48} />
          </div>
          <h2 className="text-4xl font-bold text-slate-100 tracking-tight mb-3">Lease Executed</h2>
          <p className="text-lg text-slate-500 font-medium mb-12 max-w-md mx-auto leading-relaxed">Agreement <span className="text-slate-100 font-bold">{submittedId}</span> has been formally registered. You can now issue the keys.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => navigate('/bookings')} size="lg" className="px-10">Back to Ledger</Button>
            <Button variant="secondary" onClick={() => navigate(`/agreements/${submittedId}/pdf`)} size="lg" className="px-10" icon={<AppIcon icon={ICONS.FileText} />}>Open PDF Document</Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer variant="form">
      <PageHeader title="Issue Lease" description="Generate a binding vehicle hire agreement for a validated hirer." backAction={() => navigate('/bookings')} />
      <Card className="p-8 sm:p-12 mb-32 border-slate-800 shadow-xl shadow-gray-200/50">
        <FormProvider {...methods}>
          <form className="space-y-12">
            <StepHeader currentStep={currentStep} totalSteps={STEPS.length} title={STEPS[currentStep - 1].title} />
            <div className="animate-in fade-in duration-200">
              {currentStep === 1 && <StepBasics />}
              {currentStep === 2 && <StepParties />}
              {currentStep === 3 && <StepAllocation />}
              {currentStep === 4 && <StepAudit />}
              {currentStep === 5 && <StepReview />}
            </div>
          </form>
        </FormProvider>
      </Card>
      
      <FormFooter 
        onBack={() => currentStep > 1 ? setCurrentStep(c => c - 1) : navigate('/bookings')}
        onNext={() => currentStep === STEPS.length ? methods.handleSubmit(handleFinalSubmit)() : nextStep()}
        isFirstStep={currentStep === 1}
        isLastStep={currentStep === STEPS.length}
        isSubmitting={isSaving}
        maxWidth="max-w-[1024px]"
      />
    </PageContainer>
  );
};

export default NewBooking;
