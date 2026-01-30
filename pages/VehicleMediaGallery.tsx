import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ICONS } from '../constants';
import { Button, PageContainer, PageHeader } from '../components/UI';
import { GalleryManagerPanel } from '../components/gallery/GalleryManagerModal';
import { useVehicleMediaManager } from '../lib/hooks/useVehicleMediaManager';

const VehicleMediaGallery: React.FC = () => {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();
  const controller = useVehicleMediaManager(vehicleId);

  if (!vehicleId) {
    return (
      <PageContainer>
        <p className="text-center text-red-600 font-bold">Missing vehicle identifier</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer variant="details">
      <PageHeader
        title="Vehicle Media Gallery"
        description="Upload, reorder, and finalize a curated gallery that stays in sync with the public lightbox."
        actions={
          <Button
            variant="ghost"
            size="md"
            icon={<ICONS.ChevronLeft />}
            onClick={() => navigate(`/vehicles/${vehicleId}`)}
          >
            Back to vehicle
          </Button>
        }
      />
      {controller.isLoading && controller.mediaRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 font-medium">
          Loading gallery…
        </div>
      ) : (
        <GalleryManagerPanel controller={controller} />
      )}
    </PageContainer>
  );
};

export default VehicleMediaGallery;
