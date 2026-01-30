import axios from 'axios';

export interface VehicleMediaRow {
  id: string;
  vehicle_id: string;
  kind: 'image' | 'video';
  original_url: string;
  processed_url: string;
  thumb_url: string;
  width: number | null;
  height: number | null;
  duration_sec: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api';
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_API_KEY;

const http = axios.create({
  baseURL: API_BASE_URL,
  headers: ADMIN_TOKEN ? { 'x-admin-token': ADMIN_TOKEN } : undefined,
});

export const fetchVehicleMedia = async (vehicleId: string): Promise<VehicleMediaRow[]> => {
  const response = await http.get(`/vehicles/${vehicleId}/media`);
  return response.data;
};

export const uploadVehicleMedia = async (
  vehicleId: string,
  file: File,
  onUploadProgress: (progress: number) => void
): Promise<VehicleMediaRow[]> => {
  const payload = new FormData();
  payload.append('files[]', file);

  const response = await http.post(`/vehicles/${vehicleId}/media/upload`, payload, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (event.total) {
        onUploadProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    },
  });

  return response.data;
};

export const reorderVehicleMedia = async (vehicleId: string, orderedIds: string[]) => {
  const response = await http.patch(`/vehicles/${vehicleId}/media/reorder`, { orderedIds });
  return response.data;
};

export const finalizeVehicleMedia = async (vehicleId: string) => {
  const response = await http.post(`/vehicles/${vehicleId}/media/finalize`);
  return response.data;
};

export const deleteVehicleMedia = async (vehicleId: string, mediaId: string) => {
  await http.delete(`/vehicles/${vehicleId}/media/${mediaId}`);
};
