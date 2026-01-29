import React from 'react';
import { Card, Button, PageContainer, PageHeader } from '../components/UI';
import { ICONS } from '../constants';

const Analytics: React.FC = () => {
  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Analytics" 
        description="Deep dive into your business performance and growth." 
        actions={
          <>
            <Button variant="secondary" icon={<ICONS.CalendarIcon size={18} />}>Last 30 Days</Button>
            <Button icon={<ICONS.Download size={18} />}>Generate PDF</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-6 text-lg">Revenue Growth</h3>
          <div className="h-64 flex items-end justify-between gap-2 px-2">
            {[45, 60, 55, 80, 70, 95, 85, 110, 100, 125, 115, 140].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full bg-slate-900 rounded-t-md transition-all duration-500 hover:bg-slate-700 cursor-pointer" 
                  style={{ height: `${h}%` }}
                  title={`$${h * 100}`}
                ></div>
                <span className="text-xs font-bold text-slate-400 uppercase">{['J','F','M','A','M','J','J','A','S','O','N','D'][i]}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-6 text-lg">Vehicle Utilization</h3>
          <div className="space-y-4">
            {[
              { label: 'Luxury Sedans', value: 85, color: 'bg-slate-900' },
              { label: 'SUVs & Pickups', value: 64, color: 'bg-blue-600' },
              { label: 'Electric Vehicles', value: 42, color: 'bg-emerald-500' },
              { label: 'Economy Cars', value: 92, color: 'bg-amber-500' },
            ].map((v, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-base">
                  <span className="font-bold text-slate-700">{v.label}</span>
                  <span className="font-black text-slate-900">{v.value}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${v.color} transition-all duration-1000`} style={{ width: `${v.value}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-8 bg-slate-900 text-white overflow-hidden relative">
        <div className="relative z-10 space-y-4 max-w-xl">
          <h3 className="text-3xl font-black">Ready for predictive insights?</h3>
          <p className="text-base text-slate-400">Our AI-powered engine can help you forecast demand for the next 6 months based on historical booking patterns.</p>
          <Button variant="secondary" className="mt-4">Unlock Advanced Analytics</Button>
        </div>
        <ICONS.BarChart3 className="absolute right-[-20px] bottom-[-20px] text-white/5 w-64 h-64 rotate-[-15deg]" />
      </Card>
    </PageContainer>
  );
};

export default Analytics;