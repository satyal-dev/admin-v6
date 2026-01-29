import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Badge, PageContainer, PageHeader } from '../components/UI';
import { ICONS } from '../constants';
import { BOOKINGS } from '../data/sampleData';
import { Booking } from '../types';

const BookingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    // PERSISTENCE SYNC: Retrieve from localStorage as the primary source of truth
    const localAgreements: Booking[] = JSON.parse(localStorage.getItem('driveadmin_agreements') || '[]');
    const found = localAgreements.find(b => b.id === id) || BOOKINGS.find(b => b.id === id);
    if (found) {
      setBooking(found);
    }
  }, [id]);

  if (!booking) {
    return (
      <PageContainer variant="details">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ICONS.Search size={64} className="text-slate-200 mb-6" />
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Agreement Not Found</h2>
          <p className="text-slate-500 mt-2 max-w-sm">The lease record you are looking for does not exist or has been removed from the database.</p>
          <Button variant="secondary" className="mt-8" onClick={() => navigate('/bookings')}>
            Back to Agreements
          </Button>
        </div>
      </PageContainer>
    );
  }

  const handleStatusChange = (newStatus: Booking['status']) => {
    if (confirm(`Change agreement status to ${newStatus}?`)) {
      setBooking(prev => prev ? { ...prev, status: newStatus } : null);
      // Update persistent store
      const localAgreements: Booking[] = JSON.parse(localStorage.getItem('driveadmin_agreements') || '[]');
      const updated = localAgreements.map(b => b.id === booking.id ? { ...b, status: newStatus } : b);
      localStorage.setItem('driveadmin_agreements', JSON.stringify(updated));
    }
  };

  return (
    <PageContainer variant="details">
      <PageHeader 
        title={`Agreement ${booking.id}`} 
        description={`${booking.agreementType} for ${booking.customerName}.`}
        backAction={() => navigate('/bookings')}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => navigate(`/agreements/${booking.id}/pdf`)} icon={<ICONS.FileText size={18} />}>
              View PDF Agreement
            </Button>
            <Button onClick={() => window.print()} icon={<ICONS.Printer size={18} />} variant="secondary">
              Print
            </Button>
            {/* Fixed ICONS.Edit2 -> ICONS.Edit */}
            <Button onClick={() => navigate(`/bookings/new?edit=${booking.id}`)} icon={<ICONS.Edit size={18} />}>
              Edit Terms
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Main Details */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Lease Overview</h3>
              <Badge variant={booking.status === 'Completed' ? 'success' : booking.status === 'Pending' ? 'warning' : 'info'}>
                {booking.status}
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">Commencement</p>
                <p className="text-base font-bold text-slate-900">{booking.startDate}</p>
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">End Date</p>
                <p className="text-base font-bold text-slate-900">{booking.endDate || 'Ongoing'}</p>
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">Agreement Type</p>
                <p className="text-base font-bold text-slate-900">{booking.agreementType}</p>
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">Created At</p>
                <p className="text-base font-bold text-slate-900">{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : '-'}</p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Customer Summary */}
            <Card className="p-8 hover:border-slate-300 transition-colors cursor-pointer group" onClick={() => navigate(`/customers/${booking.customerId}`)}>
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Hirer Details</h3>
                <ICONS.ExternalLink size={14} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-lg">
                  {booking.customerName[0]}
                </div>
                <div>
                  <p className="text-lg font-black text-slate-900 tracking-tight">{booking.customerName}</p>
                  <p className="text-sm text-slate-500 font-medium truncate max-w-[180px]">{booking.customerEmail || 'No email registered'}</p>
                </div>
              </div>
              <div className="mt-6 space-y-2">
                 {booking.customerMobile && (
                    <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <ICONS.Smartphone size={14} className="text-slate-400" /> {booking.customerMobile}
                    </p>
                 )}
                 {booking.customerAddress && (
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-2">
                      <ICONS.Globe size={14} className="text-slate-400" /> {booking.customerAddress}
                    </p>
                 )}
              </div>
            </Card>

            {/* Vehicle Summary */}
            <Card className="p-8 hover:border-slate-300 transition-colors cursor-pointer group" onClick={() => navigate(`/vehicles/${booking.vehicleId}`)}>
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Asset Details</h3>
                <ICONS.ExternalLink size={14} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <ICONS.Car size={24} />
                </div>
                <div>
                  <p className="text-lg font-black text-slate-900 tracking-tight">{booking.carModel}</p>
                  <p className="text-sm text-slate-500 font-bold uppercase tracking-widest">Rego: {booking.carRegistration || 'TNB-???'}</p>
                </div>
              </div>
              <div className="mt-6 space-y-1">
                 <p className="text-xs font-bold text-slate-700 flex justify-between">
                   <span className="text-slate-400 uppercase tracking-widest">VIN</span>
                   <span className="font-mono">{booking.carVIN || '-'}</span>
                 </p>
                 <p className="text-xs font-bold text-slate-700 flex justify-between">
                   <span className="text-slate-400 uppercase tracking-widest">Odometer Start</span>
                   <span>{booking.carOdometer?.toLocaleString()} Km</span>
                 </p>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Tolls Section */}
             <Card className="p-8">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6">Toll Account</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-slate-50">
                    <span className="text-sm font-bold text-slate-500">Provider</span>
                    <span className="text-sm font-black text-slate-900">{booking.tollProvider || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50">
                    <span className="text-sm font-bold text-slate-500">Account No.</span>
                    <span className="text-sm font-black text-slate-900">{booking.tollAccountNo || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-500">Tag No.</span>
                    <span className="text-sm font-black text-slate-900">{booking.tollTagNo || '-'}</span>
                  </div>
                </div>
             </Card>

             {/* Payment Authorisation */}
             <Card className="p-8">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6">Payment Method</h3>
                <div className="flex items-center gap-4 mb-6">
                   <div className="p-3 bg-slate-900 text-white rounded-xl">
                      {booking.paymentMethod === 'Card' ? <ICONS.CreditCard size={20} /> : <ICONS.Wallet size={20} />}
                   </div>
                   <div>
                      <p className="text-base font-black text-slate-900">{booking.paymentMethod === 'Card' ? 'Authorised Card' : 'Direct Debit'}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Primary Collection</p>
                   </div>
                </div>
                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100 font-medium">
                   {booking.paymentMethod === 'Card' 
                    ? `Visa/MC ending in ${booking.cardDetails?.number?.slice(-4) || '****'}`
                    : `Bank Acc: ${booking.bankDetails?.accountNo?.slice(-4) || '****'}`}
                </div>
             </Card>
          </div>

          {/* Checklist Summary */}
          {booking.checklist && (
            <Card className="p-8">
              <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6">Vehicle Condition Checklist</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-8">
                {[
                  { label: 'Key Set', value: booking.checklist.carKey },
                  { label: 'Dashcam', value: booking.checklist.dashcam },
                  { label: 'Sunshade', value: booking.checklist.automaticSunshade },
                  { label: 'Trunk Liner', value: booking.checklist.trunkLiner },
                  { label: 'Damage', value: booking.checklist.frontLeftDamaged || booking.checklist.frontRightDamaged || booking.checklist.rearLeftDamaged || booking.checklist.rearRightDamaged, inverse: true }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.inverse ? (item.value ? 'bg-red-500' : 'bg-emerald-500') : (item.value ? 'bg-emerald-500' : 'bg-slate-300')}`}></div>
                    <span className="text-sm font-bold text-slate-700">{item.label}</span>
                  </div>
                ))}
              </div>
              {booking.checklist.notes && (
                <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Technical Remarks</p>
                  <p className="text-sm text-slate-600 italic">"{booking.checklist.notes}"</p>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right: Commercials & Actions */}
        <div className="space-y-8">
          {/* SILVER METAL REDESIGN */}
          <Card className="p-8 bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200 border border-slate-300 shadow-xl shadow-slate-200/50 relative overflow-hidden ring-1 ring-white/60 ring-inset">
            {/* Very subtle brushed aluminum effect using an arbitrary stripe gradient */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[length:3px_100%] bg-[linear-gradient(to_right,transparent_2px,rgba(0,0,0,0.8)_2px)]"></div>
            
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6 relative z-10">Commercial Terms</h3>
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">Weekly Hire Fee</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tight text-slate-900">${booking.weeklyFee.toLocaleString()}</span>
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">/ Week</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Security Bond</p>
                  <p className="text-xl font-black text-slate-900">${booking.bond.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Bond Held</p>
                  <p className="text-xl font-black text-emerald-700">${booking.bond.toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-slate-300 relative z-10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Payment Method</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  {booking.paymentMethod === 'Card' ? <ICONS.CreditCard size={14} className="text-slate-600" /> : <ICONS.Wallet size={14} className="text-slate-600" />}
                  {booking.paymentMethod}
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-slate-900 hover:bg-slate-300/40">Manage</Button>
            </div>
          </Card>

          <Card className="p-8">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-6">Insurance & Excess</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-sm font-bold text-slate-500">Standard Excess</span>
                <span className="text-base font-black text-slate-900">${booking.insuranceExcess.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-sm font-bold text-slate-500">Under-age Excess</span>
                <span className="text-base font-black text-slate-900">${booking.ageExcess.toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
              <ICONS.ShieldCheck className="text-amber-600 shrink-0" size={18} />
              <p className="text-xs font-medium text-amber-800 leading-relaxed">
                Liability applies as per section 2 of the Vehicle Lease Agreement.
              </p>
            </div>
          </Card>

          <div className="space-y-3">
            <Button variant="danger" className="w-full h-14 rounded-2xl" icon={<ICONS.X size={18} />} onClick={() => handleStatusChange('Cancelled')}>
              Cancel Agreement
            </Button>
            {booking.status === 'Pending' && (
              <Button className="w-full h-14 rounded-2xl" icon={<ICONS.ShieldCheck size={18} />} onClick={() => handleStatusChange('Confirmed')}>
                Confirm & Issue
              </Button>
            )}
            {booking.status === 'Confirmed' && (
              <Button className="w-full h-14 rounded-2xl" icon={<ICONS.ClipboardCheck size={18} />} onClick={() => handleStatusChange('Completed')}>
                Finalize Return
              </Button>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default BookingDetails;