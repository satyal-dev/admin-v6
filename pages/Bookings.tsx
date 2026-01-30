import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Table, Badge, Input, PageContainer, PageHeader, AppIcon } from '../components/UI';
import { DateRangePicker } from '../components/DateRangePicker';
import { ICONS } from '../constants';
import { BOOKINGS as INITIAL_BOOKINGS } from '../data/sampleData';
import { Booking, DateRange } from '../types';

const Bookings: React.FC = () => {
  const navigate = useNavigate();
  const localAgreements: Booking[] = JSON.parse(localStorage.getItem('driveadmin_agreements') || '[]');
  const [bookings, setBookings] = useState<Booking[]>(localAgreements.length ? localAgreements : INITIAL_BOOKINGS);
  const [filterDateRange, setFilterDateRange] = useState<DateRange>({ from: undefined, to: undefined });
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => 
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.carModel.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [bookings, searchQuery]);

  const handleDelete = (id: string) => {
    if (confirm('Delete this agreement record? This cannot be undone.')) {
      const updated = bookings.filter(b => b.id !== id);
      setBookings(updated);
      localStorage.setItem('driveadmin_agreements', JSON.stringify(updated));
    }
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Lease Agreements" 
        description="Unified ledger of active, pending, and archived vehicle hire contracts." 
        actions={<Button onClick={() => navigate('/bookings/new')} icon={<AppIcon icon={ICONS.Plus} />} size="md">Issue Agreement</Button>}
      />

      <Card>
        <div className="p-5 border-b border-slate-800 flex flex-col md:flex-row gap-5 items-center justify-between bg-slate-900/30">
          <div className="flex flex-col sm:flex-row gap-5 w-full md:w-auto flex-1">
            <Input 
              placeholder="Search by hirer, asset, or ID..." 
              className="max-w-md" 
              icon={<AppIcon icon={ICONS.Search} size={20} />} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="w-full sm:w-80">
              <DateRangePicker onRangeChange={setFilterDateRange} />
            </div>
          </div>
          <Button variant="ghost" size="sm" icon={<AppIcon icon={ICONS.Filter} size={20} />} className="text-xs font-black uppercase tracking-widest">More Filters</Button>
        </div>
        <Table headers={['Agreement Reference', 'Hirer / Timeline', 'Fleet Asset', 'Commercials', 'Status', 'Actions']}>
          {filteredBookings.map(booking => (
            <tr key={booking.id} className="hover:bg-slate-900/50 transition-colors group">
              <td className="px-6 py-5">
                <button 
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                  className="font-bold text-slate-100 text-lg tracking-tight hover:text-blue-600 transition-colors"
                >
                  {booking.id}
                </button>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 font-bold uppercase tracking-widest">
                  <AppIcon icon={ICONS.History} size={12} />
                  Created {new Date(booking.createdAt).toLocaleDateString()}
                </div>
              </td>
              <td className="px-6 py-5">
                <p className="font-bold text-slate-100 text-lg leading-none">{booking.customerName}</p>
                <div className="flex items-center gap-2 mt-2.5 text-sm text-slate-500 font-semibold uppercase tracking-wider">
                  <AppIcon icon={ICONS.CalendarIcon} size={14} />
                  {booking.startDate} <span className="text-gray-200">—</span> {booking.endDate || 'Ongoing'}
                </div>
              </td>
              <td className="px-6 py-5">
                 <div className="flex items-center gap-3">
                   <div className="w-12 h-12 rounded-lg bg-slate-900 flex items-center justify-center text-slate-500 group-hover:bg-gray-900 group-hover:text-white transition-all shadow-inner">
                     <AppIcon icon={ICONS.Car} size={22} />
                   </div>
                   <div>
                     <p className="text-base font-bold text-slate-200 leading-none">{booking.carModel}</p>
                     <p className="text-xs text-slate-500 font-black uppercase mt-1.5 tracking-widest">{booking.carRegistration || 'TNB-???'}</p>
                   </div>
                 </div>
              </td>
              <td className="px-6 py-5">
                <p className="font-black text-slate-100 text-lg leading-none">${booking.weeklyFee.toLocaleString()}<span className="text-xs text-slate-500 font-bold ml-1 tracking-widest">/WK</span></p>
                <p className="text-xs text-slate-500 font-black uppercase tracking-widest mt-2 leading-none">Bond: ${booking.bond.toLocaleString()}</p>
              </td>
              <td className="px-6 py-5">
                <Badge variant={booking.status === 'Completed' ? 'success' : booking.status === 'Pending' ? 'warning' : booking.status === 'Cancelled' ? 'danger' : 'info'}>
                  {booking.status}
                </Badge>
              </td>
              <td className="px-6 py-5 text-right">
                <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                  <Button variant="ghost" size="sm" className="p-2 h-auto" onClick={() => navigate(`/bookings/${booking.id}`)}>
                    <AppIcon icon={ICONS.Eye} size={20} />
                  </Button>
                  <Button variant="ghost" size="sm" className="p-2 h-auto" onClick={() => navigate(`/bookings/new?edit=${booking.id}`)}>
                    <AppIcon icon={ICONS.Edit} size={20} />
                  </Button>
                  <Button variant="ghost" size="sm" className="p-2 h-auto text-red-300 hover:bg-red-500/10" onClick={() => handleDelete(booking.id)}>
                    <AppIcon icon={ICONS.Trash} size={20} />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
        {filteredBookings.length === 0 && (
          <div className="py-24 text-center border-t border-slate-800">
            <AppIcon icon={ICONS.Search} size={48} className="mx-auto text-gray-200 mb-6" strokeWidth={1.5} />
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">No matching records</h3>
            <p className="text-lg text-slate-500 mt-2 max-w-sm mx-auto">Adjust your search parameters or date filters to find matching contracts.</p>
            <Button variant="secondary" className="mt-10" onClick={() => {setSearchQuery(''); setFilterDateRange({from: undefined, to: undefined});}}>Clear All Filters</Button>
          </div>
        )}
      </Card>
    </PageContainer>
  );
};

export default Bookings;
