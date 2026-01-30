import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray, FormProvider, useFormContext, Controller } from 'react-hook-form';
import { Card, Button, Input, Badge, PageContainer, PageHeader, FormFooter, AppIcon, DocumentUploader } from '../components/UI';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';

// --- Types ---
interface ConditionItem {
  partName: string;
  condition: string;
}

interface NewVehicleFormData {
  make: string;
  model: string;
  year: number;
  type: string;
  transmission: string;
  fuelType: string;
  seats: number;
  colour: string;
  registration: string;
  vin: string;
  odometer: number;
  description: string;
  dailyRate: number;
  securityDeposit: number;
  status: 'Available' | 'Maintenance';
  conditions: ConditionItem[];
  confirmAccuracy: boolean;
  // New Registration & Insurance Fields
  regoExpiryDate: string;
  regoDocumentUrl: string;
  pinkSlipUrl: string;
  insurer: string;
  insuranceExpiryDate: string;
  policyNumber: string;
}

// --- Steps Definitions ---
const STEPS = [
  { id: 1, title: 'Vehicle Basics' },
  { id: 2, title: 'Registration & Docs' },
  { id: 3, title: 'Insurance Details' },
  { id: 4, title: 'Pricing & Availability' },
  { id: 5, title: 'Vehicle Condition' },
  { id: 6, title: 'Review & Submit' },
];

const StepHeader: React.FC<{ currentStep: number; totalSteps: number; title: string }> = ({ currentStep, totalSteps, title }) => (
  <div className="space-y-5 mb-10">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Step {currentStep} of {totalSteps}</p>
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">{title}</h2>
      </div>
      <div className="hidden sm:flex gap-2">
        {STEPS.map((s) => (
          <div key={s.id} className={`w-2 h-2 rounded-full transition-all duration-300 ${s.id <= currentStep ? 'bg-slate-900 scale-125' : 'bg-slate-800'}`} />
        ))}
      </div>
    </div>
    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
      <div className="h-full bg-slate-900 transition-all duration-500 ease-out" style={{ width: `${(currentStep / totalSteps) * 100}%` }} />
    </div>
  </div>
);

const SelectField: React.FC<{ label: string; name: string; options: string[]; required?: boolean }> = ({ label, name, options, required }) => {
  const { register, formState: { errors } } = useFormContext();
  return (
    <div className="space-y-2 text-left">
      <label className="text-[15px] font-bold text-slate-300 uppercase tracking-wide ml-0.5">{label}</label>
      <select 
        {...register(name, { required: required ? `${label} is required` : false })}
        className={`flex h-12 w-full rounded-xl border border-slate-800 bg-slate-900 px-4 text-base focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all ${errors[name] ? 'border-red-500' : ''}`}
      >
        <option value="">Select {label}</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      {errors[name] && <p className="text-sm text-red-600 font-bold ml-0.5">{(errors[name] as any).message}</p>}
    </div>
  );
};

const StepBasics = () => {
  const { register, formState: { errors } } = useFormContext<NewVehicleFormData>();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
      <Input label="Make / Brand" placeholder="e.g. Tesla" {...register('make', { required: 'Make is required' })} error={errors.make?.message} />
      <Input label="Model" placeholder="e.g. Model Y" {...register('model', { required: 'Model is required' })} error={errors.model?.message} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Year" type="number" {...register('year', { required: 'Year is required', min: 1900 })} error={errors.year?.message} />
        <SelectField label="Type" name="type" options={['Sedan', 'SUV', 'Hatchback', 'Van', 'Ute', 'Coupe']} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Transmission" name="transmission" options={['Automatic', 'Manual']} required />
        <SelectField label="Fuel Type" name="fuelType" options={['Petrol', 'Diesel', 'Electric', 'Hybrid']} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Seats" type="number" {...register('seats', { required: true })} />
        <Input label="Colour" placeholder="e.g. Black" {...register('colour')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Registration" placeholder="ABC-123" {...register('registration')} />
        <Input label="VIN" placeholder="17-char VIN" {...register('vin')} />
      </div>
    </div>
  );
};

const StepRegistration = () => {
  const { control, setValue, watch } = useFormContext<NewVehicleFormData>();
  return (
    <div className="space-y-10 text-left">
      <div className="max-w-md">
        <Controller
          name="regoExpiryDate"
          control={control}
          render={({ field }) => (
            <DatePicker 
              label="Registration Expiry Date" 
              value={field.value} 
              onChange={field.onChange} 
              placeholder="Select Expiry"
            />
          )}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <DocumentUploader 
          label="Registration Document" 
          initialUrl={watch('regoDocumentUrl')} 
          onFileChange={(url) => setValue('regoDocumentUrl', url || '')} 
        />
        <DocumentUploader 
          label="Pink Slip" 
          initialUrl={watch('pinkSlipUrl')} 
          onFileChange={(url) => setValue('pinkSlipUrl', url || '')} 
        />
      </div>
    </div>
  );
};

const StepInsurance = () => {
  const { register, control } = useFormContext<NewVehicleFormData>();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
      <Input label="Insurer Name" placeholder="e.g. Allianz" {...register('insurer')} />
      <Input label="Policy Number" placeholder="e.g. POL-12345678" {...register('policyNumber')} />
      <Controller
        name="insuranceExpiryDate"
        control={control}
        render={({ field }) => (
          <DatePicker 
            label="Insurance Expiry Date" 
            value={field.value} 
            onChange={field.onChange} 
            placeholder="Select Expiry"
          />
        )}
      />
      <div className="p-8 bg-blue-500/10 border border-blue-500/25 rounded-3xl flex items-center gap-5">
        <AppIcon icon={ICONS.ShieldCheck} className="text-blue-200 shrink-0" size={32} />
        <p className="text-sm font-medium text-blue-100 leading-relaxed">Ensure policy covers rideshare and hire usage for maximum protection.</p>
      </div>
    </div>
  );
};

const StepPricing = () => {
  const { register, formState: { errors } } = useFormContext<NewVehicleFormData>();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
      <Input label="Daily Rate ($)" type="number" {...register('dailyRate', { required: 'Daily rate is required', min: 0 })} error={errors.dailyRate?.message} />
      <Input label="Security Deposit ($)" type="number" {...register('securityDeposit', { min: 0 })} />
      <SelectField label="Availability Status" name="status" options={['Available', 'Maintenance']} required />
      <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl flex items-center gap-5 h-fit self-end">
        <AppIcon icon={ICONS.ShieldCheck} className="text-slate-500 shrink-0" size={32} />
        <p className="text-sm font-medium text-slate-500 leading-relaxed">Ensure the security deposit covers standard insurance excess and potential toll charges.</p>
      </div>
    </div>
  );
};

const VehicleConditionStep = () => {
  const { control, register, formState: { errors } } = useFormContext<NewVehicleFormData>();
  const { fields, append, remove } = useFieldArray({ control, name: "conditions" });
  return (
    <div className="space-y-8 text-left">
      <div className="flex items-center justify-between">
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest italic">Physical State Audit</p>
        <Button type="button" variant="secondary" size="sm" onClick={() => append({ partName: '', condition: '' })} icon={<AppIcon icon={ICONS.Plus} size={16} />}>Log Component</Button>
      </div>
      {fields.length === 0 ? (
        <div className="py-24 bg-slate-900/50 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500 gap-4">
          <AppIcon icon={ICONS.ClipboardCheck} size={48} className="opacity-20" />
          <div className="text-center">
            <p className="text-lg font-bold text-slate-100">No condition items logged</p>
            <p className="text-sm max-w-xs font-medium">Log major components (bumpers, rims, interior) for liability protection.</p>
          </div>
          <Button type="button" variant="ghost" onClick={() => append({ partName: '', condition: '' })} className="mt-4">Start Logging</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {fields.map((field, index) => (
            <Card key={field.id} className="p-8 border-slate-800 relative group animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <Input label="Part Name" placeholder="e.g. Front Bumper" {...register(`conditions.${index}.partName` as const, { required: 'Required' })} error={errors.conditions?.[index]?.partName?.message} />
                <Input label="Condition" placeholder="e.g. New / Factory" {...register(`conditions.${index}.condition` as const, { required: 'Required' })} error={errors.conditions?.[index]?.condition?.message} />
              </div>
              <button type="button" onClick={() => remove(index)} className="absolute -top-3 -right-3 p-2 bg-slate-900 border border-slate-800 text-slate-500 hover:text-red-600 hover:border-red-100 rounded-xl shadow-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"><AppIcon icon={ICONS.Trash} size={16} /></button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const StepReview = () => {
  const { watch, register, formState: { errors } } = useFormContext<NewVehicleFormData>();
  const data = watch();
  return (
    <div className="space-y-10 text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-10">
          <div>
            <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.25em] mb-6 border-b border-slate-800 pb-2">Technical Specs</h4>
            <div className="space-y-5">
              {[
                { l: 'Identity', v: `${data.year} ${data.make} ${data.model}` },
                { l: 'Rego', v: data.registration || '-' },
                { l: 'Rego Expiry', v: data.regoExpiryDate || '-' },
                { l: 'Insurer', v: data.insurer || '-' },
                { l: 'Base Rate', v: `$${data.dailyRate} / Day` },
                { l: 'Current Odo', v: `${(data.odometer || 0).toLocaleString()} KM` }
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center py-1 border-b border-slate-800 last:border-0">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">{item.l}</span>
                  <span className="text-base font-black text-slate-100">{item.v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-8 bg-slate-900/50 text-slate-100 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden">
             <div className="relative z-10">
                <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-3 flex items-center gap-2">Onboarding Target</h4>
                <p className="text-3xl font-black">{data.status}</p>
                <p className="text-sm text-slate-500 mt-1 font-bold">{data.transmission} • {data.fuelType}</p>
             </div>
             <AppIcon icon={ICONS.ShieldCheck} size={120} className="absolute -right-8 -bottom-8 text-slate-200/20 rotate-[-15deg]" />
          </div>
        </div>
        <div className="space-y-10">
          <Card className="p-8 bg-slate-900/50 border-slate-800">
             <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-6">Condition Log Summary</h4>
             {data.conditions.length > 0 ? (
               <div className="space-y-4">
                 {data.conditions.map((c, i) => (
                   <div key={i} className="flex justify-between gap-6 text-sm font-bold">
                     <span className="text-slate-100 truncate shrink-0">{c.partName}:</span>
                     <span className="text-slate-500 text-right">{c.condition}</span>
                   </div>
                 ))}
               </div>
             ) : <p className="text-sm text-slate-500 font-medium italic">No components logged in the condition audit.</p>}
          </Card>
          <label className="flex items-start gap-5 p-8 bg-slate-900 border-2 border-slate-800 rounded-2xl cursor-pointer hover:border-slate-900/10 transition-all group">
            <input type="checkbox" {...register('confirmAccuracy', { required: 'Required' })} className="w-6 h-6 rounded-lg border-slate-700 text-slate-100 focus:ring-slate-900 mt-0.5 outline-none" />
            <div className="flex-1">
              <p className="text-lg font-black text-slate-100">Data Integrity Verified</p>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mt-1">I certify that all asset identifiers, registration docs, and condition logs are accurate for the primary fleet record.</p>
              {errors.confirmAccuracy && <p className="text-xs text-red-600 font-black mt-3 uppercase tracking-widest flex items-center gap-1.5"><AppIcon icon={ICONS.AlertCircle} size={12}/> Verification Mandatory</p>}
            </div>
          </label>
        </div>
      </div>
    </div>
  );
};

const NewVehicle: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const methods = useForm<NewVehicleFormData>({ 
    defaultValues: { 
      year: new Date().getFullYear(), 
      type: 'Sedan', 
      transmission: 'Automatic', 
      fuelType: 'Petrol', 
      seats: 5, 
      status: 'Available', 
      dailyRate: 100, 
      securityDeposit: 500, 
      conditions: [], 
      confirmAccuracy: false,
      regoExpiryDate: '',
      regoDocumentUrl: '',
      pinkSlipUrl: '',
      insurer: '',
      insuranceExpiryDate: '',
      policyNumber: '',
    } 
  });

  const nextStep = async () => {
    let isValid = true;
    if (currentStep === 1) isValid = await methods.trigger(['make', 'model', 'year', 'type', 'transmission', 'fuelType', 'seats']);
    if (currentStep === 2) isValid = await methods.trigger(['regoExpiryDate']);
    if (currentStep === 3) isValid = await methods.trigger(['insurer', 'insuranceExpiryDate']);
    if (currentStep === 4) isValid = await methods.trigger(['dailyRate', 'status']);
    if (currentStep === 5) isValid = await methods.trigger(['conditions']);
    if (currentStep === 6) {
      isValid = await methods.trigger(['confirmAccuracy']);
      if (isValid) { 
        setIsSaving(true); 
        setTimeout(() => { setIsSaving(false); navigate('/vehicles'); }, 1500); 
      }
      return;
    }
    if (isValid) { 
      setCurrentStep(prev => prev + 1); 
      window.scrollTo({ top: 0, behavior: 'smooth' }); 
    }
  };

  return (
    <PageContainer variant="form">
      <PageHeader title="Add Fleet Asset" description="Onboard new inventory with technical logs." backAction={() => navigate('/vehicles')} />
      <Card className="p-8 sm:p-12 mb-32 border-slate-800 shadow-xl shadow-slate-200/40">
        <FormProvider {...methods}>
          <form className="space-y-12">
            <StepHeader currentStep={currentStep} totalSteps={STEPS.length} title={STEPS[currentStep - 1].title} />
            <div className="animate-in fade-in duration-300">
              {currentStep === 1 && <StepBasics />}
              {currentStep === 2 && <StepRegistration />}
              {currentStep === 3 && <StepInsurance />}
              {currentStep === 4 && <StepPricing />}
              {currentStep === 5 && <VehicleConditionStep />}
              {currentStep === 6 && <StepReview />}
            </div>
          </form>
        </FormProvider>
      </Card>

      <FormFooter 
        onBack={() => currentStep === 1 ? navigate('/vehicles') : setCurrentStep(prev => prev - 1)}
        onNext={nextStep}
        isFirstStep={currentStep === 1}
        isLastStep={currentStep === STEPS.length}
        isSubmitting={isSaving}
        maxWidth="max-w-[1024px]"
      />
    </PageContainer>
  );
};

export default NewVehicle;
