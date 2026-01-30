import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Table, Badge, Input, EmptyState, PageContainer, PageHeader, AppIcon } from '../components/UI';
import { ICONS } from '../constants';
import { VEHICLES as INITIAL_VEHICLES } from '../data/sampleData';
import { Vehicle } from '../types';

const Vehicles: React.FC = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVehicles = useMemo(() => vehicles.filter(v => 
    v.make.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.registration.toLowerCase().includes(searchQuery.toLowerCase())
  ), [vehicles, searchQuery]);

  const handleDelete = (id: string) => {
    if (confirm('Permanently remove this asset from the fleet inventory?')) {
      setVehicles(prev => prev.filter(v => v.id !== id));
    }
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Fleet Records" 
        description="Monitor status and allocation of vehicle assets." 
        actions={
          <Button 
            onClick={() => navigate('/vehicles/new')} 
            size="md" 
            icon={<AppIcon icon={ICONS.Plus} />}
          >
            Onboard Vehicle
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-slate-800 bg-slate-900/30">
          <Input 
            placeholder="Search make, model, rego..." 
            className="max-w-md" 
            icon={<AppIcon icon={ICONS.Search} size={18} />} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {filteredVehicles.length > 0 ? (
          <Table headers={['Asset Info', 'Registration', 'VIN', 'Odometer', 'Status', 'Actions']}>
            {filteredVehicles.map(vehicle => (
              <tr key={vehicle.id} className="hover:bg-slate-900/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-9 rounded-lg bg-slate-900 flex items-center justify-center overflow-hidden border border-slate-800 shrink-0 shadow-sm">
                      {vehicle.images?.[0] ? (
                        <img src={vehicle.images[0]} className="w-full h-full object-cover" alt={vehicle.model} />
                      ) : (
                        <AppIcon icon={ICONS.Car} className="text-slate-300" size={20} />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-100 leading-none">{vehicle.year} {vehicle.make}</p>
                      <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-1">{vehicle.model}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge variant="neutral" className="font-mono text-[11px] tracking-normal">{vehicle.registration}</Badge>
                </td>
                <td className="px-6 py-4">
                  <p className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-tighter truncate max-w-[120px]">{vehicle.vin}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-bold text-slate-200">
                    {vehicle.odometer.toLocaleString()} 
                    <span className="text-[10px] text-slate-500 uppercase font-bold ml-1 tracking-widest">Km</span>
                  </p>
                </td>
                <td className="px-6 py-4">
                  <Badge variant={vehicle.status === 'Available' ? 'success' : vehicle.status === 'Maintenance' ? 'warning' : 'info'}>
                    {vehicle.status}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="p-2 h-auto" onClick={() => navigate(`/vehicles/${vehicle.id}`)}><AppIcon icon={ICONS.Eye} /></Button>
                    <Button variant="ghost" size="sm" className="p-2 h-auto" onClick={() => navigate(`/vehicles/${vehicle.id}?edit=general`)}><AppIcon icon={ICONS.Edit} /></Button>
                    <Button variant="ghost" size="sm" className="p-2 h-auto text-red-300 hover:bg-red-500/10" onClick={() => handleDelete(vehicle.id)}><AppIcon icon={ICONS.Trash} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <EmptyState 
            title="No assets found" 
            description={searchQuery ? `Nothing matches "${searchQuery}".` : "The fleet list is empty."}
            icon={ICONS.Car}
            action={searchQuery && <Button variant="secondary" size="sm" onClick={() => setSearchQuery('')}>Clear Search</Button>}
          />
        )}
      </Card>
    </PageContainer>
  );
};

export default Vehicles;
