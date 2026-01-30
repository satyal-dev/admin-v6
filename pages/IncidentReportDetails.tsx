
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { 
  Card, 
  Button, 
  Badge, 
  PageContainer, 
  PageHeader, 
  AppIcon,
  Modal,
  EmptyState
} from '../components/UI';
import { ICONS } from '../constants';
import { INCIDENTS } from '../data/sampleData';
import { IncidentReport, IncidentReportStatus, IncidentSeverity, IncidentAttachment } from '../types';

const IncidentReportDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<IncidentReport | null>(null);
  const [activeMedia, setActiveMedia] = useState<IncidentAttachment | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const savedRaw = localStorage.getItem('driveadmin_incidents');
    const saved = savedRaw ? JSON.parse(savedRaw) : [];
    const found = [...saved, ...INCIDENTS].find((r: any) => r.id === id);
    if (found) {
      setReport({
        ...found,
        source: found.source || 'admin',
        severity: found.severity || 'Medium',
        reportedAt: found.reportedAt || found.createdAt,
      });
    }
  }, [id]);

  if (!report) {
    return (
      <PageContainer variant="details">
        <div className="py-20 text-center">
          <AppIcon icon={ICONS.Search} size={48} className="mx-auto text-gray-200 mb-4" />
          <h2 className="text-2xl font-black text-slate-100">Report Not Found</h2>
          <Button variant="secondary" className="mt-4" onClick={() => navigate('/incident-reports')}>Back to List</Button>
        </div>
      </PageContainer>
    );
  }

  const updateStatus = async (newStatus: IncidentReportStatus) => {
    setIsUpdating(true);
    const updatedReport = { ...report, status: newStatus, updatedAt: new Date().toISOString() };
    await new Promise(r => setTimeout(r, 800));
    const savedRaw = localStorage.getItem('driveadmin_incidents');
    const saved = savedRaw ? JSON.parse(savedRaw) : [];
    const newSaved = saved.map((r: any) => r.id === report.id ? updatedReport : r);
    if (!saved.some((r: any) => r.id === report.id)) {
      newSaved.push(updatedReport);
    }
    localStorage.setItem('driveadmin_incidents', JSON.stringify(newSaved));
    setReport(updatedReport);
    setIsUpdating(false);
  };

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

  return (
    <PageContainer variant="details">
      <PageHeader 
        title={report.title} 
        description={`Record ${report.id} logged on ${format(new Date(report.date), 'dd MMM yyyy')}.`}
        backAction={() => navigate('/incident-reports')}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={<AppIcon icon={ICONS.Printer} />} onClick={() => window.print()}>Print</Button>
            <Button variant="danger" icon={<AppIcon icon={ICONS.Trash} />} onClick={() => { if(confirm('Delete this report?')) navigate('/incident-reports'); }}>Delete</Button>
          </div>
        }
      />

      {report.source === 'portal' && (
        <div className="bg-blue-500/10 text-blue-100 p-4 rounded-2xl flex items-center gap-4 shadow-lg shadow-blue-500/20 border border-blue-500/25">
           <div className="w-10 h-10 rounded-xl bg-slate-900/80 flex items-center justify-center">
             <AppIcon icon={ICONS.Globe} size={24} />
           </div>
           <div>
             <p className="text-sm font-black uppercase tracking-widest">Portal Submission</p>
             <p className="text-xs font-bold text-blue-100/80 italic">Reported by Hirer via Customer Portal at {format(new Date(report.reportedAt), 'HH:mm dd MMM yyyy')}</p>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* Linked Entities Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                   <AppIcon icon={ICONS.Car} size={20} />
                </div>
                <div className="min-w-0">
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Asset</p>
                   <p className="text-sm font-black text-slate-100 truncate">{report.vehicleRego || 'N/A'}</p>
                </div>
                <button onClick={() => navigate(`/vehicles/${report.vehicleId}`)} className="ml-auto p-2 text-slate-300 hover:text-slate-100 transition-colors"><AppIcon icon={ICONS.ExternalLink} size={16} /></button>
             </Card>

             <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                   <AppIcon icon={ICONS.Users} size={20} />
                </div>
                <div className="min-w-0">
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Reporter</p>
                   <p className="text-sm font-black text-slate-100 truncate">{report.hirerName || 'Anonymous'}</p>
                </div>
                <button onClick={() => navigate(`/customers/${report.hirerId}`)} className="ml-auto p-2 text-slate-300 hover:text-slate-100 transition-colors"><AppIcon icon={ICONS.ExternalLink} size={16} /></button>
             </Card>

             <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-slate-400 text-white flex items-center justify-center">
                   <AppIcon icon={ICONS.CalendarRange} size={20} />
                </div>
                <div className="min-w-0">
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Agreement</p>
                   <p className="text-sm font-black text-slate-100 truncate">{report.agreementId || 'Manual Link'}</p>
                </div>
                {report.agreementId && <button onClick={() => navigate(`/bookings/${report.agreementId}`)} className="ml-auto p-2 text-slate-300 hover:text-slate-100 transition-colors"><AppIcon icon={ICONS.ExternalLink} size={16} /></button>}
             </Card>
          </div>

          {/* Narrative & Details */}
          <Card className="p-8 space-y-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-6">
              <div className="flex items-center gap-4">
                 <Badge variant={getStatusVariant(report.status)}>{report.status}</Badge>
                 <Badge variant={getSeverityVariant(report.severity)}>{report.severity}</Badge>
                 <Badge variant="neutral">{report.type}</Badge>
                 {report.isOtherDriverFaulty && <Badge variant="danger">Third Party Fault</Badge>}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-100 tracking-tight">Incident Description</h3>
              <p className="text-base text-slate-300 leading-relaxed font-medium whitespace-pre-wrap bg-slate-900 p-6 rounded-2xl border border-slate-800">
                {report.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {report.location && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Reported Location</p>
                    <div className="flex items-center gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl shadow-sm">
                       <AppIcon icon={ICONS.Globe} className="text-blue-500" size={20} />
                       <span className="text-sm font-bold text-slate-200">{report.location}</span>
                    </div>
                  </div>
               )}
               <div className="space-y-2">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Metadata</p>
                 <div className="grid grid-cols-2 gap-3 text-[11px] font-bold text-slate-500 uppercase">
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">Drivable: <span className={report.isDrivable ? 'text-emerald-600' : 'text-red-600'}>{report.isDrivable ? 'YES' : 'NO'}</span></div>
                    {report.policeReportNumber && <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">POLICE: {report.policeReportNumber}</div>}
                    {report.damageAreas && report.damageAreas.length > 0 && <div className="col-span-2 bg-slate-900 p-2 rounded-lg border border-slate-800">AREAS: {report.damageAreas.join(', ')}</div>}
                 </div>
               </div>
            </div>
          </Card>

          {/* Third Party Details */}
          {report.isOtherDriverFaulty && (
            <Card className="p-8 space-y-8 border-red-500/25 bg-red-500/10">
               <h3 className="text-xl font-black text-red-600 tracking-tight flex items-center gap-3">
                 <AppIcon icon={ICONS.Warning} size={24} />
                 Third Party Information
               </h3>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Driver Name</p>
                    <p className="text-lg font-black text-slate-100">{report.otherDriverName || 'Not recorded'}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">License Front</p>
                    <div 
                      onClick={() => report.otherDriverLicenseFront && setActiveMedia({ url: report.otherDriverLicenseFront, type: 'image', filename: 'License Front', createdAt: report.createdAt })}
                      className="aspect-[1.58/1] rounded-2xl bg-slate-900 border border-red-500/25 overflow-hidden flex items-center justify-center cursor-zoom-in"
                    >
                      {report.otherDriverLicenseFront ? (
                        <img src={report.otherDriverLicenseFront} className="w-full h-full object-cover" alt="TP License Front" />
                      ) : (
                        <AppIcon icon={ICONS.Camera} size={32} className="text-slate-200" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">License Back</p>
                    <div 
                      onClick={() => report.otherDriverLicenseBack && setActiveMedia({ url: report.otherDriverLicenseBack, type: 'image', filename: 'License Back', createdAt: report.createdAt })}
                      className="aspect-[1.58/1] rounded-2xl bg-slate-900 border border-red-500/25 overflow-hidden flex items-center justify-center cursor-zoom-in"
                    >
                      {report.otherDriverLicenseBack ? (
                        <img src={report.otherDriverLicenseBack} className="w-full h-full object-cover" alt="TP License Back" />
                      ) : (
                        <AppIcon icon={ICONS.Camera} size={32} className="text-slate-200" />
                      )}
                    </div>
                  </div>
               </div>

               {report.otherDriverDamageAttachments && report.otherDriverDamageAttachments.length > 0 && (
                 <div className="space-y-6">
                    <p className="text-sm font-black text-slate-500 uppercase tracking-widest">Third Party Damage Evidence</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {report.otherDriverDamageAttachments.map((att, i) => (
                        <div 
                          key={i} 
                          onClick={() => setActiveMedia(att)}
                          className="aspect-square rounded-2xl overflow-hidden border border-red-500/25 group relative bg-slate-900 cursor-zoom-in"
                        >
                          <img src={att.url} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" alt={`TP Damage ${i}`} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                             <p className="text-[10px] text-white font-bold uppercase truncate">{att.filename}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>
               )}
            </Card>
          )}

          {/* Media Evidence Gallery */}
          <section className="space-y-6">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
              Fleet Vehicle Evidence
            </h3>
            {report.attachments && report.attachments.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {report.attachments.map((att, i) => (
                  <div 
                    key={i} 
                    onClick={() => setActiveMedia(att)}
                    className="aspect-square rounded-2xl overflow-hidden border border-slate-800 group relative bg-slate-900 cursor-zoom-in"
                  >
                    {att.type === 'image' ? (
                      <img src={att.url} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" alt={`Evidence ${i}`} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-blue-600">
                        <AppIcon icon={ICONS.Video} size={40} />
                        <video src={att.url} className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />
                        <div className="absolute inset-0 flex items-center justify-center">
                           <div className="w-12 h-12 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center shadow-lg">
                             <AppIcon icon={ICONS.Plus} size={24} className="text-white" />
                           </div>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                       <p className="text-[10px] text-white font-bold uppercase truncate">{att.filename}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No attachments" description="No photos or videos were provided for the fleet vehicle." icon={ICONS.Camera} />
            )}
          </section>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-8">
          <Card className="p-8 space-y-6 sticky top-8">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6">Commercials & Admin</h3>
            
            <div className="p-6 bg-slate-900 text-white rounded-[2.5rem] shadow-xl shadow-slate-200">
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Repair Estimate</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black tracking-tighter">${report.costEstimate?.toLocaleString() || '0'}</span>
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">AUD</span>
              </div>
            </div>

            <div className="space-y-4 pt-4">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Administrative Actions</p>
               <div className="grid grid-cols-1 gap-2">
                 <Button 
                    variant={report.status === 'In Review' ? 'primary' : 'outline'} 
                    size="sm" 
                    isLoading={isUpdating}
                    onClick={() => updateStatus('In Review')}
                    className="w-full justify-start px-4"
                  >
                    Set In Review
                  </Button>
                 <Button 
                    variant={report.status === 'Resolved' ? 'primary' : 'outline'} 
                    size="sm" 
                    isLoading={isUpdating}
                    onClick={() => updateStatus('Resolved')}
                    className="w-full justify-start px-4"
                  >
                    Mark as Resolved
                  </Button>
                 <Button 
                    variant={report.status === 'Closed' ? 'primary' : 'outline'} 
                    size="sm" 
                    isLoading={isUpdating}
                    onClick={() => updateStatus('Closed')}
                    className="w-full justify-start px-4"
                  >
                    Close Incident
                  </Button>
               </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-800">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Internal Remarks</p>
               <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-[13px] text-slate-300 font-medium italic min-h-[100px]">
                  {report.adminNotes || 'No internal notes provided yet.'}
               </div>
               <Button variant="ghost" size="sm" className="w-full">Edit Notes</Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Lightbox for Evidence */}
      <Modal 
        isOpen={activeMedia !== null} 
        onClose={() => setActiveMedia(null)} 
        title={activeMedia?.filename || 'Evidence Preview'}
        size="xl"
        footer={
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Uploaded {activeMedia && format(new Date(activeMedia.createdAt), 'dd MMM yyyy') }</span>
            <Button size="sm" icon={<AppIcon icon={ICONS.Download} />} onClick={() => window.open(activeMedia?.url)}>Download Source</Button>
          </div>
        }
      >
         <div className="flex items-center justify-center bg-black/5 rounded-2xl overflow-hidden min-h-[400px]">
            {activeMedia?.type === 'image' ? (
              <img src={activeMedia.url} className="max-w-full max-h-[70vh] object-contain shadow-2xl" alt="Evidence Large" />
            ) : (
              <video src={activeMedia?.url} controls autoPlay className="max-w-full max-h-[70vh]" />
            )}
         </div>
      </Modal>
    </PageContainer>
  );
};

export default IncidentReportDetails;
