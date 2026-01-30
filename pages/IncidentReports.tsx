
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, isWithinInterval } from 'date-fns';
import { 
  Card, 
  Button, 
  Table, 
  Badge, 
  Input, 
  PageContainer, 
  PageHeader, 
  AppIcon,
  EmptyState
} from '../components/UI';
import { DateRangePicker } from '../components/DateRangePicker';
import { ICONS } from '../constants';
import { INCIDENTS as INITIAL_INCIDENTS } from '../data/sampleData';
import { IncidentReport, DateRange, IncidentReportType, IncidentReportStatus, IncidentSeverity } from '../types';

const IncidentReports: React.FC = () => {
  const navigate = useNavigate();
  
  const [incidents, setIncidents] = useState<IncidentReport[]>(() => {
    const saved = localStorage.getItem('driveadmin_incidents');
    const parsedSaved = saved ? JSON.parse(saved) : [];
    const migrationFix = (inc: any) => ({
      ...inc,
      source: inc.source || 'admin',
      severity: inc.severity || 'Medium',
      reportedAt: inc.reportedAt || inc.createdAt,
    });
    return [...parsedSaved.map(migrationFix), ...INITIAL_INCIDENTS.map(migrationFix)].sort((a, b) => 
      new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
    );
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [dateRange, setDateRange] = useState<DateRange>({ from: undefined, to: undefined });

  const filteredIncidents = useMemo(() => {
    return incidents.filter(inc => {
      const matchesSearch = 
        inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.vehicleRego?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.hirerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = typeFilter === 'All' || inc.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || inc.status === statusFilter;
      const matchesSeverity = severityFilter === 'All' || inc.severity === severityFilter;
      
      let matchesDate = true;
      if (dateRange.from && dateRange.to) {
        matchesDate = isWithinInterval(new Date(inc.date), { 
          start: dateRange.from, 
          end: dateRange.to 
        });
      }

      return matchesSearch && matchesType && matchesStatus && matchesSeverity && matchesDate;
    });
  }, [incidents, searchQuery, typeFilter, statusFilter, severityFilter, dateRange]);

  const groupedIncidents = useMemo(() => {
    const sections: { title: string; items: IncidentReport[] }[] = [
      { title: 'New & Open', items: filteredIncidents.filter(i => i.status === 'Open') },
      { title: 'In Review', items: filteredIncidents.filter(i => i.status === 'In Review') },
      { title: 'Resolved & Closed', items: filteredIncidents.filter(i => i.status === 'Resolved' || i.status === 'Closed') },
    ];
    return sections.filter(s => s.items.length > 0);
  }, [filteredIncidents]);

  const getStatusVariant = (status: IncidentReportStatus) => {
    switch (status) {
      case 'Resolved': return 'success';
      case 'In Review': return 'warning';
      case 'Open': return 'danger';
      case 'Closed': return 'neutral';
      default: return 'neutral';
    }
  };

  const getSeverityVariant = (sev: IncidentSeverity) => {
    switch (sev) {
      case 'Critical': return 'danger';
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      default: return 'info';
    }
  };

  const getTypeIcon = (type: IncidentReportType) => {
    switch (type) {
      case 'Accident': return ICONS.Warning || ICONS.AlertCircle;
      case 'Damage': return ICONS.FileWarning;
      case 'Theft': return ICONS.ShieldCheck;
      case 'Toll': return ICONS.Receipt;
      case 'Maintenance': return ICONS.RefreshCcw;
      default: return ICONS.AlertCircle;
    }
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Incident Reports" 
        description="Monitor collisions, damage alerts, and third-party disputes for the entire fleet." 
        actions={
          <Button onClick={() => navigate('/incident-reports/new')} icon={<AppIcon icon={ICONS.Plus} />} size="md">
            Log Manual Incident
          </Button>
        }
      />

      <div className="space-y-6">
        <Card className="p-4 sm:p-6 bg-slate-900 border-slate-800">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 w-full">
              <Input 
                placeholder="Search by title, vehicle, or hirer..." 
                icon={<AppIcon icon={ICONS.Search} size={18} />} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
              <DateRangePicker 
                onRangeChange={setDateRange} 
                initialRange={dateRange} 
                placeholder="Timeline"
              />
              <select 
                className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-[13px] font-bold uppercase tracking-wide focus:ring-2 focus:ring-slate-900 outline-none"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Open">Open</option>
                <option value="In Review">In Review</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
              <select 
                className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-[13px] font-bold uppercase tracking-wide focus:ring-2 focus:ring-slate-900 outline-none"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Accident">Accident</option>
                <option value="Damage">Damage</option>
                <option value="Theft">Theft</option>
                <option value="Toll">Toll</option>
                <option value="Maintenance">Maint.</option>
              </select>
              <select 
                className="flex h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-[13px] font-bold uppercase tracking-wide focus:ring-2 focus:ring-slate-900 outline-none"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option value="All">All Severity</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </Card>

        <div className="space-y-8 pb-12">
          {filteredIncidents.length > 0 ? (
            groupedIncidents.map(section => (
              <section key={section.title} className="space-y-4">
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] px-2">{section.title}</h3>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-800">
                  {section.items.map(inc => (
                    <div 
                      key={inc.id} 
                      onClick={() => navigate(`/incident-reports/${inc.id}`)}
                      className="group flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-5 hover:bg-slate-900 cursor-pointer transition-colors relative"
                    >
                      <div className="flex sm:flex-col items-center sm:items-start gap-4 sm:gap-1.5 w-full sm:w-28 shrink-0">
                         <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm ${inc.source === 'portal' ? 'bg-blue-600' : 'bg-slate-900'}`}>
                            <AppIcon icon={getTypeIcon(inc.type)} size={20} strokeWidth={2.5} />
                         </div>
                         <div className="flex flex-col">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{inc.id}</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">{inc.source === 'portal' ? 'Portal' : 'Admin'}</p>
                         </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="text-base font-bold text-slate-100 truncate">{inc.title}</h4>
                          <Badge variant={getSeverityVariant(inc.severity)}>{inc.severity}</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-500 font-medium">
                           <div className="flex items-center gap-1.5">
                             <AppIcon icon={ICONS.Car} size={14} className="text-slate-500" />
                             <span className="font-bold text-slate-200">{inc.vehicleRego || 'N/A'}</span>
                           </div>
                           <div className="flex items-center gap-1.5">
                             <AppIcon icon={ICONS.Users} size={14} className="text-slate-500" />
                             <span className="truncate max-w-[140px]">{inc.hirerName || 'Anonymous'}</span>
                           </div>
                           <div className="flex items-center gap-1.5">
                             <AppIcon icon={ICONS.CalendarIcon} size={14} className="text-slate-500" />
                             <span>{format(new Date(inc.date), 'dd MMM yyyy')}</span>
                           </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-48 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 mt-2 sm:mt-0">
                         {inc.attachments && inc.attachments.length > 0 && (
                           <div className="flex items-center gap-1.5 text-slate-500">
                             <AppIcon icon={ICONS.Camera} size={16} />
                             <span className="text-xs font-black">{inc.attachments.length}</span>
                           </div>
                         )}
                         <div className="flex items-center gap-4">
                            <Badge variant={getStatusVariant(inc.status)}>{inc.status}</Badge>
                            <AppIcon icon={ICONS.ChevronRight} size={20} className="text-slate-300 group-hover:text-slate-100 transition-colors" />
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <EmptyState 
              title="No incident reports" 
              description={searchQuery ? `Nothing matches your search "${searchQuery}".` : "The ledger is currently clear of incidents."}
              icon={ICONS.FileWarning}
              action={
                <div className="flex gap-3">
                  <Button variant="secondary" size="sm" onClick={() => navigate('/incident-reports/new')}>Log New Incident</Button>
                  {searchQuery && <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')}>Clear Search</Button>}
                </div>
              }
            />
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default IncidentReports;
