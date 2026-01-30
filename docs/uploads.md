# Upload System (Supabase Storage)

This app uses **Supabase Storage** to store all user-uploaded files (images, videos, PDFs).  
No local filesystem paths are stored in the database.

## Storage Strategy

- **Bucket:** `uploads` (public)
- **Path format:** `app/YYYY/MM/DD/{uuid}-{filename}`
- **Stored values:**
  - **Single file fields** (e.g., license front/back, rego doc): store the **public URL** string.
  - **Collections** (e.g., incident attachments): store an **object**:
    ```json
    {
      "url": "https://.../storage/v1/object/public/uploads/...",
      "key": "app/2026/01/29/uuid-file.jpg",
      "filename": "file.jpg",
      "contentType": "image/jpeg",
      "size": 123456,
      "createdAt": "2026-01-29T12:34:56.000Z",
      "type": "image"
    }
    ```

## Environment Variables

Add to `.env.local`:

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_BUCKET=uploads
```

## URL Generation

The `useUploader` hook uploads files to Supabase and generates a **public URL** via:

```
supabase.storage.from(bucket).getPublicUrl(path)
```

No localhost or relative paths are used, so URLs work in both local and production builds.

## Components / Hook

- `useUploader` (hook): validation, upload, progress, and returned file metadata.
- `UploadDropzone`: drag/drop + browse UI.
- `UploadPreviewGrid`: previews + remove/replace + progress.
- `ImageLightboxViewer`: full-screen preview for images/videos.
- `UploadField`: composed upload experience used across the app.

## Buckets

Create a **public** bucket named `uploads` in Supabase Storage.
If you choose a different bucket name, update `VITE_SUPABASE_BUCKET`.
