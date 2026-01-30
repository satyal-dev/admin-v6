import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LightboxGallery } from '../components/gallery/LightboxGallery';
import { fetchVehicleMedia, VehicleMediaRow } from '../lib/api/media';

const PublicVehicleGallery: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery<VehicleMediaRow[]>({
    queryKey: ['vehicle-media-public', id],
    queryFn: () => fetchVehicleMedia(id!),
    enabled: Boolean(id),
    refetchOnWindowFocus: false,
  });

  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        Missing vehicle identifier.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white text-lg">
        Loading gallery…
      </div>
    );
  }

  if (error || !data || data.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white gap-4">
        <p className="text-lg font-semibold">No media found for this vehicle.</p>
        <button
          type="button"
          className="px-6 py-3 rounded-2xl bg-slate-900 text-slate-100 font-bold"
          onClick={() => navigate('/')}
        >
          Return home
        </button>
      </div>
    );
  }

  const items = data.map((media) => ({
    id: media.id,
    kind: media.kind,
    processed_url: media.processed_url || media.original_url,
    thumb_url: media.thumb_url || media.processed_url || media.original_url,
  }));

  return (
    <LightboxGallery
      items={items}
      initialIndex={0}
      onClose={() => navigate('/')}
    />
  );
};

export default PublicVehicleGallery;
