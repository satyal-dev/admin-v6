import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Card, Button, Badge, Modal, Input, FileDropzone, PageContainer, PageHeader, AppIcon, ImageCropperModal } from '../components/UI';
import { DatePicker } from '../components/DatePicker';
import { ICONS } from '../constants';
import { CUSTOMERS } from '../data/sampleData';
import { Customer } from '../types';

type EditSection = 'identity' | 'emergency' | 'toll' | 'payment' | 'documents' | null;

const CustomerDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [customer, setCustomer] = useState<Customer & { avatar?: string } | undefined>(undefined);
  const [editingSection, setEditingSection] = useState<EditSection>(null);
  const [cropperImage, setCropperImage] = useState<string | null>(null);
  const [isCropperOpen, setIsCropperOpen] = useState(false);

  useEffect(() => {
    // PERSISTENCE SYNC: Retrieve custom avatar from localStorage if available
    const found = CUSTOMERS.find(c => c.id === id);
    if (found) {
      const storedAvatar = localStorage.getItem(`driveadmin_avatar_${id}`);
      setCustomer({ ...found, avatar: storedAvatar || undefined });
    }
    
    const editParam = searchParams.get('edit') as EditSection;
    if (editParam) {
      setEditingSection(editParam);
    }
  }, [id, searchParams]);

  if (!customer) {
    return (
      <PageContainer variant="details">
        <div className="flex flex-col items-center justify-center py-20">
          <h2 className="text-3xl font-black text-slate-100">Customer not found</h2>
          <Button variant="secondary" className="mt-4" onClick={() => navigate('/customers')}>
            Back to Customers
          </Button>
        </div>
      </PageContainer>
    );
  }

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    setCustomer(prev => {
      if (!prev) return prev;
      const updated = { ...prev };

      if (editingSection === 'identity') {
        updated.name = data.name as string;
        updated.dob = data.dob as string;
        updated.address = data.address as string;
        updated.licenseNumber = data.licenseNumber as string;
        updated.licenseExpiry = data.licenseExpiry as string;
      } else if (editingSection === 'emergency') {
        updated.emergencyContactName = data.emergencyContactName as string;
        updated.emergencyContactNumber = data.emergencyContactNumber as string;
      } else if (editingSection === 'toll') {
        updated.tollDetails = {
          provider: data.tollProvider as string,
          accountNo: data.tollAccountNo as string,
          tagNo: data.tollTagNo as string,
        };
      } else if (editingSection === 'payment') {
        updated.paymentPreference = data.paymentPreference as 'Card' | 'Bank';
        updated.cardDetails = {
          ...prev.cardDetails!,
          holderName: data.cardHolderName as string,
          type: data.cardType as string || 'Visa',
          number: data.cardNumber as string,
          expiry: data.cardExpiry as string,
          cvc: data.cardCvc as string,
        };
      }
      
      return updated;
    });

    setEditingSection(null);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Invalid file type. Please upload an image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setCropperImage(reader.result as string);
        setIsCropperOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (croppedImage: string) => {
    setCustomer(prev => prev ? { ...prev, avatar: croppedImage } : undefined);
    localStorage.setItem(`driveadmin_avatar_${id}`, croppedImage);
  };

  const updateDocument = (key: 'licenseFront' | 'licenseBack', base64: string | undefined) => {
    setCustomer(prev => {
      if (!prev) return prev;
      return { ...prev, [key]: base64 };
    });
  };

  const renderEditForm = () => {
    switch (editingSection) {
      case 'identity':
        return (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input name="name" label="Full Name" defaultValue={customer.name} required />
              <DatePicker 
                label="Date of Birth" 
                value={customer.dob} 
                onChange={(val) => setCustomer(prev => prev ? {...prev, dob: val} : undefined)} 
                maxDate={new Date()}
              />
              <input type="hidden" name="dob" value={customer.dob} />
            </div>
            <Input name="address" label="Residential Address" defaultValue={customer.address} required />
            <div className="grid grid-cols-2 gap-4">
              <Input name="licenseNumber" label="License Number" defaultValue={customer.licenseNumber} required />
              <DatePicker 
                label="License Expiry" 
                value={customer.licenseExpiry} 
                onChange={(val) => setCustomer(prev => prev ? {...prev, licenseExpiry: val} : undefined)} 
                minDate={new Date()}
              />
              <input type="hidden" name="licenseExpiry" value={customer.licenseExpiry} />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Update Identity</Button>
            </div>
          </form>
        );
      case 'emergency':
        return (
          <form onSubmit={handleSave} className="space-y-4">
            <Input name="emergencyContactName" label="Emergency Contact Name" defaultValue={customer.emergencyContactName} required />
            <Input name="emergencyContactNumber" label="Emergency Contact Number" defaultValue={customer.emergencyContactNumber} required />
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" type="button" onClick={() => setEditingSection(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Update Contact</Button>
            </div>
          </form>
        );
      default:
        return null;
    }
  };

  return (
    <PageContainer variant="details">
      <PageHeader 
        title="Hirer Profile" 
        description={`Detailed record and history for ${customer.name}.`}
        backAction={() => navigate('/customers')}
      />

      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Column: Summary Card (DEFAULT CLEAN STYLE) */}
        <div className="w-full md:w-1/3 shrink-0">
          <Card className="flex flex-col items-center text-center p-8 bg-slate-900 border border-slate-800 shadow-sm sticky top-8">
            <div className="relative mb-8">
              {/* Avatar Center Aligned, Circular, Neutral Tones */}
              <div className="w-40 h-40 rounded-full bg-slate-900 flex items-center justify-center text-slate-500 overflow-hidden border border-slate-800 shadow-inner">
                {customer.avatar ? (
                  <img src={customer.avatar} className="w-full h-full object-cover" alt={customer.name} />
                ) : (
                  <span className="text-6xl font-black">{customer.name[0]}</span>
                )}
              </div>
              {/* Camera Update Button Overlay */}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all border-4 border-white active:scale-90"
                title="Update Avatar"
              >
                <AppIcon icon={ICONS.Camera} size={20} strokeWidth={2.5} />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleAvatarFileChange} 
              />
            </div>
            
            <h2 className="text-3xl font-bold text-slate-100 tracking-tight leading-tight">{customer.name}</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.15em] mt-2">ID: {customer.id}</p>
            
            <div className="mt-6">
              <Badge variant={customer.status === 'Active' ? 'success' : 'neutral'}>{customer.status}</Badge>
            </div>

            <div className="w-full mt-10 pt-10 border-t border-slate-800 text-left space-y-6">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                   <AppIcon icon={ICONS.Mail} size={12} className="text-slate-500" /> Email Address
                </p>
                <p className="text-base font-semibold text-slate-100 break-all leading-snug">{customer.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                   <AppIcon icon={ICONS.Smartphone} size={12} className="text-slate-500" /> Phone Number
                </p>
                <p className="text-base font-semibold text-slate-100 leading-snug">{customer.phone}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                   <AppIcon icon={ICONS.Globe} size={12} className="text-slate-500" /> Residential Address
                </p>
                <p className="text-base font-medium text-slate-200 leading-relaxed">{customer.address}</p>
              </div>
            </div>

            <div className="w-full pt-8 mt-8 border-t border-slate-800 grid grid-cols-2 gap-3 no-print">
              <Button variant="secondary" className="w-full" icon={<AppIcon icon={ICONS.Mail} size={16} />}>Email</Button>
              <Button variant="ghost" className="w-full border border-slate-800" icon={<AppIcon icon={ICONS.MessageSquare} size={16} />}>Chat</Button>
            </div>
          </Card>
        </div>

        {/* Right Column: Detailed Sections */}
        <div className="flex-1 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-6 border border-slate-800 transition-colors group relative">
              <button 
                onClick={() => setEditingSection('identity')}
                className="absolute top-4 right-4 p-1.5 bg-slate-900 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-100 hover:bg-slate-800"
              >
                <AppIcon icon={ICONS.Edit} size={16} />
              </button>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
                Identity Details
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">Date of Birth</span>
                  <span className="text-sm font-black text-slate-100">{customer.dob ? format(new Date(customer.dob), 'dd MMM yyyy') : '-'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-sm font-bold text-slate-500">License Number</span>
                  <span className="text-sm font-black text-slate-100 font-mono tracking-tight">{customer.licenseNumber}</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-sm font-bold text-slate-500">Expiry Date</span>
                  <span className={`text-sm font-black ${new Date(customer.licenseExpiry) < new Date() ? 'text-red-500' : 'text-slate-100'}`}>{customer.licenseExpiry ? format(new Date(customer.licenseExpiry), 'dd MMM yyyy') : '-'}</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-slate-800 transition-colors group relative">
              <button 
                onClick={() => setEditingSection('emergency')}
                className="absolute top-4 right-4 p-1.5 bg-slate-900 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-100 hover:bg-slate-800"
              >
                <AppIcon icon={ICONS.Edit} size={16} />
              </button>
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
                Emergency Contact
              </h3>
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
                <p className="text-lg font-black text-slate-100 leading-tight">{customer.emergencyContactName}</p>
                <p className="text-sm font-bold text-slate-500 mt-2 flex items-center gap-2">
                  <AppIcon icon={ICONS.Smartphone} size={14} className="text-slate-500" /> {customer.emergencyContactNumber}
                </p>
              </div>
              <div className="mt-6">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Relationship</p>
                 <Badge variant="neutral">Primary Contact</Badge>
              </div>
            </Card>
          </div>
          
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
              Identity Documents
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-3">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest pl-1">Driver License Front</p>
                <div className="aspect-[1.58/1] rounded-3xl bg-slate-900 border-2 border-dashed border-slate-800 overflow-hidden flex items-center justify-center group relative shadow-sm">
                  {customer.licenseFront ? (
                    <img src={customer.licenseFront} className="w-full h-full object-cover" alt="License Front" />
                  ) : (
                    <div className="text-center">
                      <AppIcon icon={ICONS.Camera} size={40} className="text-slate-200 mx-auto mb-2" />
                      <p className="text-xs font-black text-slate-500 uppercase">Document Missing</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-all flex items-center justify-center">
                     <button onClick={() => setEditingSection('documents')} className="p-3 bg-slate-900 rounded-full shadow-lg text-slate-100 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 hover:bg-slate-900">
                       <AppIcon icon={ICONS.Edit} size={24} />
                     </button>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest pl-1">Driver License Back</p>
                <div className="aspect-[1.58/1] rounded-3xl bg-slate-900 border-2 border-dashed border-slate-800 overflow-hidden flex items-center justify-center group relative shadow-sm">
                  {customer.licenseBack ? (
                    <img src={customer.licenseBack} className="w-full h-full object-cover" alt="License Back" />
                  ) : (
                    <div className="text-center">
                      <AppIcon icon={ICONS.Camera} size={40} className="text-slate-200 mx-auto mb-2" />
                      <p className="text-xs font-black text-slate-500 uppercase">Document Missing</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-all flex items-center justify-center">
                     <button onClick={() => setEditingSection('documents')} className="p-3 bg-slate-900 rounded-full shadow-lg text-slate-100 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 hover:bg-slate-900">
                       <AppIcon icon={ICONS.Edit} size={24} />
                     </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ImageCropperModal 
        isOpen={isCropperOpen} 
        onClose={() => { setIsCropperOpen(false); setCropperImage(null); }} 
        image={cropperImage} 
        onCropComplete={handleCropComplete} 
      />

      <Modal 
        isOpen={editingSection !== null} 
        onClose={() => {
          setEditingSection(null);
          navigate(`/customers/${id}`, { replace: true });
        }} 
        title={`Edit ${editingSection?.charAt(0).toUpperCase()}${editingSection?.slice(1)}`}
        size={editingSection === 'documents' ? '3xl' : 'lg'}
      >
        {renderEditForm()}
      </Modal>
    </PageContainer>
  );
};

export default CustomerDetails;