# Vehicle Media Gallery overview

This repo now ships an admin media uploader (`/admin/vehicles/:id/gallery`) and a public lightbox (`/vehicles/:id/gallery`) backed by a standalone Node + Express API in `/server`.

## Admin workflow
- Upload via drag-and-drop or browse; thumbnails use instant previews (images via `URL.createObjectURL`, videos via captured posters).
- Thumbnails are sortable with @dnd-kit, show upload progress, and removing a saved item hits `DELETE /api/vehicles/:vehicleId/media/:mediaId`.
- Finalize runs `POST /api/vehicles/:vehicleId/media/finalize`: sharp crops every image to 6:4 (center cover) and stores webp for both processed media and 320px thumbs.
- Smart-crop preview is a client overlay showing the 6:4 aspect ratio on the selected image.

## API endpoints
| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/vehicles/:vehicleId/media` | Returns media sorted by `sort_order`. |
| `POST` | `/api/vehicles/:vehicleId/media/upload` | Multipart upload; immediate thumbnail generation (sharp for images, ffmpeg poster for videos). |
| `PATCH` | `/api/vehicles/:vehicleId/media/reorder` | Body `{ orderedIds: string[] }` rewrites `sort_order`. |
| `POST` | `/api/vehicles/:vehicleId/media/finalize` | Crops images to 6:4, refreshes processed thumbs/urls, returns updated list. |
| `DELETE` | `/api/vehicles/:vehicleId/media/:mediaId` | Removes DB record + storage artifacts. |

Auth: admin endpoints expect `x-admin-token` matching `API_ADMIN_TOKEN` / `VITE_ADMIN_API_KEY`.

## Storage notes
- **Local dev**: defaults to `STORAGE_MODE=local` and writes into `server/storage/{originals,processed,thumbs}`. The server serves those files under `/uploads/*`, so `LOCAL_STORAGE_BASE_URL` should match `http://localhost:<PORT>/uploads`.
- **Production/S3**: set `STORAGE_MODE=s3` plus `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and optionally `S3_ENDPOINT`/`S3_BASE_URL` for custom endpoints. The code stores originals, processed images, and thumbs in separate prefixes and derives public URLs with the configured base.

## Schema & hash files
- Run `docs/vehicle-media-schema.sql` against Postgres; it creates `vehicles` and `vehicle_media` with the required columns, enums, and indexes.
