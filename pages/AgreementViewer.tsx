
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AgreementPDF } from '../components/AgreementPDF';
import { Button } from '../components/UI';
import { ICONS } from '../constants';
import { Booking } from '../types';

const AgreementViewer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [agreement, setAgreement] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching from local storage or an API
    const fetchAgreement = () => {
      const agreements: Booking[] = JSON.parse(localStorage.getItem('driveadmin_agreements') || '[]');
      const found = agreements.find(a => a.id === id);
      
      if (found) {
        setAgreement(found);
      }
      setIsLoading(false);
    };

    const timer = setTimeout(fetchAgreement, 500); // Small delay to feel authentic
    return () => clearTimeout(timer);
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-8">
        <div className="w-16 h-16 border-4 border-slate-800 border-t-slate-900 rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">Generating Agreement PDF...</h2>
        <p className="text-slate-500 mt-2">Replicating template layout and mapping metadata.</p>
      </div>
    );
  }

  if (!agreement) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-8 text-center">
        <ICONS.FileText size={64} className="text-slate-200 mb-6" />
        <h2 className="text-3xl font-black text-slate-100 tracking-tight">Agreement Not Found</h2>
        <p className="text-slate-500 mt-2 max-w-sm">The document record could not be located. It may have been deleted or the ID is incorrect.</p>
        <Button variant="secondary" className="mt-8" onClick={() => navigate('/bookings')}>
          Back to Bookings
        </Button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-800 flex flex-col">
      {/* Top Bar - No Print */}
      <div className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 py-4 px-8 flex items-center justify-between no-print shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/bookings/${id}`)} className="p-2 h-auto">
            <ICONS.ChevronLeft size={24} />
          </Button>
          <div>
            <h2 className="text-base font-black text-slate-100 tracking-tight leading-none uppercase">Agreement Viewer</h2>
            <p className="text-xs font-bold text-slate-500 uppercase mt-1">ID: {agreement.id} • {agreement.customerName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="md" icon={<ICONS.Download size={18} />} onClick={handlePrint}>Download</Button>
          <Button size="md" icon={<ICONS.Printer size={18} />} onClick={handlePrint}>Print for Signing</Button>
        </div>
      </div>

      {/* Main Container - Scrollable PDF component */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pt-8 pb-20">
        <AgreementPDF data={agreement} />
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-break { page-break-after: always; }
          @page { margin: 0; size: A4; }
          ::-webkit-scrollbar { display: none; }
        }
      `}</style>
    </div>
  );
};

export default AgreementViewer;
