
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, Button, Badge, Modal, Input, MultiImageUpload, PageContainer, PageHeader, AppIcon, DocumentUploader } from '../components/UI';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';
import { VEHICLES } from '../data/sampleData';
import { Vehicle } from '../types';

type EditSection = 'general' | 'technical' | 'status' | 'photos' | 'registration' | 'insurance' | null;

const VehicleDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [vehicle, setVehicle] = useState<Vehicle | undefined>(undefined);
  const [editingSection, setEditingSection] = useState<EditSection>(null);

  useEffect(() => {
    const found = VEHICLES.find(v => v.id === id);
    setVehicle(found);

    const editParam = searchParams.get('edit') as EditSection;
    if (editParam) {
      setEditingSection(editParam);
    }
  }, [id, searchParams]);

  if (!vehicle) {
    return (
      <PageContainer variant="details">
        <div className="flex flex-col items-center justify-center py-20">
          <h2 className="text-3xl font-black text-slate-100">Vehicle not found</h2>
          <Button variant="secondary" className="mt-4" onClick={() => navigate('/vehicles')}>
            Back to Fleet
          </Button>
        </div>
      </PageContainer>
    );
  }

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    setVehicle(prev => {
      if (!prev) return prev;
      const updated = { ...prev };

      if (editingSection === 'general') {
        updated.year = data.year as string;
        updated.make = data.make as string;
        updated.model = data.model as string;
        updated.colour = data.colour as string;
        updated.bodyType = data.bodyType as string;
      } else if (editingSection === 'technical') {
        updated.registration = data.registration as string;
        updated.vin = data.vin as string;
        updated.odometer = Number(data.odometer);
      } else if (editingSection === 'status') {
        updated.status = data.status as 'Available' | 'Rented' | 'Maintenance';
      } else if (editingSection === 'registration') {
        updated.regoExpiryDate = data.regoExpiryDate as string;
      } else if (editingSection === 'insurance') {
        updated.insurer = data.insurer as string;
        updated.policyNumber = data.policyNumber as string;
        updated.insuranceExpiryDate = data.insuranceExpiryDate as string;
      }
      
      return updated;
    });

    setEditingSection(null);
  };

  const updatePhotos = (imgs: string[]) => {
    setVehicle(prev => prev ? { ...prev, images: imgs } : prev);
  };

  const renderEditForm = () => {
    switch (editingSection) {
      case 'general':
        return (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input name="year" label="Year" defaultValue={vehicle.year} required />
              <Input name="make" label="Make" defaultValue={vehicle.make} required />
            </div>
            <Input name="model" label="Model" defaultValue={vehicle.model} required />
            <div className="grid grid-cols-2 gap-4">
              <Input name="colour" label="Colour" defaultValue={vehicle.colour} />
              <Input name="bodyType" label="Body Type" defaultValue={vehicle.bodyType} />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Update Info</Button>
            </div>
          </form>
        );
      case 'technical':
        return (
          <form onSubmit={handleSave} className="space-y-4">
            <Input name="registration" label="Registration Number" defaultValue={vehicle.registration} required />
            <Input name="vin" label="VIN Number" defaultValue={vehicle.vin} required />
            <Input name="odometer" label="Odometer (KM)" type="number" defaultValue={vehicle.odometer} required />
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Update Technicals</Button>
            </div>
          </form>
        );
      case 'status':
        return (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-base font-semibold text-slate-200">Operational Status</label>
              <select name="status" className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400" defaultValue={vehicle.status}>
                <option value="Available">Available</option>
                <option value="Rented">Rented</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Update Status</Button>
            </div>
          </form>
        );
      case 'registration':
        return (
          <form onSubmit={handleSave} className="space-y-6">
            <DatePicker 
              label="Registration Expiry" 
              value={vehicle.regoExpiryDate} 
              onChange={(val) => setVehicle(v => v ? {...v, regoExpiryDate: val} : undefined)} 
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DocumentUploader 
                label="Registration Document" 
                initialUrl={vehicle.regoDocumentUrl} 
                onFileChange={(url) => setVehicle(v => v ? {...v, regoDocumentUrl: url} : undefined)} 
              />
              <DocumentUploader 
                label="Pink Slip" 
                initialUrl={vehicle.pinkSlipUrl} 
                onFileChange={(url) => setVehicle(v => v ? {...v, pinkSlipUrl: url} : undefined)} 
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Save Changes</Button>
            </div>
          </form>
        );
      case 'insurance':
        return (
          <form onSubmit={handleSave} className="space-y-6">
            <Input name="insurer" label="Insurer Name" defaultValue={vehicle.insurer} />
            <Input name="policyNumber" label="Policy Number" defaultValue={vehicle.policyNumber} />
            <DatePicker 
              label="Insurance Expiry" 
              value={vehicle.insuranceExpiryDate} 
              onChange={(val) => setVehicle(v => v ? {...v, insuranceExpiryDate: val} : undefined)} 
            />
            <DocumentUploader 
              label="Insurance Certificate" 
              initialUrl={vehicle.insuranceDocumentUrl} 
              onFileChange={(url) => setVehicle(v => v ? {...v, insuranceDocumentUrl: url} : undefined)} 
            />
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Save Changes</Button>
            </div>
          </form>
        );
      case 'photos':
        return (
          <div className="space-y-6">
            <MultiImageUpload 
              label="Vehicle Gallery" 
              initialImages={vehicle.images} 
              onFilesChange={updatePhotos} 
            />
            <div className="flex gap-3 pt-4">
              <Button variant="primary" className="flex-1" onClick={() => setEditingSection(null)}>Done</Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <PageContainer variant="details">
      <PageHeader 
        title={`${vehicle.year} ${vehicle.make}`} 
        description={`Asset management for fleet ID: ${vehicle.id}.`}
        backAction={() => navigate('/vehicles')}
      />

      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Column: Asset Identity */}
        <div className="w-full md:w-1/3 shrink-0">
          <Card className="flex flex-col items-center text-center p-8 bg-slate-900 border border-slate-800 sticky top-8 group">
            <div className="relative mb-6">
              <div className="w-48 h-32 rounded-2xl bg-slate-800 flex items-center justify-center overflow-hidden shadow-inner border border-slate-800">
                {vehicle.images?.[0] ? (
                  <img src={vehicle.images[0]} className="w-full h-full object-cover" alt="Primary" />
                ) : (
                  <ICONS.Car className="text-slate-300" size={64} />
                )}
              </div>
              <button 
                onClick={() => setEditingSection('general')}
                className="absolute -bottom-2 -right-2 p-2 bg-slate-900 rounded-lg shadow-md border border-slate-800 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-900"
              >
                <ICONS.Edit size={14} className="text-slate-100" />
              </button>
            </div>
            
            <h2 className="text-3xl font-black text-slate-100 tracking-tight">{vehicle.make}</h2>
            <p className="text-xl font-bold text-slate-500">{vehicle.model}</p>
            <div className="mt-4 flex gap-2">
              <Badge variant={vehicle.status === 'Available' ? 'success' : vehicle.status === 'Maintenance' ? 'warning' : 'info'}>
                {vehicle.status}
              </Badge>
              <Badge variant="neutral">{vehicle.registration}</Badge>
            </div>

            <div className="w-full mt-10 pt-10 border-t border-slate-800 text-left space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Colour</p>
                <p className="text-base font-bold text-slate-100">{vehicle.colour}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Body Type</p>
                <p className="text-base font-bold text-slate-100">{vehicle.bodyType}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Current Odometer</p>
                <p className="text-base font-bold text-slate-100">{vehicle.odometer.toLocaleString()} KM</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Detailed Management */}
        <div className="flex-1 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-6 border border-slate-800 transition-colors group relative">
              <button 
                onClick={() => setEditingSection('technical')}
                className="absolute top-4 right-4 p-1.5 bg-slate-900 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-100 hover:bg-slate-800"
              >
                <ICONS.Edit size={16} />
              </button>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
                Technical Identifiers
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">Registration</span>
                  <span className="text-sm font-black text-slate-100 font-mono">{vehicle.registration}</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-sm font-bold text-slate-500">VIN Number</span>
                  <span className="text-sm font-black text-slate-100 font-mono tracking-tight">{vehicle.vin}</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-slate-800 transition-colors group relative">
              <button 
                onClick={() => setEditingSection('status')}
                className="absolute top-4 right-4 p-1.5 bg-slate-900 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-100 hover:bg-slate-800"
              >
                <ICONS.Edit size={16} />
              </button>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
                Operational Status
              </h3>
              <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Current</p>
                    <p className="text-xl font-black">{vehicle.status}</p>
                  </div>
                  <div className={`p-2 rounded-xl bg-white/10 ${vehicle.status === 'Available' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    <ICONS.ShieldCheck size={24} />
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-4 italic">* Status reflects availability in the booking portal.</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Registration Card */}
            <Card className="p-6 border border-slate-800 transition-colors group relative">
              <button 
                onClick={() => setEditingSection('registration')}
                className="absolute top-4 right-4 p-1.5 bg-slate-900 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-100 hover:bg-slate-800"
              >
                <ICONS.Edit size={16} />
              </button>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                Registration Info
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">Expiry Date</span>
                  <span className="text-sm font-black text-slate-100">{vehicle.regoExpiryDate || 'Not set'}</span>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Documents</p>
                  <div className="flex gap-2">
                    {vehicle.regoDocumentUrl && (
                      <button onClick={() => window.open(vehicle.regoDocumentUrl)} className="text-[10px] font-black uppercase text-blue-200 bg-blue-500/10 px-2 py-1 rounded-md hover:bg-blue-500/15 transition-colors">Rego Doc</button>
                    )}
                    {vehicle.pinkSlipUrl && (
                      <button onClick={() => window.open(vehicle.pinkSlipUrl)} className="text-[10px] font-black uppercase text-blue-200 bg-blue-500/10 px-2 py-1 rounded-md hover:bg-blue-500/15 transition-colors">Pink Slip</button>
                    )}
                    {!vehicle.regoDocumentUrl && !vehicle.pinkSlipUrl && <p className="text-xs text-slate-500 italic">No documents uploaded</p>}
                  </div>
                </div>
              </div>
            </Card>

            {/* Insurance Card */}
            <Card className="p-6 border border-slate-800 transition-colors group relative">
              <button 
                onClick={() => setEditingSection('insurance')}
                className="absolute top-4 right-4 p-1.5 bg-slate-900 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-100 hover:bg-slate-800"
              >
                <ICONS.Edit size={16} />
              </button>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                Insurance Policy
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">Insurer</span>
                  <span className="text-sm font-black text-slate-100">{vehicle.insurer || 'Not set'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">Policy #</span>
                  <span className="text-sm font-black text-slate-100 truncate max-w-[120px]">{vehicle.policyNumber || 'Not set'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">Expiry</span>
                  <span className="text-sm font-black text-slate-100">{vehicle.insuranceExpiryDate || 'Not set'}</span>
                </div>
                {vehicle.insuranceDocumentUrl && (
                  <button onClick={() => window.open(vehicle.insuranceDocumentUrl)} className="w-full text-[10px] font-black uppercase text-emerald-200 bg-emerald-500/10 px-2 py-2 rounded-md hover:bg-emerald-500/20 transition-colors">Insurance Certificate</button>
                )}
              </div>
            </Card>
          </div>

          {/* Photo Gallery Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
                Asset Photos
              </h3>
              <Button variant="ghost" size="sm" className="h-auto p-1" onClick={() => setEditingSection('photos')}><ICONS.Edit size={14}/></Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {vehicle.images && vehicle.images.length > 0 ? (
                vehicle.images.map((img, idx) => (
                  <div key={idx} className="aspect-video rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-sm group relative">
                    <img src={img} className="w-full h-full object-cover" alt={`Gallery ${idx}`} />
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-all flex items-center justify-center">
                       <button 
                         onClick={() => setEditingSection('photos')}
                         className="p-2 bg-slate-900 rounded-lg shadow-lg text-slate-100 opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-900"
                       >
                         <ICONS.Edit size={18} />
                       </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-12 bg-slate-900 border-2 border-dashed border-slate-800 rounded-3xl flex flex-col items-center text-slate-500 gap-3">
                  <ICONS.Camera size={32} />
                  <p className="text-sm font-bold">No gallery photos uploaded</p>
                  <Button variant="secondary" size="sm" onClick={() => setEditingSection('photos')}>Add Photos</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={editingSection !== null} 
        onClose={() => {
          setEditingSection(null);
          navigate(`/vehicles/${id}`, { replace: true }); // Clear query param
        }} 
        title={`Update ${editingSection?.charAt(0).toUpperCase()}${editingSection?.slice(1)}`}
        size={editingSection === 'photos' ? '3xl' : 'lg'}
      >
        {renderEditForm()}
      </Modal>
    </PageContainer>
  );
};

export default VehicleDetails;
