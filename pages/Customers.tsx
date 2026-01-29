
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Table, Badge, Input, EmptyState, PageContainer, PageHeader } from '../components/UI';
import { ICONS } from '../constants';
import { CUSTOMERS as INITIAL_CUSTOMERS } from '../data/sampleData';
import { Customer } from '../types';

const Customers: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = useMemo(() => customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchQuery.toLowerCase())
  ), [customers, searchQuery]);

  const handleDelete = (id: string) => {
    if (confirm('Permanently delete this hirer profile? History will be archived.')) {
      setCustomers(prev => prev.filter(c => c.id !== id));
    }
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Hirer Records" 
        description="Comprehensive directory of registered lease participants and identity documentation." 
        actions={
          <Button onClick={() => navigate('/customers/new')} size="lg" icon={<ICONS.Plus size={20} strokeWidth={3} />}>
            New Customer
          </Button>
        }
      />

      <Card>
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <Input 
            placeholder="Search by name, email or phone..." 
            className="max-w-md" 
            icon={<ICONS.Search size={20} />} 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
          />
        </div>
        {filteredCustomers.length > 0 ? (
          <Table headers={['Customer Identity', 'Contact Channels', 'Regulatory Data', 'Status', 'Actions']}>
            {filteredCustomers.map(customer => (
              <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-[1.25rem] bg-slate-900 flex items-center justify-center font-black text-white text-lg shadow-xl shadow-slate-200">
                      {customer.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-lg font-black text-slate-900 leading-none">{customer.name}</p>
                      <p className="text-[10px] text-slate-400 font-black uppercase mt-2 tracking-widest truncate max-w-[200px]">{customer.address}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <p className="text-base font-bold text-slate-700 leading-tight">{customer.email}</p>
                  <p className="text-xs text-slate-400 font-black uppercase tracking-widest mt-1.5">{customer.phone}</p>
                </td>
                <td className="px-6 py-6">
                  <p className="text-xs font-mono font-bold text-slate-500 uppercase tracking-tight">Licence: <span className="text-slate-900">{customer.licenseNumber}</span></p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.15em] mt-1.5">Expires: {customer.licenseExpiry}</p>
                </td>
                <td className="px-6 py-6">
                  <Badge variant={customer.status === 'Active' ? 'success' : 'neutral'}>{customer.status}</Badge>
                </td>
                <td className="px-6 py-6 text-right">
                  <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                    <Button variant="ghost" size="sm" className="p-2.5 h-auto rounded-xl" onClick={() => navigate(`/customers/${customer.id}`)}><ICONS.Eye size={18} /></Button>
                    {/* Fixed ICONS.Edit2 -> ICONS.Edit */}
                    <Button variant="ghost" size="sm" className="p-2.5 h-auto rounded-xl text-blue-600" onClick={() => navigate(`/customers/${customer.id}?edit=identity`)}><ICONS.Edit size={18} /></Button>
                    {/* Fixed ICONS.Trash2 -> ICONS.Trash */}
                    <Button variant="ghost" size="sm" className="p-2.5 h-auto rounded-xl text-red-600" onClick={() => handleDelete(customer.id)}><ICONS.Trash size={18} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <EmptyState 
            title="Hirer not found" 
            description={searchQuery ? `No database matches for "${searchQuery}". Please verify spelling.` : "The customer database is currently empty."}
            action={searchQuery && <Button variant="secondary" onClick={() => setSearchQuery('')}>Clear Filters</Button>}
          />
        )}
      </Card>
    </PageContainer>
  );
};

export default Customers;
