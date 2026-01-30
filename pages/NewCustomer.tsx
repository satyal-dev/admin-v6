import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, FormProvider, useFormContext, Controller } from 'react-hook-form';
import { Card, Button, Input, FileDropzone, Badge, PageContainer, PageHeader, AppIcon, FormFooter } from '../components/UI';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';

interface CustomerFormData {
  name: string;
  dob: string;
  address: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseExpiry: string;
  licenseFront?: string;
  licenseBack?: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  tollProvider: string;
  tollAccountNo: string;
  tollTagNo: string;
  paymentPreference: 'Card' | 'Bank';
  confirmData: boolean;
}

const STEPS = [
  { id: 1, title: 'Identity' },
  { id: 2, title: 'Licence' },
  { id: 3, title: 'Contacts' },
  { id: 4, title: 'Verification' },
];

const StepHeader: React.FC<{ currentStep: number; totalSteps: number; title: string }> = ({ currentStep, totalSteps, title }) => (
  <div className="space-y-4 mb-10">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Step {currentStep} of {totalSteps}</p>
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">{title}</h2>
      </div>
      <div className="hidden sm:flex gap-2">
        {STEPS.map((s) => (
          <div key={s.id} className={`w-2 h-2 rounded-full transition-all ${s.id <= currentStep ? 'bg-blue-600 scale-125 shadow-sm' : 'bg-slate-800'}`} />
        ))}
      </div>
    </div>
    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
      <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${(currentStep / totalSteps) * 100}%` }} />
    </div>
  </div>
);

const NewCustomer: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const methods = useForm<CustomerFormData>({ defaultValues: { paymentPreference: 'Card', confirmData: false } });

  const nextStep = async () => {
    let isValid = true;
    if (currentStep === 1) isValid = await methods.trigger(['name', 'dob', 'address', 'email', 'phone']);
    if (currentStep === 2) isValid = await methods.trigger(['licenseNumber', 'licenseExpiry']);
    if (currentStep === 3) isValid = await methods.trigger(['emergencyContactName', 'emergencyContactNumber']);
    
    if (currentStep === 4) {
      isValid = await methods.trigger(['confirmData']);
      if (isValid) { 
        setIsSaving(true); 
        setTimeout(() => navigate('/customers'), 1500); 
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
      <PageHeader title="New Hirer" description="Onboard a new lease participant." backAction={() => navigate('/customers')} />
      <Card className="p-8 sm:p-12 mb-32 border-slate-800 shadow-sm">
        <FormProvider {...methods}>
          <form className="space-y-12">
            <StepHeader currentStep={currentStep} totalSteps={STEPS.length} title={STEPS[currentStep - 1].title} />
            
            <div className="animate-in fade-in duration-300">
              {currentStep === 1 && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input label="Full Legal Name" placeholder="e.g. Robert Smith" {...methods.register('name', { required: 'Name is required' })} error={methods.formState.errors.name?.message} />
                    <Controller name="dob" control={methods.control} rules={{ required: 'DOB is required' }} render={({ field }) => <DatePicker label="Date of Birth" placeholder="Select DOB" value={field.value} onChange={field.onChange} error={methods.formState.errors.dob?.message} maxDate={new Date()} />} />
                  </div>
                  <Input label="Residential Address" placeholder="123 Street Ave, City" {...methods.register('address', { required: 'Address is required' })} error={methods.formState.errors.address?.message} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input label="Email" type="email" placeholder="robert@example.com" {...methods.register('email', { required: 'Email is required' })} error={methods.formState.errors.email?.message} />
                    <Input label="Phone" placeholder="04XX XXX XXX" {...methods.register('phone', { required: 'Phone is required' })} error={methods.formState.errors.phone?.message} />
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input label="Licence Number" {...methods.register('licenseNumber', { required: true })} />
                    <Controller name="licenseExpiry" control={methods.control} rules={{ required: true }} render={({ field }) => <DatePicker label="Licence Expiry" value={field.value} onChange={field.onChange} minDate={new Date()} />} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FileDropzone label="Front Capture" onFileChange={(v) => methods.setValue('licenseFront', v)} initialImage={methods.watch('licenseFront')} />
                    <FileDropzone label="Back Capture" onFileChange={(v) => methods.setValue('licenseBack', v)} initialImage={methods.watch('licenseBack')} />
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input label="Emergency Contact Name" {...methods.register('emergencyContactName', { required: true })} />
                    <Input label="Emergency Contact Number" {...methods.register('emergencyContactNumber', { required: true })} />
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="text-center py-20 bg-slate-900/30 rounded-3xl border-2 border-dashed border-slate-800 max-w-2xl mx-auto">
                   <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                     <AppIcon icon={ICONS.ShieldCheck} size={40} className="text-emerald-500" />
                   </div>
                   <h3 className="text-2xl font-bold text-slate-100 tracking-tight mb-2">Verification Review</h3>
                   <p className="text-slate-500 text-base mb-10 max-w-sm mx-auto leading-relaxed">Ensure physical documents and IDs match the provided data exactly.</p>
                  <label className="group relative flex items-start gap-4 p-6 bg-slate-900 border-2 border-slate-800 rounded-3xl cursor-pointer text-left mx-auto max-w-sm hover:border-blue-500/60 hover:bg-blue-500/10 transition-all">
                      <input 
                        type="checkbox" 
                        {...methods.register('confirmData', { required: true })} 
                        className="w-6 h-6 rounded-lg border-slate-700 text-blue-300 focus:ring-blue-400 mt-1 outline-none transition-all" 
                      />
                      <div>
                        <p className="text-base font-bold text-slate-100 group-hover:text-blue-700 transition-colors">Documents Sighted & Verified</p>
                        <p className="text-xs text-slate-500 font-black uppercase tracking-widest mt-1">Legally Required Confirmation</p>
                      </div>
                   </label>
                </div>
              )}
            </div>
          </form>
        </FormProvider>
      </Card>

      <FormFooter 
        onBack={() => currentStep === 1 ? navigate('/customers') : setCurrentStep(prev => prev - 1)}
        onNext={nextStep}
        isFirstStep={currentStep === 1}
        isLastStep={currentStep === STEPS.length}
        isSubmitting={isSaving}
        maxWidth="max-w-[1024px]"
      />
    </PageContainer>
  );
};

export default NewCustomer;
