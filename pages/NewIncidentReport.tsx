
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
  AppIcon,
  MediaUpload,
  MediaAttachment,
  FileDropzone
} from '../components/UI';
import { Autocomplete, AutocompleteOption } from '../components/Autocomplete';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';
import { CUSTOMERS, VEHICLES, BOOKINGS } from '../data/sampleData';
import { IncidentReport, IncidentReportType, IncidentSeverity, Vehicle, Customer, Booking } from '../types';

interface NewIncidentFormData {
  title: string;
  type: IncidentReportType;
  severity: IncidentSeverity;
  date: string;
  description: string;
  vehicleId: string;
  agreementId: string;
  hirerId: string;
  location: string;
  costEstimate: number;
  adminNotes: string;
  isDrivable: boolean;
  policeReportNumber: string;
  tollProvider: string;
  tripDateTime: string;
  damageAreas: string[];
  // Third party logic
  isOtherDriverFaulty: boolean;
  otherDriverName: string;
  otherDriverLicenseFront: string;
  otherDriverLicenseBack: string;
}

const DAMAGE_AREAS = ['Front', 'Rear', 'Left Side', 'Right Side', 'Interior', 'Roof', 'Undercarriage'];

const NewIncidentReport: React.FC = () => {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [attachments, setAttachments] = useState<MediaAttachment[]>([]);
  const [otherDriverDamage, setOtherDriverDamage] = useState<MediaAttachment[]>([]);
  
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedAgreement, setSelectedAgreement] = useState<Booking | null>(null);

  const { control, register, handleSubmit, setValue, watch, formState: { errors } } = useForm<NewIncidentFormData>({
    defaultValues: {
      type: 'Accident',
      severity: 'Medium',
      date: format(new Date(), 'yyyy-MM-dd'),
      isDrivable: true,
      damageAreas: [],
      isOtherDriverFaulty: false,
    }
  });

  const watchType = watch('type');
  const watchOtherFaulty = watch('isOtherDriverFaulty');

  // Smart Autofill Logic
  const handleAgreementSelect = (opt: AutocompleteOption) => {
    const booking = opt.data as Booking;
    setSelectedAgreement(booking);
    setValue('agreementId', booking.id);
    
    const customer = CUSTOMERS.find(c => c.id === booking.customerId);
    if (customer) {
      setSelectedCustomer(customer);
      setValue('hirerId', customer.id);
    }

    const vehicle = VEHICLES.find(v => v.id === booking.vehicleId);
    if (vehicle) {
      setSelectedVehicle(vehicle);
      setValue('vehicleId', vehicle.id);
    }
  };

  const vehicleOptions = useMemo(() => 
    VEHICLES.map(v => ({
      id: v.id,
      label: v.registration,
      sublabel: `${v.year} ${v.make} ${v.model}`,
      status: v.status,
      icon: ICONS.Car,
      data: v
    })), []);

  const customerOptions = useMemo(() => 
    CUSTOMERS.map(c => ({
      id: c.id,
      label: c.name,
      sublabel: c.email,
      status: c.status,
      icon: ICONS.Users,
      data: c
    })), []);

  const agreementOptions = useMemo(() => 
    BOOKINGS.map(b => ({
      id: b.id,
      label: b.id,
      sublabel: `${b.customerName} • ${b.carModel}`,
      status: b.status,
      icon: ICONS.CalendarRange,
      data: b
    })), []);

  const onSubmit = async (data: NewIncidentFormData) => {
    if (data.severity === 'Critical' && attachments.length === 0 && !data.adminNotes) {
      alert('Critical incidents require at least one attachment or a detailed admin note.');
      return;
    }

    setIsSaving(true);
    
    const newReport: IncidentReport = {
      id: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
      source: 'admin',
      status: 'Open',
      reportedAt: new Date().toISOString(),
      ...data,
      vehicleRego: selectedVehicle?.registration,
      hirerName: selectedCustomer?.name,
      attachments,
      otherDriverDamageAttachments: otherDriverDamage,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = localStorage.getItem('driveadmin_incidents');
    const existing = saved ? JSON.parse(saved) : [];
    localStorage.setItem('driveadmin_incidents', JSON.stringify([newReport, ...existing]));

    setTimeout(() => {
      setIsSaving(false);
      navigate('/incident-reports');
    }, 1200);
  };

  return (
    <PageContainer variant="form">
      <PageHeader 
        title="Log Incident" 
        description="Establish a formal record for a fleet event. Link entities to track liability." 
        backAction={() => navigate('/incident-reports')}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10 pb-24">
        {/* Section 1: Basics */}
        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            1. Core Context
          </h3>
          <Card className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2">
                <Input 
                  label="Report Title" 
                  placeholder="e.g. Rear-end collision on M5 Motorway" 
                  {...register('title', { required: 'Title is required' })} 
                  error={errors.title?.message}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">Incident Type</label>
                <select 
                  {...register('type', { required: true })}
                  className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-base focus:ring-2 focus:ring-blue-500/30 transition-all outline-none"
                >
                  <option value="Accident">Accident</option>
                  <option value="Damage">Damage</option>
                  <option value="Theft">Theft</option>
                  <option value="Toll">Toll Dispute</option>
                  <option value="Maintenance">Maintenance Alert</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">Severity Level</label>
                <select 
                  {...register('severity', { required: true })}
                  className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-base focus:ring-2 focus:ring-blue-500/30 transition-all outline-none"
                >
                  <option value="Low">Low (Cosmetic/Minor)</option>
                  <option value="Medium">Medium (Requires attention)</option>
                  <option value="High">High (Inoperable/Major Damage)</option>
                  <option value="Critical">Critical (Total Loss/Safety Risk)</option>
                </select>
              </div>

              <Controller
                name="date"
                control={control}
                rules={{ required: 'Incident date is required' }}
                render={({ field }) => (
                  <DatePicker 
                    label="Incident Date" 
                    value={field.value} 
                    onChange={field.onChange} 
                    maxDate={new Date()}
                  />
                )}
              />

              <Input 
                label="Location (Optional)" 
                placeholder="e.g. Sydney Airport T1 Carpark" 
                icon={<AppIcon icon={ICONS.Globe} size={18} />}
                {...register('location')}
              />
            </div>
          </Card>
        </section>

        {/* Section 2: Entity Links */}
        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            2. Relationship Links
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card className="p-6 md:col-span-2 bg-slate-900 border-slate-800">
                <Autocomplete 
                  label="Select Agreement (Recommended)"
                  placeholder="Linking an agreement autofills Hirer & Vehicle..."
                  icon={ICONS.CalendarRange}
                  options={agreementOptions}
                  onSelect={handleAgreementSelect}
                  onClear={() => {
                    setSelectedAgreement(null);
                    setValue('agreementId', '');
                  }}
                  value={selectedAgreement?.id}
                />
             </Card>

            <Card className="p-6">
              <Autocomplete 
                label="Select Vehicle"
                placeholder="Search by rego or model..."
                icon={ICONS.Car}
                options={vehicleOptions}
                onSelect={(opt) => {
                  setSelectedVehicle(opt.data);
                  setValue('vehicleId', opt.id);
                }}
                onClear={() => {
                  setSelectedVehicle(null);
                  setValue('vehicleId', '');
                }}
                value={selectedVehicle?.id}
              />
              {selectedVehicle && (
                <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                  <div className="w-10 h-10 rounded-lg bg-gray-900 flex items-center justify-center shadow-sm text-white">
                    <AppIcon icon={ICONS.Car} size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-100">{selectedVehicle.registration}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{selectedVehicle.make} {selectedVehicle.model}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setSelectedVehicle(null)}>Change</Button>
                </div>
              )}
            </Card>

            <Card className="p-6">
              <Autocomplete 
                label="Select Hirer"
                placeholder="Search by name or email..."
                icon={ICONS.Users}
                options={customerOptions}
                onSelect={(opt) => {
                  setSelectedCustomer(opt.data);
                  setValue('hirerId', opt.id);
                }}
                onClear={() => {
                  setSelectedCustomer(null);
                  setValue('hirerId', '');
                }}
                value={selectedCustomer?.id}
              />
              {selectedCustomer && (
                <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                  <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm text-white">
                    <AppIcon icon={ICONS.Users} size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-100">{selectedCustomer.name}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{selectedCustomer.email}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setSelectedCustomer(null)}>Change</Button>
                </div>
              )}
            </Card>
          </div>
        </section>

        {/* Section 3: Smart Incident Details */}
        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            3. Detailed Description
          </h3>
          <Card className="p-8 space-y-8">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">Narrative / Statement</label>
              <textarea 
                className="w-full min-h-[160px] rounded-xl border border-slate-800 p-5 text-base focus:ring-2 focus:ring-blue-500/30 outline-none transition-all resize-none"
                placeholder="Provide a chronological description of events..."
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && <p className="text-sm text-red-600 font-bold ml-1">{errors.description.message}</p>}
            </div>

            {(watchType === 'Accident' || watchType === 'Damage') && (
              <div className="space-y-6 pt-6 border-t border-slate-800 animate-in fade-in duration-300">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">Affected Areas</label>
                  <div className="flex flex-wrap gap-2">
                    {DAMAGE_AREAS.map(area => (
                      <label key={area} className="group cursor-pointer">
                        <input 
                          type="checkbox" 
                          value={area} 
                          {...register('damageAreas')}
                          className="sr-only peer" 
                        />
                        <div className="px-4 py-2 rounded-xl border-2 border-slate-800 bg-slate-900 text-xs font-bold uppercase tracking-wide text-slate-500 peer-checked:border-blue-500/60 peer-checked:bg-blue-500/10 peer-checked:text-blue-200 transition-all">
                          {area}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-6">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                        <input type="checkbox" {...register('isDrivable')} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-900 after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </div>
                    <span className="text-sm font-bold text-slate-200 uppercase tracking-wide">Vehicle is Drivable</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                        <input type="checkbox" {...register('isOtherDriverFaulty')} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-red-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-900 after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </div>
                    <span className="text-sm font-bold text-slate-200 uppercase tracking-wide">Other Driver at Fault?</span>
                  </label>
                </div>
              </div>
            )}

            {/* Conditional Third Party Fault Information */}
            {watchOtherFaulty && (
              <div className="pt-6 border-t border-slate-800 animate-in fade-in duration-500 space-y-8">
                <div className="bg-red-500/10 p-6 rounded-2xl border border-red-500/25">
                  <h4 className="text-sm font-black text-red-600 uppercase tracking-widest mb-6">Third Party Driver Information</h4>
                  <div className="grid grid-cols-1 gap-8">
                    <Input 
                      label="Other Driver's Full Name (as on license)" 
                      placeholder="e.g. John Smith" 
                      {...register('otherDriverName')}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FileDropzone 
                        label="Other Driver License Front" 
                        onFileChange={(v) => setValue('otherDriverLicenseFront', v)} 
                        initialImage={watch('otherDriverLicenseFront')} 
                      />
                      <FileDropzone 
                        label="Other Driver License Back" 
                        onFileChange={(v) => setValue('otherDriverLicenseBack', v)} 
                        initialImage={watch('otherDriverLicenseBack')} 
                      />
                    </div>

                    <MediaUpload 
                      label="Other Driver's Car Damage Photos" 
                      onFilesChange={setOtherDriverDamage} 
                    />
                  </div>
                </div>
              </div>
            )}

            {watchType === 'Theft' && (
              <div className="pt-6 border-t border-slate-800 animate-in fade-in duration-300">
                <Input 
                  label="Police Report Number" 
                  placeholder="e.g. NSWP-882192-X" 
                  {...register('policeReportNumber')}
                />
              </div>
            )}

            {watchType === 'Toll' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-800 animate-in fade-in duration-300">
                <Input label="Toll Provider" placeholder="e.g. Linkt / E-Toll" {...register('tollProvider')} />
                <Input label="Trip Date/Time" type="datetime-local" {...register('tripDateTime')} />
              </div>
            )}
          </Card>
        </section>

        {/* Section 4: Evidence */}
        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            4. Fleet Asset Evidence
          </h3>
          <Card className="p-8">
            <MediaUpload 
              label="Fleet Vehicle Damage Photos & Videos" 
              onFilesChange={setAttachments} 
            />
          </Card>
        </section>

        {/* Section 5: Admin Notes */}
        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            5. Internal Administration
          </h3>
          <Card className="p-8 space-y-6">
             <div className="space-y-2">
                <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">Admin Investigation Notes</label>
                <textarea 
                  className="w-full min-h-[100px] rounded-xl border border-slate-800 p-5 text-sm font-medium focus:ring-2 focus:ring-slate-900 outline-none transition-all resize-none bg-slate-900/50"
                  placeholder="Internal comments regarding the investigation..."
                  {...register('adminNotes')}
                />
             </div>
             <Input 
                label="Repair Cost Estimate (AUD)" 
                type="number" 
                placeholder="0.00"
                icon={<span className="text-slate-500 font-bold">$</span>}
                {...register('costEstimate')}
              />
          </Card>
        </section>

        <div className="flex justify-end gap-4 pt-10 border-t border-slate-800">
          <Button variant="ghost" type="button" onClick={() => navigate('/incident-reports')}>Cancel</Button>
          <Button type="submit" isLoading={isSaving} size="lg" className="px-12">Submit Incident Record</Button>
        </div>
      </form>
    </PageContainer>
  );
};

export default NewIncidentReport;
