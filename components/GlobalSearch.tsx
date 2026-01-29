import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ICONS } from '../constants';
import { CUSTOMERS, VEHICLES, BOOKINGS, INVOICES, TRANSACTIONS } from '../data/sampleData';
import { Autocomplete, AutocompleteOption } from './Autocomplete';

export const GlobalSearch: React.FC = () => {
  const navigate = useNavigate();

  const allOptions = useMemo(() => {
    const opts: AutocompleteOption[] = [
      ...CUSTOMERS.map(c => ({
        id: c.id,
        label: c.name,
        sublabel: c.email,
        status: c.status,
        icon: ICONS.Users,
        data: { type: 'customer', id: c.id }
      })),
      ...VEHICLES.map(v => ({
        id: v.id,
        label: `${v.year} ${v.make} ${v.model}`,
        sublabel: v.registration,
        status: v.status,
        icon: ICONS.Car,
        data: { type: 'vehicle', id: v.id }
      })),
      ...BOOKINGS.map(b => ({
        id: b.id,
        label: b.customerName,
        sublabel: `Lease ${b.id} • ${b.carModel}`,
        status: b.status,
        icon: ICONS.CalendarRange,
        data: { type: 'agreement', id: b.id }
      })),
      ...INVOICES.map(i => ({
        id: i.id,
        label: i.customerName,
        sublabel: `Invoice ${i.id} • $${i.amount}`,
        status: i.status,
        icon: ICONS.FileText,
        data: { type: 'invoice', id: i.id }
      })),
      ...TRANSACTIONS.map(t => ({
        id: t.id,
        label: t.customerName,
        sublabel: `Txn ${t.id} • $${t.amount}`,
        status: t.status,
        icon: ICONS.Receipt,
        data: { type: 'transaction', id: t.id }
      }))
    ];
    return opts;
  }, []);

  const handleSelect = (option: AutocompleteOption) => {
    const { type, id } = option.data;
    switch (type) {
      case 'customer': navigate(`/customers/${id}`); break;
      case 'vehicle': navigate(`/vehicles/${id}`); break;
      case 'agreement': navigate(`/bookings/${id}`); break;
      case 'invoice': navigate(`/invoices/${id}`); break;
      case 'transaction': navigate(`/transactions/${id}`); break;
    }
  };

  return (
    <div className="w-full max-w-md">
      <Autocomplete 
        placeholder="Global Search..."
        options={allOptions}
        onSelect={handleSelect}
        className="shadow-sm"
      />
    </div>
  );
};
